const display = document.querySelector("#display");
const keys = document.querySelector(".keys");

let expression = "";

function updateDisplay(value = expression || "0") {
    display.textContent = value;
}

function appendValue(value) {
    const lastCharacter = expression.slice(-1);
    const operators = "+-*/";

    if (operators.includes(value)) {
        if (!expression) {
            return;
        }

        if (operators.includes(lastCharacter)) {
            expression = expression.slice(0, -1) + value;
        } else {
            expression += value;
        }
    } else {
        const currentNumber = expression.split(/[+\-*/]/).pop();
        if (value === "." && currentNumber.includes(".")) {
            return;
        }
        expression += value;
    }

    updateDisplay();
}

function calculate() {
    if (!expression || /[+\-*/.]$/.test(expression)) {
        return;
    }

    const safeExpression = expression.replace(/[^0-9+\-*/.]/g, "");

    try {
        const result = Function(`"use strict"; return (${safeExpression})`)();

        if (!Number.isFinite(result)) {
            updateDisplay("Cannot divide by zero");
            expression = "";
            return;
        }

        expression = String(Number(result.toFixed(10)));
        updateDisplay();
    } catch {
        updateDisplay("Error");
        expression = "";
    }
}

function handleKey(value) {
    if (/^[0-9.]$/.test(value) || /^[+\-*/]$/.test(value)) {
        appendValue(value);
        return;
    }

    if (value === "Enter" || value === "=") {
        calculate();
    } else if (value === "Escape" || value.toLowerCase() === "c") {
        expression = "";
        updateDisplay();
    } else if (value === "Backspace") {
        expression = expression.slice(0, -1);
        updateDisplay();
    }
}

keys.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    if (button.dataset.value) {
        handleKey(button.dataset.value);
    } else if (button.dataset.action === "calculate") {
        calculate();
    } else if (button.dataset.action === "clear") {
        expression = "";
        updateDisplay();
    } else if (button.dataset.action === "backspace") {
        expression = expression.slice(0, -1);
        updateDisplay();
    }
});

document.addEventListener("keydown", (event) => {
    const supportedKeys = /^[0-9.+\-*/=]$/.test(event.key)
        || ["Enter", "Escape", "Backspace", "c", "C"].includes(event.key);

    if (supportedKeys) {
        event.preventDefault();
        handleKey(event.key);
    }
});
