const cells = [...document.querySelectorAll("[data-index]")];
const statusText = document.querySelector("#status");
const scoreX = document.querySelector("#scoreX");
const scoreO = document.querySelector("#scoreO");
const scoreDraws = document.querySelector("#scoreDraws");
const nextButton = document.querySelector("#nextButton");
const resetButton = document.querySelector("#resetButton");

const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

let board = Array(9).fill("");
let currentPlayer = "X";
let roundOver = false;
const scores = { X: 0, O: 0, draws: 0 };

function findWinningLine() {
    return winningLines.find(line => line.every(index => board[index] && board[index] === board[line[0]]));
}

function renderScores() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraws.textContent = scores.draws;
}

function playMove(index) {
    if (roundOver || board[index]) return;

    board[index] = currentPlayer;
    cells[index].textContent = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase());
    cells[index].disabled = true;

    const winningLine = findWinningLine();
    if (winningLine) {
        roundOver = true;
        scores[currentPlayer] += 1;
        winningLine.forEach(cellIndex => cells[cellIndex].classList.add("winner"));
        statusText.textContent = `Player ${currentPlayer} wins the round!`;
        renderScores();
        return;
    }

    if (board.every(Boolean)) {
        roundOver = true;
        scores.draws += 1;
        statusText.textContent = "A perfect draw.";
        renderScores();
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer}, make your move`;
}

function newRound() {
    board = Array(9).fill("");
    currentPlayer = "X";
    roundOver = false;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.disabled = false;
        cell.classList.remove("x", "o", "winner");
    });
    statusText.textContent = "Player X, make your move";
}

cells.forEach(cell => cell.addEventListener("click", () => playMove(Number(cell.dataset.index))));
nextButton.addEventListener("click", newRound);
resetButton.addEventListener("click", () => {
    scores.X = 0;
    scores.O = 0;
    scores.draws = 0;
    renderScores();
    newRound();
});
