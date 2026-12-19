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
  let available = questions.filter(
    (question) => !used.includes(question)
  );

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

  const isHost = currentPlayerId === hostId;

  const otherPlayers = players.filter(
    (player) => player.id !== currentPlayerId
  );

  const allOthersReady =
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
      .insert({
        code,
        used_questions: []
      })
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
      setError(playerError?.message || "Не удалось создать игрока");
      setLoading(false);
      return;
    }

    await supabase
      .from("rooms")
      .update({ host_id: player.id })
      .eq("id", room.id);

    setCurrentRoom(code);
    setRoomCode(code);
    setCurrentPlayerId(player.id);
    setHostId(player.id);
    setPlayers([player]);
    setRoomStatus("waiting");
    setPhase("waiting");
    setFinalResults([]);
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
    setPhase(room.phase || "waiting");
    setCurrentQuestion(room.current_question || "");
    setRoundNumber(room.round_number || 1);
    setUsedQuestions(room.used_questions || []);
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
        .select("*")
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

    refreshRoom();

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
          refreshRoom();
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
          refreshRoom();
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [currentRoom, currentPlayerId]);

  useEffect(() => {
    if (phase !== "voting" || !votingStartedAt) return;

    const updateTimer = () => {
      const start = new Date(votingStartedAt).getTime();
      const elapsed = Math.floor((Date.now() - start) / 1000);
      const left = Math.max(0, 30 - elapsed);

      setSecondsLeft(left);
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [phase, votingStartedAt]);

  useEffect(() => {
    if (phase !== "voting" || secondsLeft > 0 || !currentRoom) return;

    async function finishVoting() {
      await supabase.rpc("finish_voting", {
        p_room_code: currentRoom,
        p_round_number: roundNumber
      });
    }

    finishVoting();
  }, [phase, secondsLeft, currentRoom, roundNumber]);

  async function toggleReady() {
    const me = players.find((player) => player.id === currentPlayerId);

    if (!me || isHost || loading) return;

    setLoading(true);

    const { error: readyError } = await supabase
      .from("players")
      .update({ is_ready: !me.is_ready })
      .eq("id", currentPlayerId);

    if (readyError) {
      setError(readyError.message);
    }

    setLoading(false);
  }

  async function startGame() {
    if (!isHost || !allOthersReady || loading) return;

    setLoading(true);
    setError("");

    const next = getNextQuestion(usedQuestions);

    const { error: startError } = await supabase
      .from("rooms")
      .update({
        status: "playing",
        phase: "voting",
        current_question: next.question,
        round_number: 1,
        used_questions: next.used,
        voting_started_at: new Date().toISOString()
      })
      .eq("code", currentRoom);

    if (startError) {
      setError(startError.message);
    } else {
      setFinalResults([]);
      setVotedRound(0);
    }

    setLoading(false);
  }

  async function submitVote(playerId: string) {
    if (hasVoted || loading || playerId === currentPlayerId) return;

    setLoading(true);
    setError("");

    const { error: voteError } = await supabase.rpc("submit_vote", {
      p_room_code: currentRoom,
      p_voted_for: playerId,
      p_round_number: roundNumber
    });

    if (voteError) {
      setError(voteError.message);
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

    const { error: nextError } = await supabase
      .from("rooms")
      .update({
        phase: "voting",
        current_question: next.question,
        round_number: roundNumber + 1,
        used_questions: next.used,
        voting_started_at: new Date().toISOString()
      })
      .eq("code", currentRoom);

    if (nextError) {
      setError(nextError.message);
    } else {
      setVotedRound(0);
      setVoteResults([]);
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

  async function leaveRoom() {
    if (loading) return;

    setLoading(true);

    await supabase
      .from("players")
      .delete()
      .eq("id", currentPlayerId);

    setCurrentRoom("");
    setCurrentPlayerId("");
    setHostId("");
    setPlayers([]);
    setCurrentQuestion("");
    setVoteResults([]);
    setFinalResults([]);
    setShowFinishConfirm(false);
    setRoomStatus("waiting");
    setPhase("waiting");
    setScreen("home");
    setLoading(false);
  }
    return (
    <div className="app">
      {screen === "home" && (
        <>
          <div className="topbar">
            <div className="logo">🎭</div>
            <div>
              <div className="brand">КТО ИЗ ВАС?</div>
              <div className="subtitle">Игра для весёлой компании</div>
            </div>
          </div>

          <div className="hero">
            <div className="eyebrow">ИГРА ДЛЯ КОМПАНИИ</div>
            <h1>Узнай, что друзья думают о тебе!</h1>
            <p>
              Отвечайте на интересные вопросы, голосуйте друг за друга
              и узнайте, кто станет звездой вашей компании.
            </p>
            <div className="hero-emoji">🎮</div>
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
              👥 Присоединиться
            </button>
          </div>

          <div className="features">
            <div>🎯 Сотни интересных вопросов</div>
            <div>👥 Играй с друзьями онлайн</div>
            <div>🏆 Узнай финальный рейтинг компании</div>
          </div>

          {error && <p className="error">{error}</p>}

          <footer>Собери друзей и узнай, кто из вас!</footer>
        </>
      )}

      {screen === "create" && (
        <div className="panel">
          <div className="big-emoji">👑</div>
          <h1>Создать игру</h1>
          <p>Ты станешь ведущим этой комнаты.</p>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Твоё имя"
            maxLength={20}
          />

          <button
            className="primary"
            disabled={loading}
            onClick={createGame}
          >
            {loading ? "Создаём..." : "Создать комнату"}
          </button>

          <button className="back" onClick={() => setScreen("home")}>
            Назад
          </button>

          {error && <p className="error">{error}</p>}
        </div>
      )}

      {screen === "join" && (
        <div className="panel">
          <div className="big-emoji">🚪</div>
          <h1>Войти в игру</h1>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Твоё имя"
            maxLength={20}
          />

          <input
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            placeholder="Код комнаты"
            maxLength={6}
          />

          <button
            className="primary"
            disabled={loading}
            onClick={joinGame}
          >
            {loading ? "Входим..." : "Войти"}
          </button>

          <button className="back" onClick={() => setScreen("home")}>
            Назад
          </button>

          {error && <p className="error">{error}</p>}
        </div>
      )}

      {screen === "room" && (
        <div className="panel">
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
                            (item) => item.vote_count === player.vote_count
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
                          <span className="winner-label">ПОБЕДИТЕЛЬ</span>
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
              <div className="big-emoji">🎮</div>
              <div className="eyebrow">КОМНАТА ОЖИДАНИЯ</div>
              <h1>Кто из вас?</h1>

              <p>Код комнаты:</p>
              <div className="room-code">{currentRoom}</div>

              <button
                className="secondary"
                onClick={() => {
                  navigator.clipboard.writeText(currentRoom);
                }}
              >
                📋 Скопировать код
              </button>

              <h2>Игроки ({players.length})</h2>

              <div className="player-list">
                {players.map((player) => (
                  <div className="player" key={player.id}>
                    <span>{player.name}</span>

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

              {!isHost && (
                <button
                  className="primary"
                  disabled={loading}
                  onClick={toggleReady}
                >
                  {players.find((p) => p.id === currentPlayerId)?.is_ready
                    ? "Не готов"
                    : "Я готов"}
                </button>
              )}

              {isHost && (
                <button
                  className="primary"
                  disabled={!allOthersReady || loading}
                  onClick={startGame}
                >
                  {loading ? "Запускаем..." : "Начать игру"}
                </button>
              )}

              {isHost && otherPlayers.length === 0 && (
                <p>Для начала игры нужен хотя бы ещё один игрок.</p>
              )}

              {error && <p className="error">{error}</p>}

              <button className="back" onClick={leaveRoom}>
                Выйти из комнаты
              </button>
            </>
          ) : (
            <>
              <div className="eyebrow">РАУНД {roundNumber}</div>
              <h1>{currentQuestion}</h1>

              {phase === "voting" && (
                <>
                  <div className="timer">
                    ⏱ {secondsLeft} сек.
                  </div>

                  <p>Кто больше всего подходит под этот вопрос?</p>

                  <div className="player-list">
                    {players
                      .filter((player) => player.id !== currentPlayerId)
                      .map((player) => (
                        <button
                          className="vote-button"
                          key={player.id}
                          disabled={hasVoted || loading}
                          onClick={() => submitVote(player.id)}
                        >
                          {player.name}
                        </button>
                      ))}
                  </div>

                  {hasVoted && (
                    <p className="success">
                      ✅ Твой голос принят!
                    </p>
                  )}

                  {!hasVoted && (
                    <p>Выбери одного игрока. На голосование есть 30 секунд.</p>
                  )}
                </>
              )}

              {phase === "results" && (
                <>
                  <div className="big-emoji">📊</div>
                  <h2>Результаты раунда</h2>

                  <div className="player-list">
                    {players
                      .map((player) => ({
                        ...player,
                        votes:
                          voteResults.find(
                            (result) => result.player_id === player.id
                          )?.vote_count || 0
                      }))
                      .sort((a, b) => b.votes - a.votes)
                      .map((player, index) => (
                        <div className="player" key={player.id}>
                          <span>
                            {index + 1}. {player.name}
                          </span>
                          <strong>{player.votes} голосов</strong>
                        </div>
                      ))}
                  </div>

                  {isHost && (
                    <button
                      className="primary"
                      disabled={loading}
                      onClick={nextRound}
                    >
                      {loading ? "Загружаем..." : "Следующий раунд"}
                    </button>
                  )}

                  {!isHost && (
                    <p>Ожидаем следующего раунда от ведущего...</p>
                  )}
                </>
              )}

              {isHost && (phase === "voting" || phase === "results") && (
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
                    <div className="player-list">
                      <p>
                        Точно завершить игру и показать итоговый рейтинг
                        всем игрокам?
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
            </>
          )}
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
