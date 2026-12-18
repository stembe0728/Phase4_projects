const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const bestElement = document.querySelector("#best");
const statusElement = document.querySelector("#status");
const newGameButton = document.querySelector("#newGame");

const size = 4;
let board = [];
let score = 0;
let best = Number(localStorage.getItem("game2048Best")) || 0;
let won = false;
let touchStart = null;

bestElement.textContent = best;

function emptyBoard() {
    return Array.from({ length: size }, () => Array(size).fill(0));
}

function addRandomTile() {
    const emptyCells = [];
    board.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
        if (!value) emptyCells.push([rowIndex, columnIndex]);
    }));
    if (!emptyCells.length) return;
    const [row, column] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[row][column] = Math.random() < 0.9 ? 2 : 4;
}

function render() {
    boardElement.replaceChildren();
    board.flat().forEach(value => {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.dataset.value = value;
        tile.textContent = value || "";
        tile.setAttribute("aria-label", value ? `Tile ${value}` : "Empty tile");
        boardElement.append(tile);
    });
    scoreElement.textContent = score;
    bestElement.textContent = best;
}

function mergeLine(line) {
    const compact = line.filter(Boolean);
    const merged = [];

    for (let index = 0; index < compact.length; index += 1) {
        if (compact[index] === compact[index + 1]) {
            const value = compact[index] * 2;
            merged.push(value);
            score += value;
            index += 1;
        } else {
            merged.push(compact[index]);
        }
    }

    while (merged.length < size) merged.push(0);
    return merged;
}

function transpose(matrix) {
    return matrix[0].map((_, column) => matrix.map(row => row[column]));
}

function move(direction) {
    const before = JSON.stringify(board);

    if (direction === "left" || direction === "right") {
        board = board.map(row => {
            const line = direction === "right" ? [...row].reverse() : row;
            const merged = mergeLine(line);
            return direction === "right" ? merged.reverse() : merged;
        });
    } else {
        board = transpose(board);
        board = board.map(column => {
            const line = direction === "down" ? [...column].reverse() : column;
            const merged = mergeLine(line);
            return direction === "down" ? merged.reverse() : merged;
        });
        board = transpose(board);
    }

    if (before === JSON.stringify(board)) return;
    addRandomTile();
    if (score > best) {
        best = score;
        localStorage.setItem("game2048Best", best);
    }

    if (!won && board.flat().includes(2048)) {
        won = true;
        statusElement.textContent = "2048 reached! Keep going.";
    } else if (!canMove()) {
        statusElement.textContent = `No moves left. Final score: ${score}`;
    }
    render();
}

function canMove() {
    if (board.flat().includes(0)) return true;
    for (let row = 0; row < size; row += 1) {
        for (let column = 0; column < size; column += 1) {
            if (board[row][column] === board[row + 1]?.[column]) return true;
            if (board[row][column] === board[row][column + 1]) return true;
        }
    }
    return false;
}

function newGame() {
    board = emptyBoard();
    score = 0;
    won = false;
    statusElement.textContent = "Use arrow keys or swipe to move.";
    addRandomTile();
    addRandomTile();
    render();
}

const keyDirections = {
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right",
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down"
};

document.addEventListener("keydown", event => {
    const direction = keyDirections[event.key];
    if (direction) {
        event.preventDefault();
        move(direction);
    }
});

boardElement.addEventListener("pointerdown", event => {
    touchStart = { x: event.clientX, y: event.clientY };
});

boardElement.addEventListener("pointerup", event => {
    if (!touchStart) return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 25) return;
    if (Math.abs(deltaX) > Math.abs(deltaY)) move(deltaX > 0 ? "right" : "left");
    else move(deltaY > 0 ? "down" : "up");
});

newGameButton.addEventListener("click", newGame);
newGame();
