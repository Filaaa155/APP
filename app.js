let questions = [];
let currentQuestion = 0;
let score = 0;
let wrongQuestions = [];
let timer;
let timeLeft = 10;

fetch("questions.json")
  .then((response) => response.json())
  .then((data) => {
    questions = data;
    showQuestion();
  })
  .catch((error) => console.error("Chyba při načítání otázek:", error));

const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("next-btn");
const resultContainer = document.getElementById("result-container");
const quizContainer = document.getElementById("quiz-container");
const scoreEl = document.getElementById("score");
const restartBtn = document.getElementById("restart-btn");

const timerEl = document.createElement("div");
timerEl.id = "timer";
timerEl.style.marginTop = "10px";
timerEl.style.fontWeight = "bold";
quizContainer.insertBefore(timerEl, nextBtn);

function startTimer() {
  timeLeft = 10;
  timerEl.textContent = `Čas: ${timeLeft}s`;
  clearInterval(timer);
  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = `Čas: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      selectAnswer(null);} 
  }, 1000);
}

function showQuestion() {
  const question = questions[currentQuestion];
  window.location.hash = `otazka-${currentQuestion + 1}`; 
  questionEl.textContent = `Otázka ${currentQuestion + 1}/${questions.length}: ${question.question}`;
  questionEl.textContent = `Otázka ${currentQuestion + 1}/${questions.length}: ${question.question}`;
  answersEl.innerHTML = "";
  question.answers.forEach((answer, index) => {
    const li = document.createElement("li");
    li.textContent = answer;
    li.addEventListener("click", () => selectAnswer(index));
    answersEl.appendChild(li);
  });

  nextBtn.disabled = true;
  startTimer();
}

function selectAnswer(index) {
  clearInterval(timer);
  const question = questions[currentQuestion];
  const allAnswers = answersEl.querySelectorAll("li");

  allAnswers.forEach((li) => (li.style.pointerEvents = "none"));

  if (index === question.correct) {
    if (index !== null) allAnswers[index].style.backgroundColor = "#b8e994";
    score++;
  } else {
    if (index !== null) allAnswers[index].style.backgroundColor = "#f6b0b0";
    allAnswers[question.correct].style.backgroundColor = "#b8e994";
    if (!wrongQuestions.includes(question)) wrongQuestions.push(question);
  }

  nextBtn.disabled = false;
}

nextBtn.addEventListener("click", () => {
  currentQuestion++;
  if (currentQuestion < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

function showResult() {
  quizContainer.classList.add("hidden");
  resultContainer.classList.remove("hidden");

  const bestScore = localStorage.getItem("bestScore") || 0;
  if (score > bestScore) {
    localStorage.setItem("bestScore", score);
  }

  scoreEl.innerHTML = `
    <p>Získal(a) jste <strong>${score}</strong> z ${questions.length} bodů.</p>
    <p>Nejlepší výsledek: ${localStorage.getItem("bestScore")}</p>
    <br>
    <button id="repeat-wrong-btn">🔁 Opakovat chybné otázky</button>
    <canvas id="chart" width="300" height="200"></canvas>
  `;

  renderChart();

  document
    .getElementById("repeat-wrong-btn")
    .addEventListener("click", repeatWrong);
}

function repeatWrong() {
  if (wrongQuestions.length === 0) {
    alert("Žádné chybné otázky k opakování!");
    return;
  }
  questions = [...wrongQuestions];
  currentQuestion = 0;
  score = 0;
  wrongQuestions = [];
  resultContainer.classList.add("hidden");
  quizContainer.classList.remove("hidden");
  showQuestion();
}

restartBtn.addEventListener("click", () => {
  currentQuestion = 0;
  score = 0;
  wrongQuestions = [];
  resultContainer.classList.add("hidden");
  quizContainer.classList.remove("hidden");
  fetch("questions.json")
    .then((response) => response.json())
    .then((data) => {
      questions = data;
      showQuestion();
    });
});

function renderChart() {
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");
  const correct = score;
  const wrong = questions.length - score;
  const total = correct + wrong;
  const correctHeight = (correct / total) * 150;
  const wrongHeight = (wrong / total) * 150;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.beginPath();
  ctx.moveTo(40, 10);
  ctx.lineTo(40, 180);
  ctx.lineTo(260, 180);
  ctx.stroke();

  ctx.fillStyle = "#28a745";
  ctx.fillRect(80, 180 - correctHeight, 50, correctHeight);
  ctx.fillText("Správné", 70, 195);

  ctx.fillStyle = "#dc3545";
  ctx.fillRect(170, 180 - wrongHeight, 50, wrongHeight);
  ctx.fillText("Špatné", 170, 195);
}
window.addEventListener("hashchange", () => {
  const hash = window.location.hash;
  if (hash.includes("otazka-")) {
    const questionIndex = parseInt(hash.split("-")[1]) - 1;
    if (questionIndex >= 0 && questionIndex < questions.length && questionIndex !== currentQuestion) {
      currentQuestion = questionIndex;
      showQuestion();
    }
  }
});
