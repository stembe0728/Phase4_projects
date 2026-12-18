const holes = [...document.querySelectorAll(".hole")];
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");
const bestElement = document.querySelector("#best");
const streakElement = document.querySelector("#streak");
const startButton = document.querySelector("#startButton");
const statusText = document.querySelector("#status");

let score = 0;
let streak = 0;
let timeLeft = 30;
let activeHole = -1;
let previousHole = -1;
let running = false;
let moleTimer = null;
let clockTimer = null;
let best = Number(localStorage.getItem("gardenDashBest")) || 0;

bestElement.textContent = best;

function chooseHole() {
    let nextHole;
    do {
        nextHole = Math.floor(Math.random() * holes.length);
    } while (nextHole === previousHole);
    return nextHole;
}

function showMole() {
    if (!running) return;
    holes.forEach(hole => hole.classList.remove("active"));
    activeHole = chooseHole();
    previousHole = activeHole;
    holes[activeHole].classList.add("active");

    const delay = Math.max(380, 900 - score * 7);
    clearTimeout(moleTimer);
    moleTimer = setTimeout(() => {
        if (holes[activeHole].classList.contains("active")) {
            holes[activeHole].classList.remove("active");
            streak = 0;
            streakElement.textContent = "×0";
        }
        showMole();
    }, delay);
}

function whack(index) {
    if (!running || index !== activeHole || !holes[index].classList.contains("active")) return;

    holes[index].classList.remove("active");
    holes[index].classList.add("hit");
    streak += 1;
    score += 10 + Math.min(5, streak - 1) * 2;
    scoreElement.textContent = score;
    streakElement.textContent = `×${streak}`;
    window.setTimeout(() => holes[index].classList.remove("hit"), 120);
    clearTimeout(moleTimer);
    window.setTimeout(showMole, 120);
}

function finishRound() {
    running = false;
    clearInterval(clockTimer);
    clearTimeout(moleTimer);
    holes.forEach(hole => hole.classList.remove("active"));
    startButton.disabled = false;
    startButton.textContent = "Play again";

    if (score > best) {
        best = score;
        bestElement.textContent = best;
        localStorage.setItem("gardenDashBest", best);
        statusText.textContent = `New best! ${score} points.`;
    } else {
        statusText.textContent = `Round complete. You scored ${score}.`;
    }
}

function startRound() {
    clearInterval(clockTimer);
    clearTimeout(moleTimer);
    score = 0;
    streak = 0;
    timeLeft = 30;
    activeHole = -1;
    previousHole = -1;
    running = true;
    scoreElement.textContent = "0";
    streakElement.textContent = "×0";
    timeElement.textContent = "30";
    statusText.textContent = "Go! Keep that streak alive.";
    startButton.disabled = true;
    startButton.textContent = "Playing…";
    showMole();

    clockTimer = setInterval(() => {
        timeLeft -= 1;
        timeElement.textContent = timeLeft;
        if (timeLeft <= 0) finishRound();
    }, 1000);
}

holes.forEach((hole, index) => hole.addEventListener("click", () => whack(index)));
startButton.addEventListener("click", startRound);
