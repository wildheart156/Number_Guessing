
"use strict";

// Game variables
let secretNumber = randomNumber();
let guessesLeft = 10;
let guesses = [];
let gameOver = false;

// Generate a random whole number from 1 to 100
function randomNumber() {
    return Math.floor(Math.random() * 100) + 1;
}

// Elements
const guessInput = document.getElementById("guessInput");
const guessButton = document.getElementById("guessButton");
const restartButton = document.getElementById("restartButton");
const feedback = document.getElementById("feedback");
const remaining = document.getElementById("remaining");
const guessHistory = document.getElementById("guessHistory");
const clock = document.getElementById("clock");

// Sound effects
function playSound(type) {
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();

    oscillator.connect(volume);
    volume.connect(audio.destination);

    oscillator.frequency.value = type === "correct" ? 800 : 300;
    volume.gain.value = 0.1;

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.15);
}

// Update the clock
function updateClock() {
    const now = new Date();
    clock.textContent = "Current time: " + now.toLocaleTimeString();
}

updateClock();
setInterval(updateClock, 1000);

// Display guesses
function updateHistory() {
    guessHistory.textContent = "Previous guesses: " +
        (guesses.length > 0 ? guesses.join(", ") : "None");
}

// Handle guesses
function makeGuess() {
    if (gameOver) {
        feedback.textContent = "Game over. Restart to play again.";
        return;
    }


    const value = guessInput.value.trim();
    const guess = Number(value);


    // Validate input
    if (value === "" || !Number.isInteger(guess) ||
        guess < 1 || guess > 100) {
        feedback.textContent = "Enter a whole number from 1 to 100.";
        return;
    }
    

    // Every valid guess consumes an attempt
    guessesLeft--;
    guesses.push(guess);

    remaining.textContent = "Guesses remaining: " + guessesLeft;
    updateHistory();

    if (guess === secretNumber) {
        feedback.textContent = "Correct! You guessed the number!";
        playSound("correct");
        gameOver = true;
        guessButton.disabled = true;
        saveGuessScore(guesses.length);
        showGuessLeaderboard();
        return;
    }

    guessesLeft--;

    if (value === "" || !Number.isInteger(guess) ||
        guess < 1 || guess > 100) {
        feedback.textContent = "Invalid guess!";
        return;
    }

    if (guess < secretNumber) {
        feedback.textContent = "Too low!";
    } else {
        feedback.textContent = "Too high!";
    }

    playSound("wrong");

    // Check for loss
    if (guessesLeft === 0) {
        feedback.textContent =
            "Out of guesses! The number was " + secretNumber + ".";
        gameOver = true;
        guessButton.disabled = true;
    }

    guessInput.value = "";
    guessInput.focus();
}

// Restart game
function restartGame() {
    secretNumber = randomNumber();
    guessesLeft = 10;
    guesses = [];
    gameOver = false;

    guessInput.value = "";
    guessButton.disabled = false;

    feedback.textContent = "New game! Start guessing.";
    remaining.textContent = "Guesses remaining: 10";
    guessHistory.textContent = "Previous guesses: None";

    guessInput.focus();
}

// Leaderboard uses the fewest guesses
function saveGuessScore(score) {
    const scores = JSON.parse(localStorage.getItem("guessScores") || "[]");

    scores.push(score);
    scores.sort((a, b) => a - b);

    localStorage.setItem("guessScores", JSON.stringify(scores.slice(0, 5)));
}

function showGuessLeaderboard() {
    const scores = JSON.parse(localStorage.getItem("guessScores") || "[]");
    const list = document.getElementById("guessLeaderboard");

    list.innerHTML = "";

    scores.forEach(score => {
        const item = document.createElement("li");
        item.textContent = score + " guesses";
        list.appendChild(item);
    });
}

// Event listeners
guessButton.addEventListener("click", makeGuess);
restartButton.addEventListener("click", restartGame);

guessInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        makeGuess();
    }
});

// Initial leaderboard display
showGuessLeaderboard();
