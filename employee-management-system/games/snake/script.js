const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const scoreElement = document.querySelector("#score");
const bestElement = document.querySelector("#best");
const overlay = document.querySelector("#overlay");
const message = document.querySelector("#message");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const restartButton = document.querySelector("#restartButton");

const cellSize = 20;
const cellCount = canvas.width / cellSize;
let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { ...direction };
let score = 0;
let best = Number(localStorage.getItem("neonSnakeBest")) || 0;
let timer = null;
let running = false;
let paused = false;

bestElement.textContent = best;

function resetGame() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = { ...direction };
    score = 0;
    scoreElement.textContent = score;
    placeFood();
    draw();
}

function placeFood() {
    do {
        food = {
            x: Math.floor(Math.random() * cellCount),
            y: Math.floor(Math.random() * cellCount)
        };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    snake.forEach((segment, index) => {
        context.fillStyle = index === 0 ? "#d9ff92" : "#79f2bd";
        context.shadowColor = "#79f2bd";
        context.shadowBlur = index === 0 ? 12 : 4;
        context.fillRect(segment.x * cellSize + 1, segment.y * cellSize + 1, cellSize - 2, cellSize - 2);
    });

    context.fillStyle = "#ffcf5a";
    context.shadowColor = "#ff8a4c";
    context.shadowBlur = 14;
    context.beginPath();
    context.arc(food.x * cellSize + 10, food.y * cellSize + 10, 7, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
}

function endGame() {
    clearInterval(timer);
    running = false;
    message.textContent = `Game over · ${score} points`;
    startButton.textContent = "Play again";
    overlay.classList.remove("hidden");
}

function tick() {
    if (paused) return;

    direction = nextDirection;
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    const hitWall = head.x < 0 || head.x >= cellCount || head.y < 0 || head.y >= cellCount;
    const hitBody = snake.some(segment => segment.x === head.x && segment.y === head.y);

    if (hitWall || hitBody) {
        endGame();
        return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        if (score > best) {
            best = score;
            bestElement.textContent = best;
            localStorage.setItem("neonSnakeBest", best);
        }
        placeFood();
    } else {
        snake.pop();
    }

    draw();
}

function startGame() {
    clearInterval(timer);
    resetGame();
    running = true;
    paused = false;
    pauseButton.textContent = "Pause";
    overlay.classList.add("hidden");
    timer = setInterval(tick, 115);
}

function setDirection(x, y) {
    if (x === -direction.x && y === -direction.y) return;
    nextDirection = { x, y };
}

const directions = {
    ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
    ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
    ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
};

document.addEventListener("keydown", event => {
    if (directions[event.key]) {
        event.preventDefault();
        setDirection(...directions[event.key]);
    } else if (event.code === "Space" && running) {
        event.preventDefault();
        paused = !paused;
        pauseButton.textContent = paused ? "Resume" : "Pause";
    }
});

document.querySelectorAll("[data-direction]").forEach(button => {
    button.addEventListener("click", () => {
        const moves = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
        setDirection(...moves[button.dataset.direction]);
    });
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", () => {
    if (!running) return;
    paused = !paused;
    pauseButton.textContent = paused ? "Resume" : "Pause";
});

resetGame();
