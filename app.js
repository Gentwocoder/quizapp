const QUESTIONS_URL = 'questions.json';
const LEADERBOARD_KEY = 'quiz_leaderboard';

// UI elements
const loaderEl = document.getElementById('loader');
const quizEl = document.getElementById('quiz');
const endScreenEl = document.getElementById('endScreen');
const errorEl = document.getElementById('error');
const questionEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const currentEl = document.getElementById('current');
const totalEl = document.getElementById('total');
const nextBtn = document.getElementById('nextBtn');
const timerEl = document.getElementById('timer');
const scoreText = document.getElementById('scoreText');
const playerNameInput = document.getElementById('playerName');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const leaderboardList = document.getElementById('leaderboardList');
const restartBtn = document.getElementById('restartBtn');

let questions = [];
let currentIndex = 0;
let score = 0;
let selectedIndex = null;
let timer = null;
let timeRemaining = 0;
let autoAdvanceTimer = null;

async function init() {
  try {
    loaderEl.classList.remove('hidden');
    const resp = await fetch(QUESTIONS_URL, {cache: 'no-cache'});
    if (!resp.ok) throw new Error(`Failed to load questions (${resp.status})`);
    const data = await resp.json();
    validateQuestions(data);
    questions = shuffle(data.slice());
    startQuiz();
  } catch (err) {
    showError(err.message || 'Unknown error loading questions');
    console.error(err);
  } finally {
    loaderEl.classList.add('hidden');
  }
}

function validateQuestions(data){
  if (!Array.isArray(data) || data.length === 0) throw new Error('Questions data must be a non-empty array');
  data.forEach((q, i) => {
    if (typeof q.question !== 'string' || !Array.isArray(q.choices) || q.choices.length < 2) {
      throw new Error(`Invalid question format at index ${i}`);
    }
    if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.choices.length) {
      throw new Error(`Invalid answer index for question at index ${i}`);
    }
  });
}

function shuffle(arr){
  for (let i = arr.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startQuiz(){
  currentIndex = 0; score = 0; selectedIndex = null;
  totalEl.textContent = questions.length;
  showQuiz();
  renderQuestion();
}

function showQuiz(){
  errorEl.classList.add('hidden');
  endScreenEl.classList.add('hidden');
  quizEl.classList.remove('hidden');
}

function showEnd(){
  quizEl.classList.add('hidden');
  endScreenEl.classList.remove('hidden');
  scoreText.textContent = `You scored ${score} / ${questions.length}`;
  renderLeaderboard();
}

function showError(msg){
  loaderEl.classList.add('hidden');
  quizEl.classList.add('hidden');
  endScreenEl.classList.add('hidden');
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
}

function renderQuestion(){
  clearTimer();
  selectedIndex = null;
  nextBtn.disabled = true;
  const q = questions[currentIndex];
  currentEl.textContent = currentIndex + 1;
  questionEl.textContent = q.question;
  choicesEl.innerHTML = '';
  q.choices.forEach((choiceText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.type = 'button';
    btn.textContent = choiceText;
    btn.dataset.index = idx;
    // accessibility
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-pressed', 'false');
    btn.tabIndex = 0;
    btn.addEventListener('click', onChoiceClicked);
    btn.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); btn.click(); }
    });
    choicesEl.appendChild(btn);
  });

  // Timer: run only if question has a `time` value
  if (typeof q.time === 'number' && q.time > 0){
    timeRemaining = q.time;
    updateTimerDisplay(timeRemaining);
    timer = setInterval(() => {
      timeRemaining -= 1;
      updateTimerDisplay(timeRemaining);
      if (timeRemaining <= 0) {
        clearTimer();
        handleTimeout();
      }
    }, 1000);
  } else {
    timerEl.textContent = '';
  }
  // focus the first choice for keyboard users
  const first = choicesEl.querySelector('.choice');
  if (first) first.focus();
}

function onChoiceClicked(e){
  const idx = Number(e.currentTarget.dataset.index);
  if (selectedIndex !== null) return; // already answered
  selectedIndex = idx;
  evaluateAnswer();
}

function evaluateAnswer(){
  // cancel any pending auto-advance
  if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
  const q = questions[currentIndex];
  const correct = q.answer;
  const choiceButtons = Array.from(choicesEl.children);
  choiceButtons.forEach((btn, idx) => {
    btn.disabled = true;
    btn.setAttribute('aria-pressed', 'false');
    if (idx === correct) btn.classList.add('correct');
    if (idx === selectedIndex && idx !== correct) btn.classList.add('wrong');
  });
  if (selectedIndex === correct) {
    score += 1;
  }
  // mark selected for screen readers
  const sel = choiceButtons[selectedIndex];
  if (sel) sel.setAttribute('aria-pressed', 'true');
  nextBtn.disabled = false;
  clearTimer();
}

function handleTimeout(){
  selectedIndex = null; // mark as no selection
  const q = questions[currentIndex];
  const correct = q.answer;
  const choiceButtons = Array.from(choicesEl.children);
  choiceButtons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === correct) btn.classList.add('correct');
  });
  nextBtn.disabled = false;
  // auto-advance after a short delay
  if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
  autoAdvanceTimer = setTimeout(() => {
    // if still on same question, advance
    if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    } else {
      showEnd();
    }
  }, 1500);
}

function updateTimerDisplay(s){
  const mm = String(Math.floor(s/60)).padStart(2,'0');
  const ss = String(s%60).padStart(2,'0');
  timerEl.textContent = `${mm}:${ss}`;
}

function clearTimer(){
  if (timer) { clearInterval(timer); timer = null; }
}

nextBtn.addEventListener('click', () => {
  // cancel any pending auto-advance
  if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
  currentIndex += 1;
  if (currentIndex >= questions.length){
    showEnd();
  } else {
    renderQuestion();
  }
});

restartBtn.addEventListener('click', () => {
  questions = shuffle(questions.slice());
  startQuiz();
});

saveScoreBtn.addEventListener('click', () => {
  const name = (playerNameInput.value || 'Anonymous').trim();
  const entry = {name, score, total: questions.length, date: new Date().toISOString()};
  saveLeaderboardEntry(entry);
  renderLeaderboard();
  playerNameInput.value = '';
});

function getLeaderboard(){
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) throw new Error('Bad leaderboard format');
    return arr;
  } catch (err){
    console.warn('Failed reading leaderboard', err);
    localStorage.removeItem(LEADERBOARD_KEY);
    return [];
  }
}

function saveLeaderboardEntry(entry){
  const arr = getLeaderboard();
  arr.push(entry);
  arr.sort((a,b) => (b.score - a.score) || (new Date(b.date).getTime() - new Date(a.date).getTime()));
  if (arr.length > 10) arr.length = 10;
  try { localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(arr)); }
  catch (err){ console.warn('Failed to save leaderboard', err); }
}

function renderLeaderboard(){
  const arr = getLeaderboard();
  leaderboardList.innerHTML = '';
  if (arr.length === 0){
    leaderboardList.innerHTML = '<li>No scores yet</li>';
    return;
  }
  arr.forEach((e) => {
    const li = document.createElement('li');
    li.textContent = `${e.name} — ${e.score}/${e.total} (${new Date(e.date).toLocaleString()})`;
    leaderboardList.appendChild(li);
  });
}

// Init
init();

// Basic accessibility: allow Enter on choices container to select focused button
choicesEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const active = document.activeElement;
    if (active && active.classList.contains('choice')) active.click();
  }
});

// Expose for debugging
window._quiz = { questions };
