const board = document.querySelector("#board");
const movesElement = document.querySelector("#moves");
const pairsElement = document.querySelector("#pairs");
const timeElement = document.querySelector("#time");
const winPanel = document.querySelector("#winPanel");
const result = document.querySelector("#result");
const newGameButtons = [document.querySelector("#newGame"), document.querySelector("#playAgain")];

const symbols = ["☀", "☂", "✿", "◆", "♞", "☕", "♫", "★"];
let firstCard = null;
let secondCard = null;
let locked = false;
let moves = 0;
let matches = 0;
let seconds = 0;
let timer = null;
let started = false;

function shuffledDeck() {
    return [...symbols, ...symbols].sort(() => Math.random() - 0.5);
}

function formatTime(totalSeconds) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
}

function startTimer() {
    if (started) return;
    started = true;
    timer = setInterval(() => {
        seconds += 1;
        timeElement.textContent = formatTime(seconds);
    }, 1000);
}

function finishGame() {
    clearInterval(timer);
    result.textContent = `${moves} moves in ${formatTime(seconds)}`;
    winPanel.hidden = false;
}

function flipCard(card) {
    if (locked || card === firstCard || card.classList.contains("matched")) return;
    startTimer();
    card.classList.add("flipped");

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    locked = true;
    moves += 1;
    movesElement.textContent = moves;

    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
        window.setTimeout(() => {
            firstCard.classList.add("matched");
            secondCard.classList.add("matched");
            firstCard.disabled = true;
            secondCard.disabled = true;
            matches += 1;
            pairsElement.textContent = matches;
            clearTurn();
            if (matches === symbols.length) finishGame();
        }, 350);
    } else {
        window.setTimeout(() => {
            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");
            clearTurn();
        }, 850);
    }
}

function clearTurn() {
    firstCard = null;
    secondCard = null;
    locked = false;
}

function createCard(symbol, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.dataset.symbol = symbol;
    card.setAttribute("aria-label", `Hidden card ${index + 1}`);
    card.innerHTML = `<span class="card-face card-back"></span><span class="card-face card-front">${symbol}</span>`;
    card.addEventListener("click", () => flipCard(card));
    return card;
}

function newGame() {
    clearInterval(timer);
    board.replaceChildren(...shuffledDeck().map(createCard));
    firstCard = null;
    secondCard = null;
    locked = false;
    moves = 0;
    matches = 0;
    seconds = 0;
    started = false;
    movesElement.textContent = "0";
    pairsElement.textContent = "0";
    timeElement.textContent = "00:00";
    winPanel.hidden = true;
}

newGameButtons.forEach(button => button.addEventListener("click", newGame));
newGame();
