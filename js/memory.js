
"use strict";

// Picture symbols
const symbols = [
    "🐶", "🐱", "🦊", "🐻", "🐼", "🐸",
    "🐵", "🦁", "🐮", "🐷", "🐰", "🐯"
];

// Game variables
let cards = [];
let previewTimer = null;

// HTML elements
const board = document.getElementById("memoryBoard");
const startButton = document.getElementById("startMemory");
const difficulty = document.getElementById("difficulty");
const statusMessage = document.getElementById("memoryStatus");

// Difficulty settings
const settings = {
    8: { preview: 3 },
    10: { preview: 5 },
    12: { preview: 8 }
};

// Shuffle cards
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

// Start game
function startGame() {
    // Cancel the previous preview, if one exists
    clearTimeout(previewTimer);

    const pairCount = Number(difficulty.value);
    const previewTime = settings[pairCount].preview;

    const selectedSymbols = symbols.slice(0, pairCount);

    cards = shuffle([...selectedSymbols, ...selectedSymbols]);

    board.innerHTML = "";

    // Create cards
    cards.forEach((symbol, index) => {
        const card = document.createElement("button");

        card.className = "memory-card flipped";
        card.textContent = symbol;
        card.dataset.symbol = symbol;
        card.dataset.index = index;
        card.disabled = true;

        board.appendChild(card);
    });

    statusMessage.textContent =
        "Memorize the cards! " + previewTime + " seconds.";

    // Countdown for the preview
    let seconds = previewTime;

    const previewInterval = setInterval(() => {
        seconds--;

        if (seconds <= 0) {
            clearInterval(previewInterval);
            hideCards();
        } else {
            statusMessage.textContent =
                "Memorize the cards! " + seconds + " seconds.";
        }
    }, 1000);

    // Keep reference to the preview interval for restart
    previewTimer = previewInterval;
}

// Hide the cards
function hideCards() {
    const cardElements = board.querySelectorAll(".memory-card");

    cardElements.forEach((card, index) => {
        card.classList.remove("flipped");
        card.textContent = index + 1;
        card.disabled = false;
    });

    statusMessage.textContent = "Find the matching pairs!";
}

// Start button
startButton.addEventListener("click", startGame);
