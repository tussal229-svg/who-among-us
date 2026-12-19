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

type FinalResult = {
  player_id: string;
  player_name: string;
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
  "Кто из вас может случайно раскрыть секрет?",
  "Кто из вас чаще всего меняет своё мнение?",
  "Кто из вас первым заведёт домашнего питомца?",
  "Кто из вас способен потратить все деньги за один день?",
  "Кто из вас чаще всего спорит по пустякам?",
  "Кто из вас лучше всех готовит?",
  "Кто из вас первым потеряется в незнакомом городе?",
  "Кто из вас мог бы стать актёром?",
  "Кто из вас чаще всего даёт хорошие советы?",
  "Кто из вас дольше всех собирается?",
  "Кто из вас первым согласится на безумную авантюру?",
  "Кто из вас самый непредсказуемый?",
  "Кто из вас чаще всего всё драматизирует?",
  "Кто из вас лучше всех убеждает людей?",
  "Кто из вас может засмеяться в самый неподходящий момент?",
  "Кто из вас первым прославится в интернете?",
  "Кто из вас смог бы вести собственное телешоу?",
  "Кто из вас первым купит машину мечты?",
  "Кто из вас чаще всего пересматривает старые фотографии?",
  "Кто из вас мог бы стать детективом?",
  "Кто из вас лучше всех ориентируется на местности?",
  "Кто из вас способен забыть, зачем зашёл в комнату?",
  "Кто из вас первым заведёт необычное хобби?",
  "Кто из вас чаще всего поёт, когда остаётся один?",
  "Кто из вас мог бы стать президентом класса?",
  "Кто из вас лучше всех умеет договариваться?",
  "Кто из вас первым попробует необычную еду?",
  "Кто из вас способен разговаривать часами?",
  "Кто из вас чаще всего отправляет голосовые сообщения?",
  "Кто из вас первым начнёт танцевать на празднике?",
  "Кто из вас лучше всех запоминает лица?",
  "Кто из вас чаще всего делает покупки спонтанно?",
  "Кто из вас мог бы стать известным музыкантом?",
  "Кто из вас первым заведёт собственный бизнес?",
  "Кто из вас чаще всего забывает зарядить телефон?",
  "Кто из вас лучше всех умеет изображать других людей?",
  "Кто из вас первым согласится выступить перед толпой?",
  "Кто из вас мог бы стать популярным стримером?",
  "Кто из вас чаще всего смеётся над собственными шутками?",
  "Кто из вас первым отправится в кругосветное путешествие?",
  "Кто из вас лучше всех умеет поддерживать разговор?",
  "Кто из вас способен случайно испортить сюрприз?",
  "Кто из вас чаще всего покупает ненужные вещи?",
  "Кто из вас мог бы стать профессиональным спортсменом?",
  "Кто из вас первым научится говорить на пяти языках?",
  "Кто из вас чаще всего теряет ключи?",
  "Кто из вас смог бы прожить месяц в лесу?",
  "Кто из вас первым станет владельцем большого дома?",
  "Кто из вас чаще всего придумывает прозвища?",
  "Кто из вас мог бы стать известным писателем?",
  "Кто из вас лучше всех решает загадки?",
  "Кто из вас первым решится на путешествие без плана?",
  "Кто из вас чаще всего смотрит сериалы до утра?",
  "Кто из вас способен забыть собственный день рождения?",
  "Кто из вас лучше всех фотографирует?",
  "Кто из вас первым откроет ресторан?",
  "Кто из вас чаще всего рассказывает одну историю несколько раз?",
  "Кто из вас мог бы стать отличным учителем?",
  "Кто из вас первым прыгнет с парашютом под присмотром инструктора?",
  "Кто из вас лучше всех умеет планировать?",
  "Кто из вас чаще всего опирается на интуицию?",
  "Кто из вас мог бы стать известным комиком?",
  "Кто из вас первым выучит сложный танец?",
  "Кто из вас чаще всего забывает имена?",
  "Кто из вас лучше всех умеет сохранять спокойствие?",
  "Кто из вас способен устроить вечеринку за час?",
  "Кто из вас первым купит билет в другую страну?",
  "Кто из вас мог бы стать спортивным комментатором?",
  "Кто из вас чаще всего спорит с навигатором?",
  "Кто из вас лучше всех разбирается в технологиях?",
  "Кто из вас первым создаст популярное приложение?",
  "Кто из вас способен перепутать день недели?",
  "Кто из вас чаще всего делает скриншоты вместо заметок?",
  "Кто из вас мог бы стать дизайнером?",
  "Кто из вас первым научится играть на музыкальном инструменте?",
  "Кто из вас лучше всех умеет импровизировать?",
  "Кто из вас чаще всего забывает ответить на сообщение?",
  "Кто из вас мог бы стать ведущим новостей?",
  "Кто из вас первым заведёт блог о путешествиях?",
  "Кто из вас лучше всех умеет торговаться?",
  "Кто из вас способен случайно отправить сообщение не туда?",
  "Кто из вас чаще всего меняет аватарку?",
  "Кто из вас мог бы стать режиссёром?",
  "Кто из вас первым организует большой праздник?",
  "Кто из вас лучше всех запоминает даты?",
  "Кто из вас чаще всего заказывает одно и то же блюдо?",
  "Кто из вас мог бы стать профессиональным поваром?",
  "Кто из вас первым решится переехать в другой город?",
  "Кто из вас способен заснуть во время фильма?",
  "Кто из вас чаще всего придумывает планы на будущее?",
  "Кто из вас лучше всех умеет убеждать друзей?",
  "Кто из вас мог бы стать археологом?",
  "Кто из вас первым попадёт на обложку журнала?",
  "Кто из вас чаще всего делает вид, что всё понял?",
  "Кто из вас лучше всех умеет рассказывать истории?",
  "Кто из вас способен забыть выключить свет?",
  "Кто из вас первым создаст собственный бренд?",
  "Кто из вас чаще всего покупает подарки заранее?",
  "Кто из вас мог бы стать учёным?",
  "Кто из вас первым заведёт необычную коллекцию?",
  "Кто из вас лучше всех справляется с неожиданностями?",
  "Кто из вас чаще всего смеётся над мемами?",
  "Кто из вас мог бы стать журналистом?",
  "Кто из вас первым снимется в кино?",
  "Кто из вас чаще всего откладывает дела на потом?",
  "Кто из вас лучше всех умеет находить компромисс?",
  "Кто из вас первым отправится в путешествие в космос, если появится безопасная возможность?",
  "Кто из вас чаще всего забывает, куда положил телефон?",
  "Кто из вас мог бы стать иллюзионистом?",
  "Кто из вас первым откроет собственную кофейню?",
  "Кто из вас лучше всех разбирается в музыке?",
  "Кто из вас способен перепутать имена знакомых?",
  "Кто из вас чаще всего делает неожиданные комплименты?",
  "Кто из вас мог бы стать известным художником?",
  "Кто из вас первым заведёт канал с обзорами?",
  "Кто из вас лучше всех умеет выбирать подарки?",
  "Кто из вас чаще всего разговаривает сам с собой?",
  "Кто из вас мог бы стать пилотом?",
  "Кто из вас первым напишет книгу?",
  "Кто из вас лучше всех умеет хранить невозмутимое лицо?",
  "Кто из вас чаще всего забывает пароль?",
  "Кто из вас мог бы стать отличным психологом?",
  "Кто из вас первым устроит путешествие для всей компании?",
  "Кто из вас лучше всех разбирается в кино?",
  "Кто из вас чаще всего отправляет смешные видео?",
  "Кто из вас мог бы стать фокусником?",
  "Кто из вас первым научится профессионально кататься на коньках?",
  "Кто из вас лучше всех умеет придумывать названия?",
  "Кто из вас чаще всего делает несколько дел одновременно?",
  "Кто из вас мог бы стать владельцем отеля?",
  "Кто из вас первым заведёт сад или огород?",
  "Кто из вас лучше всех умеет объяснять сложные вещи?",
  "Кто из вас чаще всего забывает, что хотел сказать?",
  "Кто из вас мог бы стать телеведущим?",
  "Кто из вас первым организует собственный фестиваль?",
  "Кто из вас лучше всех умеет выбирать фильмы?",
  "Кто из вас чаще всего проверяет прогноз погоды?",
  "Кто из вас мог бы стать профессиональным фотографом?",
  "Кто из вас первым построит дом своей мечты?",
  "Кто из вас лучше всех умеет придумывать шутки?",
  "Кто из вас способен заблудиться даже с навигатором?",
  "Кто из вас чаще всего меняет планы в последний момент?",
  "Кто из вас мог бы стать владельцем зоопарка?",
  "Кто из вас первым создаст собственную игру?",
  "Кто из вас лучше всех умеет выступать публично?",
  "Кто из вас чаще всего пересматривает любимые фильмы?",
  "Кто из вас мог бы стать спортивным тренером?",
  "Кто из вас первым отправится в поход по горам?",
  "Кто из вас лучше всех умеет делать сюрпризы?",
  "Кто из вас чаще всего забывает взять зонт?",
  "Кто из вас мог бы стать модельером?",
  "Кто из вас первым создаст собственный музыкальный альбом?",
  "Кто из вас лучше всех умеет работать в команде?",
  "Кто из вас чаще всего придумывает странные идеи?",
  "Кто из вас мог бы стать космонавтом?",
  "Кто из вас первым откроет музей?",
  "Кто из вас лучше всех разбирается в компьютерах?",
  "Кто из вас чаще всего фотографирует еду?",
  "Кто из вас мог бы стать известным блогером о науке?",
  "Кто из вас первым вырастит самое необычное растение?",
  "Кто из вас лучше всех умеет организовывать людей?",
  "Кто из вас чаще всего забывает выключить будильник?",
  "Кто из вас мог бы стать сценаристом?",
  "Кто из вас первым создаст собственную компанию?",
  "Кто из вас лучше всех умеет задавать вопросы?",
  "Кто из вас чаще всего попадает в смешные истории?",
  "Кто из вас мог бы стать профессиональным путешественником?",
  "Кто из вас первым посетит все континенты?",
  "Кто из вас лучше всех умеет выбирать музыку для компании?",
  "Кто из вас чаще всего делает неожиданные выводы?",
  "Кто из вас мог бы стать историком?",
  "Кто из вас первым выучит необычный язык?",
  "Кто из вас лучше всех умеет успокаивать друзей?",
  "Кто из вас чаще всего забывает название фильма?",
  "Кто из вас мог бы стать архитектором?",
  "Кто из вас первым придумает новый праздник?",
  "Кто из вас лучше всех умеет играть в настольные игры?",
  "Кто из вас чаще всего начинает уборку внезапно?",
  "Кто из вас мог бы стать владельцем книжного магазина?",
  "Кто из вас первым выиграет крупный интеллектуальный конкурс?",
  "Кто из вас лучше всех умеет сохранять интригу?",
  "Кто из вас чаще всего придумывает новые традиции?",
  "Кто из вас мог бы стать режиссёром мультфильмов?",
  "Кто из вас первым создаст собственный подкаст?",
  "Кто из вас лучше всех разбирается в моде?",
  "Кто из вас чаще всего забывает зарядку?",
  "Кто из вас мог бы стать профессиональным шахматистом?",
  "Кто из вас первым откроет художественную галерею?",
  "Кто из вас лучше всех умеет замечать детали?",
  "Кто из вас чаще всего рассказывает шутки с серьёзным лицом?",
  "Кто из вас мог бы стать известным блогером о еде?",
  "Кто из вас первым организует благотворительный проект?",
  "Кто из вас лучше всех умеет придумывать подарки своими руками?",
  "Кто из вас чаще всего теряет нить разговора?",
  "Кто из вас мог бы стать переводчиком?",
  "Кто из вас первым создаст собственную настольную игру?",
  "Кто из вас лучше всех умеет планировать путешествия?",
  "Кто из вас чаще всего случайно нажимает не ту кнопку?",
  "Кто из вас мог бы стать известным учёным-изобретателем?",
  "Кто из вас первым откроет собственную пекарню?",
  "Кто из вас лучше всех умеет разгадывать ребусы?",
  "Кто из вас чаще всего забывает поставить телефон на зарядку?",
  "Кто из вас мог бы стать профессиональным танцором?",
  "Кто из вас первым создаст собственную коллекцию одежды?",
  "Кто из вас лучше всех умеет находить общий язык с детьми?",
  "Кто из вас чаще всего придумывает новые прозвища друзьям?",
  "Кто из вас мог бы стать экскурсоводом?",
  "Кто из вас первым посетит самые необычные места мира?",
  "Кто из вас лучше всех умеет выбирать рестораны?",
  "Кто из вас чаще всего начинает смеяться первым?",
  "Кто из вас мог бы стать известным комментатором игр?",
  "Кто из вас первым создаст собственный мультфильм?",
  "Кто из вас лучше всех умеет работать с техникой?",
  "Кто из вас чаще всего забывает взять наушники?",
  "Кто из вас мог бы стать ветеринаром?",
  "Кто из вас первым организует большой семейный праздник?",
  "Кто из вас лучше всех умеет придумывать истории на ходу?",
  "Кто из вас чаще всего пересылает сообщения друзьям?",
  "Кто из вас мог бы стать известным дизайнером интерьеров?",
  "Кто из вас первым создаст собственный сайт?",
  "Кто из вас лучше всех умеет объяснять правила игр?",
  "Кто из вас чаще всего меняет заставку на телефоне?",
  "Кто из вас мог бы стать профессиональным ведущим мероприятий?",
  "Кто из вас первым напишет сценарий для сериала?",
  "Кто из вас лучше всех умеет находить потерянные вещи?",
  "Кто из вас чаще всего придумывает планы на выходные?",
  "Кто из вас мог бы стать владельцем кинотеатра?",
  "Кто из вас первым отправится в путешествие на поезде через всю страну?",
  "Кто из вас лучше всех умеет фотографировать друзей?",
  "Кто из вас чаще всего забывает, что уже рассказывал историю?",
  "Кто из вас мог бы стать профессиональным кондитером?",
  "Кто из вас первым создаст собственный бренд напитков?",
  "Кто из вас лучше всех умеет находить интересные места?",
  "Кто из вас чаще всего делает спонтанные предложения?",
  "Кто из вас мог бы стать спортивным журналистом?",
  "Кто из вас первым снимет документальный фильм?",
  "Кто из вас лучше всех умеет выбирать настольные игры?",
  "Кто из вас чаще всего придумывает смешные подписи к фото?",
  "Кто из вас мог бы стать инженером?",
  "Кто из вас первым откроет собственную студию звукозаписи?",
  "Кто из вас лучше всех умеет сохранять хорошие воспоминания?",
  "Кто из вас чаще всего забывает названия песен?",
  "Кто из вас мог бы стать профессиональным экскурсоводом?",
  "Кто из вас первым создаст собственную линию аксессуаров?",
  "Кто из вас лучше всех умеет находить нужную информацию?",
  "Кто из вас чаще всего придумывает новые правила игр?",
  "Кто из вас мог бы стать известным учителем иностранных языков?",
  "Кто из вас первым устроит выставку своих работ?",
  "Кто из вас лучше всех умеет выбирать маршрут?",
  "Кто из вас чаще всего задаёт неожиданные вопросы?",
  "Кто из вас мог бы стать владельцем книжного издательства?",
  "Кто из вас первым создаст собственную социальную сеть?",
  "Кто из вас лучше всех умеет рассказывать анекдоты?",
  "Кто из вас чаще всего забывает, куда положил очки?",
  "Кто из вас мог бы стать профессиональным ведущим викторин?",
  "Кто из вас первым организует путешествие-сюрприз?",
  "Кто из вас лучше всех умеет придумывать названия команд?",
  "Кто из вас чаще всего случайно включает фронтальную камеру?",
  "Кто из вас мог бы стать известным продюсером?",
  "Кто из вас первым создаст собственную школу?",
  "Кто из вас лучше всех умеет разбираться в новых приложениях?",
  "Кто из вас чаще всего забывает, зачем открыл браузер?",
  "Кто из вас мог бы стать профессиональным художником комиксов?",
  "Кто из вас первым напишет песню для известного исполнителя?",
  "Кто из вас лучше всех умеет придумывать конкурсы?",
  "Кто из вас чаще всего начинает разговор с неожиданной темы?",
  "Кто из вас мог бы стать владельцем парка развлечений?",
  "Кто из вас первым создаст собственную туристическую компанию?",
  "Кто из вас лучше всех умеет замечать смешные ситуации?",
  "Кто из вас чаще всего забывает выключить звук на телефоне?",
  "Кто из вас мог бы стать профессиональным дегустатором еды?",
  "Кто из вас первым создаст собственную коллекцию комиксов?",
  "Кто из вас лучше всех умеет придумывать необычные подарки?",
  "Кто из вас чаще всего отправляет сообщения с опечатками?",
  "Кто из вас мог бы стать известным спортивным комментатором?",
  "Кто из вас первым создаст собственную студию анимации?",
  "Кто из вас лучше всех умеет организовывать поездки?",
  "Кто из вас чаще всего придумывает смешные сравнения?",
  "Кто из вас мог бы стать владельцем большого книжного магазина?",
  "Кто из вас первым создаст собственный образовательный проект?",
  "Кто из вас лучше всех умеет находить выход из сложной ситуации?",
  "Кто из вас чаще всего смеётся над старыми переписками?",
  "Кто из вас мог бы стать известным ведущим игрового шоу?",
  "Кто из вас первым создаст собственную компанию по производству игр?",
  "Кто из вас лучше всех умеет превращать скучный день в интересный?",
  "Кто из вас через много лет будет чаще всех вспоминать эту компанию?"
];

