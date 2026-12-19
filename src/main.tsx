
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

type Player = {
  id: string;
  name: string;
  is_ready: boolean;
};

const questions = [
  "Кто из вас первым станет миллионером?",
  "Кто из вас чаще всего опаздывает?",
  "Кто из вас дольше всех продержится на необитаемом острове?",
  "Кто из вас первым станет знаменитым?",
  "Кто из вас чаще всего попадает в неловкие ситуации?",
  "Кто из вас лучше всех умеет хранить секреты?",
  "Кто из вас спонтанно уедет в другую страну?",
  "Кто из вас первым заснёт на вечеринке?",
  "Кто из вас чаще всего смеётся не вовремя?",
  "Кто из вас сможет прожить неделю без телефона?",
  "Кто из вас станет самым известным блогером?",
  "Кто из вас чаще всего забывает важные вещи?",
  "Кто из вас первым женится или выйдет замуж?",
  "Кто из вас лучше всех умеет выкручиваться?",
  "Кто из вас может случайно раскрыть секрет?"
];

function App() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [currentRoom, setCurrentRoom] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerId, setCurrentPlayerId] = useState("");
  const [hostId, setHostId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [roomStatus, setRoomStatus] = useState("waiting");
  const [currentQuestion, setCurrentQuestion] = useState("");

  const isHost = currentPlayerId !== "" && currentPlayerId === hostId;

  const otherPlayers = players.filter(
    (player) => player.id !== hostId
  );

  const allOthersReady =
    players.length >= 2 &&
    otherPlayers.length > 0 &&
    otherPlayers.every((player) => player.is_ready);

  async function createGame() {
    if (!name.trim()) {
      setError("Введи своё имя");
      return;
    }

    setLoading(true);
    setError("");

    const code = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .insert({ code })
      .select()
      .single();

    if (roomError || !room) {
      setError(roomError?.message || "Не удалось создать комнату");
      setLoading(false);
      return;
    }

    const { data: player, error: playerError } = await supabase
      .from("players")
      .insert({
        room_id: room.id,
        name: name.trim()
      })
      .select()
      .single();

    if (playerError || !player) {
      setError(playerError?.message || "Не удалось добавить игрока");
      setLoading(false);
      return;
    }

    const { error: hostError } = await supabase
      .from("rooms")
      .update({ host_id: player.id })
      .eq("id", room.id);

    if (hostError) {
      setError("Не удалось назначить ведущего: " + hostError.message);
      setLoading(false);
      return;
    }

    setCurrentRoom(code);
    setCurrentPlayerId(player.id);
    setHostId(player.id);
    setPlayers([
      {
        id: player.id,
        name: player.name,
        is_ready: false
      }
    ]);
    setRoomStatus("waiting");
    setCurrentQuestion("");
    setScreen("room");
    setLoading(false);
  }

  async function joinGame() {
    if (!name.trim() || !roomCode.trim()) {
      setError("Введи имя и код комнаты");
      return;
    }

    setLoading(true);
    setError("");

    const code = roomCode.trim().toUpperCase();

    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code)
      .single();

    if (roomError || !room) {
      setError("Комната не найдена");
      setLoading(false);
      return;
    }

    if (room.status !== "waiting") {
      setError("Игра уже началась");
      setLoading(false);
      return;
    }

    const { data: player, error: playerError } = await supabase
      .from("players")
      .insert({
        room_id: room.id,
        name: name.trim(),
        is_ready: false
      })
      .select()
      .single();

    if (playerError || !player) {
      setError(playerError?.message || "Не удалось войти");
      setLoading(false);
      return;
    }

    setCurrentRoom(code);
    setCurrentPlayerId(player.id);
    setHostId(room.host_id || "");
    setPlayers([
      {
        id: player.id,
        name: player.name,
        is_ready: false
      }
    ]);
    setRoomStatus(room.status);
    setCurrentQuestion(room.current_question || "");
    setScreen("room");
    setLoading(false);
  }

  useEffect(() => {
    if (!currentRoom) return;

    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    async function loadRoom() {
      const { data: room, error: roomError } = await supabase
        .from("rooms")
        .select("id, status, current_question, host_id")
        .eq("code", currentRoom)
        .single();

      if (cancelled || roomError || !room) return;

      const roomId = room.id;

      setHostId(room.host_id || "");

      async function refreshPlayers() {
        const { data, error: playersError } = await supabase
          .from("players")
          .select("id, name, is_ready")
          .eq("room_id", roomId)
          .order("joined_at");

        if (!cancelled && !playersError && data) {
          setPlayers(data);
        }
      }

      async function refreshRoom() {
        const { data, error: refreshError } = await supabase
          .from("rooms")
          .select("status, current_question, host_id")
          .eq("id", roomId)
          .single();

        if (!cancelled && !refreshError && data) {
          setRoomStatus(data.status);
          setCurrentQuestion(data.current_question || "");
          setHostId(data.host_id || "");
        }
      }

      await Promise.all([refreshPlayers(), refreshRoom()]);

      if (cancelled) return;

      channel = supabase
        .channel(`room-${roomId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "players",
            filter: `room_id=eq.${roomId}`
          },
          () => {
            void refreshPlayers();
          }
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "rooms",
            filter: `id=eq.${roomId}`
          },
          () => {
            void refreshRoom();
          }
        )
        .subscribe();
    }

    void loadRoom();

    return () => {
      cancelled = true;
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [currentRoom]);

  async function toggleReady() {
    if (!currentPlayerId || isHost || loading) return;

    const me = players.find(
      (player) => player.id === currentPlayerId
    );

    if (!me) return;

    setLoading(true);
    setError("");

    const { error: updateError } = await supabase
      .from("players")
      .update({ is_ready: !me.is_ready })
      .eq("id", currentPlayerId);

    if (updateError) {
      setError("Не удалось изменить готовность: " + updateError.message);
    }

    setLoading(false);
  }

  async function startGame() {
    if (!isHost) {
      setError("Начать игру может только создатель комнаты");
      return;
    }

    if (!allOthersReady) {
      setError("Дождись, пока все игроки будут готовы");
      return;
    }

    setLoading(true);
    setError("");

    const question =
      questions[Math.floor(Math.random() * questions.length)];

    const { error: updateError } = await supabase
      .from("rooms")
      .update({
        status: "playing",
        current_question: question
      })
      .eq("code", currentRoom)
      .eq("host_id", currentPlayerId);

    if (updateError) {
      setError("Не удалось начать игру: " + updateError.message);
      setLoading(false);
      return;
    }

    setRoomStatus("playing");
    setCurrentQuestion(question);
    setLoading(false);
  }

  function leaveRoom() {
    setCurrentRoom("");
    setCurrentPlayerId("");
    setHostId("");
    setPlayers([]);
    setCurrentQuestion("");
    setRoomStatus("waiting");
    setError("");
    setScreen("home");
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="logo">👀</div>
        <div>
          <div className="brand">КТО ИЗ ВАС?</div>
          <div className="subtitle">Игра для своей компании</div>
        </div>
      </header>

      {screen === "home" && (
        <section className="home">
          <div className="hero">
            <div className="eyebrow">🎉 PARTY GAME</div>
            <h1>
              Насколько хорошо
              <br />
              ты знаешь друзей?
            </h1>
            <p>
              Самые неожиданные вопросы,
              тайные голоса и много смеха.
            </p>
            <div className="hero-emoji">🎭</div>
          </div>

          <div className="buttons">
            <button
              className="primary"
              onClick={() => {
                setError("");
                setScreen("create");
              }}
            >
              🎮 Создать игру
            </button>

            <button
              className="secondary"
              onClick={() => {
                setError("");
                setScreen("join");
              }}
            >
              🚀 Присоединиться
            </button>
          </div>

          <div className="features">
            <div>🕵️ Тайное голосование</div>
            <div>😂 Смешные вопросы</div>
            <div>👥 Игра с друзьями</div>
          </div>
        </section>
      )}

      {(screen === "create" || screen === "join") && (
        <section className="panel">
          <div className="big-emoji">
            {screen === "create" ? "🎮" : "🚀"}
          </div>

          <h1>
            {screen === "create" ? "Создать игру" : "Войти в игру"}
          </h1>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ТВОЁ ИМЯ"
            maxLength={20}
          />

          {screen === "join" && (
            <input
              value={roomCode}
              onChange={(e) =>
                setRoomCode(e.target.value.toUpperCase())
              }
              placeholder="КОД КОМНАТЫ"
              maxLength={8}
            />
          )}

          {error && <p className="error">{error}</p>}

          <button
            className="primary"
            disabled={loading}
            onClick={screen === "create" ? createGame : joinGame}
          >
            {loading
              ? "Подожди..."
              : screen === "create"
                ? "Создать комнату"
                : "Войти"}
          </button>

          <button
            className="back"
            onClick={() => {
              setError("");
              setScreen("home");
            }}
          >
            Назад
          </button>
        </section>
      )}

      {screen === "room" && (
        <section className="panel">
          {roomStatus === "waiting" ? (
            <>
              <div className="big-emoji">🎉</div>

              <h1>
                {isHost ? "Ты создатель комнаты!" : "Ожидание игры"}
              </h1>

              <p>Код комнаты:</p>
              <h1 className="room-code">{currentRoom}</h1>

              <button
                className="secondary"
                onClick={() => {
                  void navigator.clipboard.writeText(currentRoom);
                }}
              >
                📋 Скопировать код
              </button>

              <h2>Игроки ({players.length})</h2>

              <div className="player-list">
                {players.map((player) => (
                  <div className="player" key={player.id}>
                    👤 {player.name}
                    {" — "}
                    {player.id === hostId
                      ? "👑 Ведущий"
                      : player.is_ready
                        ? "✅ Готов"
                        : "⏳ Не готов"}
                  </div>
                ))}
              </div>

              {isHost ? (
                <>
                  <p>
                    {allOthersReady
                      ? "Все игроки готовы! Можно начинать."
                      : "Ожидаем, пока остальные игроки нажмут «Готов»."}
                  </p>

                  {players.length < 2 && (
                    <p>Для начала игры нужен хотя бы один другой игрок.</p>
                  )}

                  {error && <p className="error">{error}</p>}

                  <button
                    className="primary"
                    disabled={loading || !allOthersReady}
                    onClick={startGame}
                  >
                    {loading ? "Запускаем..." : "🚀 Начать игру"}
                  </button>
                </>
              ) : (
                <>
                  <p>Когда все будут готовы, ведущий начнёт игру.</p>

                  {error && <p className="error">{error}</p>}

                  <button
                    className="primary"
                    disabled={loading}
                    onClick={toggleReady}
                  >
                    {loading
                      ? "Подожди..."
                      : players.find((p) => p.id === currentPlayerId)?.is_ready
                        ? "❌ Я пока не готов"
                        : "✅ Я готов"}
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <div className="big-emoji">🎭</div>
              <div className="eyebrow">ИГРА НАЧАЛАСЬ</div>
              <h1>Кто из вас?</h1>

              <div className="hero">
                <h2>{currentQuestion || "Загружаем вопрос..."}</h2>
              </div>

              <h2>Участники ({players.length})</h2>

              <div className="player-list">
                {players.map((player) => (
                  <div className="player" key={player.id}>
                    👤 {player.name}
                  </div>
                ))}
              </div>

              <p>Обсудите вопрос с друзьями!</p>
            </>
          )}

          <button className="back" onClick={leaveRoom}>
            Выйти
          </button>
        </section>
      )}

      <footer>Сделано для весёлых компаний ❤️</footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
