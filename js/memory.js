
"use strict";

// Picture symbols used for the matching game
const symbols = [
    "🐶", "🐱", "🦊", "🐻", "🐼", "🐸",
    "🐵", "🦁", "🐮", "🐷", "🐰", "🐯"
];

// Game variables
let cards = [];

// HTML elements
const board = document.getElementById("memoryBoard");
const startButton = document.getElementById("startMemory");
const difficulty = document.getElementById("difficulty");
const statusMessage = document.getElementById("memoryStatus");

// Shuffle the cards
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        // Swap two cards
        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

// Start a new game
function startGame() {
    // Get the number of pairs selected
    const pairCount = Number(difficulty.value);

    // Select the appropriate number of symbols
    const selectedSymbols = symbols.slice(0, pairCount);

    // Duplicate the symbols to create pairs
    cards = [...selectedSymbols, ...selectedSymbols];

    // Shuffle the cards
    cards = shuffle(cards);

    // Clear the previous board
    board.innerHTML = "";

    // Create a button for each card
    cards.forEach((symbol, index) => {
        const card = document.createElement("button");

        card.className = "memory-card";
        card.textContent = symbol;
        card.dataset.symbol = symbol;
        card.dataset.index = index;

        // Display each card
        board.appendChild(card);
    });

    statusMessage.textContent = "New board created!";
}

// Start button event
startButton.addEventListener("click", startGame);
