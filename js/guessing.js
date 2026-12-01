
"use strict";

// Game variables
const GUESS_LIMIT = 10;
let secretNumber = randomNumber();
let guesses = [];
let gameOver = false;

// Generate a random whole number from 1 to 100
function randomNumber() {
    return Math.floor(Math.random() * 100) + 1;
}

// HTML elements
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

// Update clock
function updateClock() {
    const now = new Date();
    clock.textContent = "Current time: " + now.toLocaleTimeString();
}

updateClock();
setInterval(updateClock, 1000);

// Update guess history and remaining attempts
function updateDisplays() {
    const guessesLeft = GUESS_LIMIT - guesses.length;

    remaining.textContent = "Guesses remaining: " + guessesLeft;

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

    // Validate input before counting the guess
    if (value === "" || !Number.isInteger(guess) ||
        guess < 1 || guess > 100) {

        feedback.textContent = "Enter a whole number from 1 to 100.";
        return;
    }

    // Record the valid guess
    guesses.push(guess);

    // Update the displays
    updateDisplays();

    // Check for a correct guess first
    if (guess === secretNumber) {
        feedback.textContent = "Correct! You guessed the number!";
        playSound("correct");

        gameOver = true;
        guessButton.disabled = true;

        saveGuessScore(guesses.length);
        showGuessLeaderboard();
        return;
    }

    // Give high or low feedback
    if (guess < secretNumber) {
        feedback.textContent = "Too low!";
    } else {
        feedback.textContent = "Too high!";
    }

    playSound("wrong");

    // Check if the guess limit has been reached
    if (guesses.length >= GUESS_LIMIT) {
        feedback.textContent =
            "Out of guesses! The number was " + secretNumber + ".";

        gameOver = true;
        guessButton.disabled = true;
        return;
    }

    // Clear input for the next guess
    guessInput.value = "";
    guessInput.focus();
}

// Restart game
function restartGame() {
    secretNumber = randomNumber();
    guesses = [];
    gameOver = false;

    guessInput.value = "";
    guessButton.disabled = false;

    feedback.textContent = "New game! Start guessing.";

    updateDisplays();

    guessInput.focus();
}

// Save top five scores
function saveGuessScore(score) {
    const scores = JSON.parse(
        localStorage.getItem("guessScores") || "[]"
    );

    scores.push(score);
    scores.sort((a, b) => a - b);

    localStorage.setItem(
        "guessScores",
        JSON.stringify(scores.slice(0, 5))
    );
}

// Display leaderboard
function showGuessLeaderboard() {
    const scores = JSON.parse(
        localStorage.getItem("guessScores") || "[]"
    );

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

// Initial displays
updateDisplays();
showGuessLeaderboard();
