
"use strict";

// Picture symbols
const symbols = [
    "🎅", "🤶", "🎄", "🎁", "⛄", "❄️",
    "🦌", "🔔", "🧦", "🕯️", "🍪", "⭐"
];

// Game variables
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let incorrectAttempts = 0;

let secondsLeft = 0;
let overtimeSeconds = 0;

let gameActive = false;
let locked = false;

let previewTimer = null;
let gameTimer = null;
let mismatchTimeout = null;

// HTML elements
const board = document.getElementById("memoryBoard");
const startButton = document.getElementById("startMemory");
const difficulty = document.getElementById("difficulty");
const statusMessage = document.getElementById("memoryStatus");
const timerDisplay = document.getElementById("memoryTimer");
const scoreDisplay = document.getElementById("memoryScore");
const attemptsDisplay = document.getElementById("memoryAttempts");
const leaderboard = document.getElementById("memoryLeaderboard");

// Difficulty settings
const settings = {
    8: { preview: 3, time: 120 },
    10: { preview: 5, time: 150 },
    12: { preview: 8, time: 180 }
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
    // Cancel timers from the previous game
    clearInterval(previewTimer);
    clearInterval(gameTimer);
    clearTimeout(mismatchTimeout);

    // Reset game state
    gameActive = false;
    locked = false;
    flippedCards = [];
    matchedPairs = 0;
    incorrectAttempts = 0;
    overtimeSeconds = 0;

    const pairCount = Number(difficulty.value);
    const setting = settings[pairCount];

    secondsLeft = setting.time;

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

    // Reset displays
    attemptsDisplay.textContent = "Incorrect attempts: 0";
    scoreDisplay.textContent = "Score: --";
    timerDisplay.textContent = "Time: " + secondsLeft;

    // Memorization phase
    let seconds = setting.preview;

    statusMessage.textContent =
        "Memorize the cards! " + seconds + " seconds.";

    previewTimer = setInterval(() => {
        seconds--;

        if (seconds <= 0) {
            clearInterval(previewTimer);
            hideCards();
            startCountdown();
        } else {
            statusMessage.textContent =
                "Memorize the cards! " + seconds + " seconds.";
        }
    }, 1000);
}

// Hide cards
function hideCards() {
    const cardElements = board.querySelectorAll(".memory-card");

    cardElements.forEach((card, index) => {
        card.classList.remove("flipped");
        card.textContent = index + 1;
        card.disabled = false;
    });

    gameActive = true;
    statusMessage.textContent = "Find the matching pairs!";
}

// Start countdown
function startCountdown() {
    gameTimer = setInterval(() => {
        if (secondsLeft > 0) {
            secondsLeft--;

            timerDisplay.textContent = "Time: " + secondsLeft;
        } else {
            // Overtime begins
            overtimeSeconds++;

            timerDisplay.textContent =
                "Overtime: " + overtimeSeconds + " seconds";

            statusMessage.textContent =
                "Overtime! Keep matching to finish.";
        }
    }, 1000);
}

// Handle card clicks
board.addEventListener("click", function (event) {
    const card = event.target.closest(".memory-card");

    // Prevent invalid selections
    if (!card || !gameActive || locked ||
        card.classList.contains("matched") ||
        flippedCards.includes(card)) {
        return;
    }

    // Reveal card
    card.classList.add("flipped");
    card.textContent = card.dataset.symbol;

    flippedCards.push(card);

    // Check after two cards are selected
    if (flippedCards.length === 2) {
        checkMatch();
    }
});

// Check matching cards
function checkMatch() {
    const first = flippedCards[0];
    const second = flippedCards[1];

    // Matching cards
    if (first.dataset.symbol === second.dataset.symbol) {
        first.classList.add("matched");
        second.classList.add("matched");

        first.disabled = true;
        second.disabled = true;

        flippedCards = [];
        matchedPairs++;

        // Check if all pairs have been matched
        if (matchedPairs === cards.length / 2) {
            endGame();
        }

    } else {
        // Incorrect match
        incorrectAttempts++;

        attemptsDisplay.textContent =
            "Incorrect attempts: " + incorrectAttempts;

        locked = true;

        mismatchTimeout = setTimeout(() => {
            first.classList.remove("flipped");
            second.classList.remove("flipped");

            first.textContent = Number(first.dataset.index) + 1;
            second.textContent = Number(second.dataset.index) + 1;

            flippedCards = [];
            locked = false;
            mismatchTimeout = null;

            statusMessage.textContent = "Find the matching pairs!";
        }, 800);
    }
}

// Calculate final score
function endGame() {
    gameActive = false;
    locked = true;

    // Stop game timers
    clearInterval(gameTimer);
    clearInterval(previewTimer);
    clearTimeout(mismatchTimeout);

    // Calculate score
    const score = Math.max(
        0,
        1000 - (incorrectAttempts * 10) - overtimeSeconds
    );

    scoreDisplay.textContent = "Final score: " + score;

    statusMessage.textContent =
        "Congratulations! You matched every pair!";

    saveMemoryScore(score);

    showMemoryLeaderboard();
}

// Save top five scores
function saveMemoryScore(score) {
    const scores = JSON.parse(
        localStorage.getItem("memoryScores") || "[]"
    );

    scores.push(score);

    // Highest scores first
    scores.sort((a, b) => b - a);

    // Only save five scores
    const topFive = scores.slice(0, 5);

    localStorage.setItem(
        "memoryScores",
        JSON.stringify(topFive)
    );
}

// Display leaderboard
function showMemoryLeaderboard() {
    const scores = JSON.parse(
        localStorage.getItem("memoryScores") || "[]"
    );

    leaderboard.innerHTML = "";

    scores.forEach((score, index) => {
        const item = document.createElement("li");

        item.textContent =
            "Rank " + (index + 1) + ": " + score + " points";

        leaderboard.appendChild(item);
    });
}

// Start button event
startButton.addEventListener("click", startGame);

showMemoryLeaderboard();
