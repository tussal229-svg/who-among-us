
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

type Player = {
  id: string;
  name: string;
  is_ready: boolean;
};

type VoteResult = {
  player_id: string;
  vote_count: number;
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
  const [phase, setPhase] = useState("waiting");
  const [roundNumber, setRoundNumber] = useState(1);
  const [votedRound, setVotedRound] = useState(0);
  const [voteResults, setVoteResults] = useState<VoteResult[]>([]);
  const [votingStartedAt, setVotingStartedAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(30);

  const isHost =
    currentPlayerId !== "" && currentPlayerId === hostId;

  const otherPlayers = players.filter(
    (player) => player.id !== hostId
  );

  const allOthersReady =
    players.length >= 2 &&
    otherPlayers.length > 0 &&
    otherPlayers.every((player) => player.is_ready);

  const hasVoted = votedRound === roundNumber;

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
    setPlayers([{
      id: player.id,
      name: player.name,
      is_ready: false
    }]);

    setRoomStatus("waiting");
    setCurrentQuestion("");
    setPhase("waiting");
    setRoundNumber(1);
    setVotedRound(0);
    setVoteResults([]);
    setVotingStartedAt(null);
    setSecondsLeft(30);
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
    setPlayers([{
      id: player.id,
      name: player.name,
      is_ready: false
    }]);

    setRoomStatus(room.status);
    setCurrentQuestion(room.current_question || "");
    setPhase(room.phase || "waiting");
    setRoundNumber(room.round_number || 1);
    setVotingStartedAt(room.voting_started_at || null);
    setScreen("room");
    setLoading(false);
  }

  async function loadResults(code: string, round: number) {
    const { data, error: resultError } = await supabase.rpc(
      "get_vote_results",
      {
        p_room_code: code,
        p_round_number: round
      }
    );

    if (resultError) {
      setError("Не удалось загрузить результаты: " + resultError.message);
      return;
    }

    setVoteResults(data || []);
  }

  useEffect(() => {
    if (!currentRoom) return;

    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    async function loadRoom() {
      const { data: room, error: roomError } = await supabase
        .from("rooms")
        .select("id, status, current_question, host_id, phase, round_number, voting_started_at")
        .eq("code", currentRoom)
        .single();

      if (cancelled || roomError || !room) return;

      const roomId = room.id;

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
          .select("status, current_question, host_id, phase, round_number, voting_started_at")
          .eq("id", roomId)
          .single();

        if (cancelled || refreshError || !data) return;

        setRoomStatus(data.status);
        setCurrentQuestion(data.current_question || "");
        setHostId(data.host_id || "");
        setPhase(data.phase || "waiting");
        setRoundNumber(data.round_number || 1);
        setVotingStartedAt(data.voting_started_at || null);

        if (data.phase === "results") {
          await loadResults(currentRoom, data.round_number || 1);
        } else {
          setVoteResults([]);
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

  // Таймер синхронизируется по времени, сохранённому в Supabase.
  useEffect(() => {
    if (phase !== "voting" || !votingStartedAt || !currentRoom) {
      setSecondsLeft(30);
      return;
    }

    let finishRequested = false;

    async function updateTimer() {
      const started = new Date(votingStartedAt!).getTime();
      const remaining = Math.max(
        0,
        Math.ceil((started + 30000 - Date.now()) / 1000)
      );

      setSecondsLeft(remaining);

      if (remaining === 0 && !finishRequested) {
        finishRequested = true;

        const { error: finishError } = await supabase.rpc(
          "finish_voting",
          {
            p_room_code: currentRoom,
            p_round_number: roundNumber
          }
        );

        if (finishError) {
          setError("Не удалось завершить голосование: " + finishError.message);
          finishRequested = false;
        }
      }
    }

    void updateTimer();

    const interval = setInterval(() => {
      void updateTimer();
    }, 500);

    return () => clearInterval(interval);
  }, [currentRoom, phase, roundNumber, votingStartedAt]);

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
      setError("Начать игру может только ведущий");
      return;
    }

    if (!allOthersReady) {
      setError("Дождись готовности остальных игроков");
      return;
    }

    setLoading(true);
    setError("");

    const question =
      questions[Math.floor(Math.random() * questions.length)];

    const startedAt = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("rooms")
      .update({
        status: "playing",
        current_question: question,
        phase: "voting",
        round_number: 1,
        voting_started_at: startedAt
      })
      .eq("code", currentRoom)
      .eq("host_id", currentPlayerId);

    if (updateError) {
      setError("Не удалось начать игру: " + updateError.message);
    } else {
      setRoomStatus("playing");
      setCurrentQuestion(question);
      setPhase("voting");
      setRoundNumber(1);
      setVotingStartedAt(startedAt);
      setSecondsLeft(30);
      setVotedRound(0);
      setVoteResults([]);
    }

    setLoading(false);
  }

  async function submitVote(targetId: string) {
    if (loading || hasVoted || phase !== "voting") return;

    if (targetId === currentPlayerId) {
      setError("Нельзя голосовать за себя");
      return;
    }

    setLoading(true);
    setError("");

    const { error: voteError } = await supabase.rpc("submit_vote", {
      p_room_code: currentRoom,
      p_round_number: roundNumber,
      p_voter_id: currentPlayerId,
      p_voted_for: targetId
    });

    if (voteError) {
      setError("Не удалось отправить голос: " + voteError.message);
    } else {
      setVotedRound(roundNumber);
    }

    setLoading(false);
  }

  async function nextRound() {
    if (!isHost || phase !== "results" || loading) return;

    setLoading(true);
    setError("");

    const question =
      questions[Math.floor(Math.random() * questions.length)];

    const nextNumber = roundNumber + 1;
    const startedAt = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("rooms")
      .update({
        current_question: question,
        round_number: nextNumber,
        phase: "voting",
        voting_started_at: startedAt
      })
      .eq("code", currentRoom)
      .eq("host_id", currentPlayerId);

    if (updateError) {
      setError("Не удалось начать следующий раунд: " + updateError.message);
    } else {
      setCurrentQuestion(question);
      setRoundNumber(nextNumber);
      setPhase("voting");
      setVotingStartedAt(startedAt);
      setSecondsLeft(30);
      setVotedRound(0);
      setVoteResults([]);
    }

    setLoading(false);
  }

  function leaveRoom() {
    setCurrentRoom("");
    setCurrentPlayerId("");
    setHostId("");
    setPlayers([]);
    setCurrentQuestion("");
    setRoomStatus("waiting");
    setPhase("waiting");
    setRoundNumber(1);
    setVotedRound(0);
    setVoteResults([]);
    setVotingStartedAt(null);
    setSecondsLeft(30);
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
                      : "Ожидаем готовности остальных игроков."}
                  </p>

                  {players.length < 2 && (
                    <p>Для начала нужен хотя бы один другой игрок.</p>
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

              <div className="eyebrow">
                РАУНД {roundNumber}
              </div>

              <h1>Кто из вас?</h1>

              <div className="hero">
                <h2>{currentQuestion || "Загружаем вопрос..."}</h2>
              </div>

              {phase === "voting" && (
                <div className="timer">
                  <span>⏱️ Осталось времени</span>
                  <strong>{secondsLeft} сек.</strong>
                </div>
              )}

              <h2>Игроки ({players.length})</h2>

              <div className="player-list">
                {players.map((player) => (
                  <div className="player" key={player.id}>
                    👤 {player.name}
                    {player.id === hostId ? " 👑" : ""}
                  </div>
                ))}
              </div>

              {phase === "voting" && (
                <>
                  <h2>🗳️ Голосование</h2>

                  {hasVoted ? (
                    <p>✅ Твой голос принят! Ждём остальных игроков.</p>
                  ) : (
                    <>
                      <p>Выбери игрока, за которого голосуешь:</p>

                      <div className="player-list">
                        {players
                          .filter((player) => player.id !== currentPlayerId)
                          .map((player) => (
                            <button
                              className="secondary"
                              key={player.id}
                              disabled={loading || secondsLeft === 0}
                              onClick={() => submitVote(player.id)}
                            >
                              👤 {player.name} — Голосовать
                            </button>
                          ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {phase === "results" && (
                <>
                  <h2>🏆 Результаты голосования</h2>

                  <div className="player-list">
                    {(() => {
                      const results = players
                        .map((player) => ({
                          ...player,
                          votes: Number(
                            voteResults.find(
                              (result) => result.player_id === player.id
                            )?.vote_count || 0
                          )
                        }))
                        .sort((a, b) => b.votes - a.votes);

                      const maxVotes = Math.max(
                        0,
                        ...results.map((player) => player.votes)
                      );

                      return results.map((player) => {
                        const winner =
                          maxVotes > 0 && player.votes === maxVotes;

                        return (
                          <div
                            className={`player ${winner ? "player-winner" : ""}`}
                            key={player.id}
                          >
                            {winner ? "🏆 " : "👤 "}
                            {player.name}
                            {winner ? " 👑" : ""}
                            {" — "}
                            {player.votes} голосов
                            {winner && (
                              <span className="winner-label">
                                ЛИДЕР
                              </span>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {isHost ? (
                    <button
                      className="primary"
                      disabled={loading}
                      onClick={nextRound}
                    >
                      {loading ? "Подожди..." : "➡️ Следующий раунд"}
                    </button>
                  ) : (
                    <p>Ожидаем, пока ведущий начнёт следующий раунд.</p>
                  )}
                </>
              )}

              {error && <p className="error">{error}</p>}

              {phase === "voting" && (
                <p>Если все проголосуют раньше, результаты появятся сразу.</p>
              )}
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
