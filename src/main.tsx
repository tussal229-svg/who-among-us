
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

type Player = {
  id: string;
  name: string;
};

function App() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [currentRoom, setCurrentRoom] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      .insert({ room_id: room.id, name: name.trim() })
      .select()
      .single();

    if (playerError || !player) {
      setError(playerError?.message || "Не удалось добавить игрока");
      setLoading(false);
      return;
    }

    setCurrentRoom(code);
    setPlayers([{ id: player.id, name: player.name }]);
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

    const { data: player, error: playerError } = await supabase
      .from("players")
      .insert({ room_id: room.id, name: name.trim() })
      .select()
      .single();

    if (playerError || !player) {
      setError(playerError?.message || "Не удалось войти");
      setLoading(false);
      return;
    }

    setCurrentRoom(code);
    setPlayers([{ id: player.id, name: player.name }]);
    setScreen("room");
    setLoading(false);
  }

  useEffect(() => {
    if (!currentRoom) return;

    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    async function loadPlayers() {
      const { data: room, error: roomError } = await supabase
        .from("rooms")
        .select("id")
        .eq("code", currentRoom)
        .single();

      if (cancelled || roomError || !room) return;

      const roomId = room.id;

      async function refresh() {
        const { data, error: playersError } = await supabase
          .from("players")
          .select("id, name")
          .eq("room_id", roomId)
          .order("joined_at");

        if (!cancelled && !playersError && data) {
          setPlayers(data);
        }
      }

      await refresh();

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
            void refresh();
          }
        )
        .subscribe();
    }

    void loadPlayers();

    return () => {
      cancelled = true;
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [currentRoom]);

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
          <div className="big-emoji">🎉</div>
          <h1>Комната создана!</h1>
          <p>Отправь друзьям код комнаты:</p>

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
              </div>
            ))}
          </div>

          <p>Ожидаем остальных игроков...</p>

          <button
            className="back"
            onClick={() => {
              setCurrentRoom("");
              setPlayers([]);
              setScreen("home");
            }}
          >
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
