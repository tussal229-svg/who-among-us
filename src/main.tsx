
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [screen, setScreen] = useState("home");
  const [roomCode, setRoomCode] = useState("");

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
              onClick={() => setScreen("create")}
            >
              <span>🎮</span> Создать игру
            </button>

            <button
              className="secondary"
              onClick={() => setScreen("join")}
            >
              <span>🚀</span> Присоединиться
            </button>
          </div>

          <div className="features">
            <div>🕵️ Тайное голосование</div>
            <div>😂 Смешные вопросы</div>
            <div>👥 Игра с друзьями</div>
          </div>
        </section>
      )}

      {screen === "create" && (
        <section className="panel">
          <div className="big-emoji">🎮</div>
          <h1>Создать игру</h1>
          <p>Скоро здесь появится создание игровой комнаты.</p>
          <button className="primary" onClick={() => setScreen("home")}>
            Назад
          </button>
        </section>
      )}

      {screen === "join" && (
        <section className="panel">
          <div className="big-emoji">🚀</div>
          <h1>Войти в игру</h1>
          <p>Введи код комнаты, чтобы присоединиться к друзьям.</p>
          <input
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="КОД КОМНАТЫ"
            maxLength={8}
          />
          <button
            className="primary"
            onClick={() => alert("Подключение появится после настройки сервера.")}
          >
            Войти
          </button>
          <button className="back" onClick={() => setScreen("home")}>
            Назад
          </button>
        </section>
      )}

      <footer>
        Сделано для весёлых компаний ❤️
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