function getNextQuestion(used: string[]) {
  let available = questions.filter((question) => !used.includes(question));

  if (available.length === 0) {
    available = [...questions];
    used = [];
  }

  const question =
    available[Math.floor(Math.random() * available.length)];

  return {
    question,
    used: [...used, question]
  };
}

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
  const [usedQuestions, setUsedQuestions] = useState<string[]>([]);
  const [finalResults, setFinalResults] = useState<FinalResult[]>([]);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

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
      .insert({ code, used_questions: [] })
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
        name: name.trim(),
        is_ready: true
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
    setRoomCode(code);
    setCurrentPlayerId(player.id);
    setHostId(player.id);
    setPlayers([player]);
    setRoomStatus("waiting");
    setCurrentQuestion("");
    setPhase("waiting");
    setRoundNumber(1);
    setVotedRound(0);
    setVoteResults([]);
    setVotingStartedAt(null);
    setSecondsLeft(30);
    setUsedQuestions([]);
    setFinalResults([]);
    setShowFinishConfirm(false);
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
      setError("Игра уже началась или завершена");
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
      setError(playerError?.message || "Не удалось войти в комнату");
      setLoading(false);
      return;
    }

    setCurrentRoom(code);
    setCurrentPlayerId(player.id);
    setHostId(room.host_id || "");
    setRoomStatus(room.status);
    setCurrentQuestion(room.current_question || "");
    setPhase(room.phase || "waiting");
    setRoundNumber(room.round_number || 1);
    setVotingStartedAt(room.voting_started_at || null);
    setUsedQuestions(room.used_questions || []);
    setVotedRound(0);
    setVoteResults([]);
    setFinalResults([]);
    setShowFinishConfirm(false);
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

  async function loadFinalResults(code: string) {
    const { data, error: resultError } = await supabase.rpc(
      "get_final_results",
      {
        p_room_code: code
      }
    );

    if (resultError) {
      setError(
        "Не удалось загрузить итоговую таблицу: " + resultError.message
      );
      return;
    }

    setFinalResults(data || []);
  }
    useEffect(() => {
    if (!currentRoom || !currentPlayerId) return;

    let active = true;

    async function refreshRoom() {
      const { data, error: roomError } = await supabase
        .from("rooms")
        .select("*")
        .eq("code", currentRoom)
        .single();

      if (!active || roomError || !data) return;

      setRoomStatus(data.status);
      setPhase(data.phase || "waiting");
      setCurrentQuestion(data.current_question || "");
      setRoundNumber(data.round_number || 1);
      setHostId(data.host_id || "");
      setUsedQuestions(data.used_questions || []);
      setVotingStartedAt(data.voting_started_at || null);

      if (data.status === "finished") {
        await loadFinalResults(currentRoom);
        setVoteResults([]);
      } else if (data.phase === "results") {
        await loadResults(currentRoom, data.round_number || 1);
      } else {
        setVoteResults([]);
      }

      const { data: playerData } = await supabase
        .from("players")
        .select("id, name, is_ready")
        .eq("room_id", data.id)
        .order("joined_at", { ascending: true });

      if (active && playerData) {
        setPlayers(playerData);
      }

      const { data: me } = await supabase
        .from("players")
        .select("id")
        .eq("id", currentPlayerId)
        .single();

      if (!me && active) {
        setError("Ты больше не находишься в этой комнате");
      }
    }

    void refreshRoom();

    const channel = supabase
      .channel("room-" + currentRoom)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rooms"
        },
        () => {
          void refreshRoom();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "players"
        },
        () => {
          void refreshRoom();
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [currentRoom, currentPlayerId]);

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

        const { error: finishError } = await supabase.rpc("finish_voting", {
          p_room_code: currentRoom,
          p_round_number: roundNumber
        });

        if (finishError) {
          setError(
            "Не удалось завершить голосование: " + finishError.message
          );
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

    const newReadyState = !me.is_ready;

    setLoading(true);
    setError("");

    setPlayers((prev) =>
      prev.map((player) =>
        player.id === currentPlayerId
          ? { ...player, is_ready: newReadyState }
          : player
      )
    );

    const { data, error: updateError } = await supabase
      .from("players")
      .update({ is_ready: newReadyState })
      .eq("id", currentPlayerId)
      .select("id, is_ready")
      .single();

    if (updateError || !data) {
      setPlayers((prev) =>
        prev.map((player) =>
          player.id === currentPlayerId
            ? { ...player, is_ready: me.is_ready }
            : player
        )
      );

      setError(
        "Не удалось изменить готовность: " +
        (updateError?.message || "Игрок не найден")
      );
    } else {
      setPlayers((prev) =>
        prev.map((player) =>
          player.id === currentPlayerId
            ? { ...player, is_ready: data.is_ready }
            : player
        )
      );
    }

    setLoading(false);
  }

  async function startGame() {
    if (!isHost || !allOthersReady || loading) return;

    setLoading(true);
    setError("");

    const next = getNextQuestion(usedQuestions);
    const startedAt = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("rooms")
      .update({
        status: "playing",
        current_question: next.question,
        phase: "voting",
        round_number: 1,
        voting_started_at: startedAt,
        used_questions: next.used
      })
      .eq("code", currentRoom)
      .eq("host_id", currentPlayerId);

    if (updateError) {
      setError("Не удалось начать игру: " + updateError.message);
    } else {
      setRoomStatus("playing");
      setCurrentQuestion(next.question);
      setPhase("voting");
      setRoundNumber(1);
      setVotingStartedAt(startedAt);
      setSecondsLeft(30);
      setVotedRound(0);
      setVoteResults([]);
      setFinalResults([]);
      setUsedQuestions(next.used);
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
      p_voted_for: targetId,
      p_round_number: roundNumber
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

    const next = getNextQuestion(usedQuestions);
    const nextNumber = roundNumber + 1;
    const startedAt = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("rooms")
      .update({
        current_question: next.question,
        round_number: nextNumber,
        phase: "voting",
        voting_started_at: startedAt,
        used_questions: next.used
      })
      .eq("code", currentRoom)
      .eq("host_id", currentPlayerId);

    if (updateError) {
      setError(
        "Не удалось начать следующий раунд: " + updateError.message
      );
    } else {
      setCurrentQuestion(next.question);
      setRoundNumber(nextNumber);
      setPhase("voting");
      setVotingStartedAt(startedAt);
      setSecondsLeft(30);
      setVotedRound(0);
      setVoteResults([]);
      setUsedQuestions(next.used);
    }

    setLoading(false);
  }

  async function finishGame() {
    if (!isHost || loading) return;

    setLoading(true);
    setError("");

    const { error: finishError } = await supabase
      .from("rooms")
      .update({
        status: "finished",
        phase: "finished"
      })
      .eq("code", currentRoom)
      .eq("host_id", currentPlayerId);

    if (finishError) {
      setError("Не удалось завершить игру: " + finishError.message);
    } else {
      setRoomStatus("finished");
      setPhase("finished");
      setShowFinishConfirm(false);
      await loadFinalResults(currentRoom);
    }

    setLoading(false);
  }

  function leaveRoom() {
    if (loading) return;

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
    setFinalResults([]);
    setVotingStartedAt(null);
    setSecondsLeft(30);
    setUsedQuestions([]);
    setShowFinishConfirm(false);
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
              Самые неожиданные вопросы, тайные голоса и много смеха.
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

          {error && <p className="error">{error}</p>}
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
          {roomStatus === "finished" ? (
            <>
              <div className="big-emoji">🏆</div>
              <div className="eyebrow">ИГРА ЗАВЕРШЕНА</div>
              <h1>Итоги игры!</h1>
              <p>Вот как распределились места в вашей компании.</p>

              <h2>🏆 Финальный рейтинг</h2>

              <div className="player-list">
                {finalResults.length > 0 ? (
                  finalResults.map((player, index) => {
                    const previousScore =
                      index > 0
                        ? finalResults[index - 1].vote_count
                        : null;

                    const rank =
                      previousScore === player.vote_count
                        ? finalResults.findIndex(
                            (item) =>
                              item.vote_count === player.vote_count
                          ) + 1
                        : index + 1;

                    return (
                      <div
                        className={`player ${
                          rank === 1 ? "player-winner" : ""
                        }`}
                        key={player.player_id}
                      >
                        <span>
                          {rank === 1
                            ? "🥇"
                            : rank === 2
                            ? "🥈"
                            : rank === 3
                            ? "🥉"
                            : "👤"}
                        </span>

                        <span>
                          {rank} место — {player.player_name}
                        </span>

                        <strong>{player.vote_count} очков</strong>

                        {rank === 1 && (
                          <span className="winner-label">
                            ПОБЕДИТЕЛЬ
                          </span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p>Загружаем результаты...</p>
                )}
              </div>

              {error && <p className="error">{error}</p>}

              <button className="primary" onClick={leaveRoom}>
                Выйти в главное меню
              </button>
            </>
          ) : roomStatus === "waiting" ? (
            <>
              <div className="big-emoji">🎉</div>
              <div className="eyebrow">КОМНАТА ОЖИДАНИЯ</div>
              <h1>{isHost ? "Ты создатель комнаты!" : "Ожидание игры"}</h1>

              <p>Код комнаты:</p>
              <div className="room-code">{currentRoom}</div>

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
                    <span>👤 {player.name}</span>
                    <span>
                      {player.id === hostId
                        ? "👑 Ведущий"
                        : player.is_ready
                        ? "✅ Готов"
                        : "⏳ Не готов"}
                    </span>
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

                  <button
                    className="primary"
                    disabled={loading}
                    onClick={toggleReady}
                  >
                    {loading
                      ? "Подожди..."
                      : players.find(
                          (player) => player.id === currentPlayerId
                        )?.is_ready
                      ? "❌ Я пока не готов"
                      : "✅ Я готов"}
                  </button>
                </>
              )}

              {error && <p className="error">{error}</p>}
            </>
          ) : (
            <>
              <div className="big-emoji">🎭</div>
              <div className="eyebrow">РАУНД {roundNumber}</div>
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
                    <p className="success">
                      ✅ Твой голос принят! Ждём остальных игроков.
                    </p>
                  ) : (
                    <>
                      <p>Выбери игрока, за которого голосуешь:</p>

                      <div className="player-list">
                        {players
                          .filter(
                            (player) => player.id !== currentPlayerId
                          )
                          .map((player) => (
                            <button
                              className="secondary vote-button"
                              key={player.id}
                              disabled={
                                loading || secondsLeft === 0
                              }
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
                  <div className="big-emoji">📊</div>
                  <h2>🏆 Результаты голосования</h2>

                  <div className="player-list">
                    {(() => {
                      const results = players
                        .map((player) => ({
                          ...player,
                          votes: Number(
                            voteResults.find(
                              (result) =>
                                result.player_id === player.id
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
                            className={`player ${
                              winner ? "player-winner" : ""
                            }`}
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
                    <p>
                      Ожидаем, пока ведущий начнёт следующий раунд.
                    </p>
                  )}
                </>
              )}

              {isHost &&
                (phase === "voting" || phase === "results") && (
                  <>
                    {!showFinishConfirm ? (
                      <button
                        className="secondary"
                        disabled={loading}
                        onClick={() => setShowFinishConfirm(true)}
                      >
                        🏁 Завершить игру
                      </button>
                    ) : (
                      <div className="finish-confirm">
                        <p>
                          Точно завершить игру и показать итоговый
                          рейтинг всем игрокам?
                        </p>

                        <button
                          className="primary"
                          disabled={loading}
                          onClick={finishGame}
                        >
                          {loading
                            ? "Завершаем..."
                            : "Да, завершить игру"}
                        </button>

                        <button
                          className="back"
                          disabled={loading}
                          onClick={() => setShowFinishConfirm(false)}
                        >
                          Отмена
                        </button>
                      </div>
                    )}
                  </>
                )}

              {error && <p className="error">{error}</p>}

              {phase === "voting" && (
                <p>
                  Если все проголосуют раньше, результаты появятся сразу.
                </p>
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
