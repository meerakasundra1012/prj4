const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextEl = document.querySelector("#origin-text p");
let originText = originTextEl.innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const topScoresList = document.querySelector("#top-scores");

// Pool of paragraphs used for content randomization on reset
const textPool = [
    "The quick brown fox jumps over the lazy dog while the sun sets behind the distant mountains and a gentle breeze carries the scent of pine through the quiet valley below.",
    "Programming is the art of telling another human what one wants the computer to do, and clarity in code is just as important as clarity in writing or in everyday speech.",
    "She sells seashells by the seashore, and the shells she sells are surely seashells, but the tourists rarely notice the careful arrangement of each tiny treasure on the wooden table.",
    "Learning to type quickly and accurately is a skill built through patient practice, steady rhythm, and the willingness to slow down whenever mistakes begin to creep into your work.",
    "In a hole in the ground there lived a hobbit, not a nasty, dirty, wet hole filled with the ends of worms and an oozy smell, but a cozy hole that meant comfort and warmth.",
    "Every great achievement was once considered impossible, and the person who decided to try anyway is usually the one whose name we remember long after the doubters have been forgotten."
];

// Timer state
let timerInterval = null;
let startTime = 0;
let elapsedSeconds = 0;
let timerRunning = false;

// Error tracking state
let errorCount = 0;
let lastInputLength = 0;


// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(num) {
    return num <= 9 ? "0" + num : num;
}


// Run a standard minute/second/hundredths timer:
function runTimer() {
    const now = Date.now();
    const diffMs = now - startTime;
    elapsedSeconds = diffMs / 1000;

    const totalHundredths = Math.floor(diffMs / 10);
    const hundredths = totalHundredths % 100;
    const totalSeconds = Math.floor(totalHundredths / 100);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60);

    theTimer.textContent =
        leadingZero(minutes) + ":" +
        leadingZero(seconds) + ":" +
        leadingZero(hundredths);

    updateWPM();
}

// Calculate and display WPM: (Total Characters / 5) / (Total Seconds / 60)
function updateWPM() {
    const totalChars = testArea.value.length;
    if (elapsedSeconds <= 0 || totalChars === 0) {
        wpmDisplay.textContent = 0;
        return;
    }
    const wpm = (totalChars / 5) / (elapsedSeconds / 60);
    wpmDisplay.textContent = Math.round(wpm);
}


// Match the text entered with the provided text on the page:
function spellCheck() {
    const typed = testArea.value;
    const originSubstring = originText.substring(0, typed.length);

    // Track new errors as the user types additional characters
    if (typed.length > lastInputLength) {
        const newCharIndex = typed.length - 1;
        if (typed.charAt(newCharIndex) !== originText.charAt(newCharIndex)) {
            errorCount++;
            errorDisplay.textContent = errorCount;
        }
    }
    lastInputLength = typed.length;

    if (typed === originText) {
        // Test successfully completed
        clearInterval(timerInterval);
        timerRunning = false;
        testWrapper.classList.remove("typing", "error");
        testWrapper.classList.add("complete");
        saveScore(theTimer.textContent);
    } else if (typed === originSubstring) {
        // On track - typing correctly so far
        testWrapper.classList.remove("error", "complete");
        testWrapper.classList.add("typing");
    } else {
        // Mismatch detected
        testWrapper.classList.remove("typing", "complete");
        testWrapper.classList.add("error");
    }
}


// Start the timer:
function start() {
    if (!timerRunning && testArea.value.length > 0) {
        startTime = Date.now();
        timerInterval = setInterval(runTimer, 10);
        timerRunning = true;
    }
}


// Reset everything:
function reset() {
    clearInterval(timerInterval);
    timerRunning = false;
    elapsedSeconds = 0;
    errorCount = 0;
    lastInputLength = 0;

    testArea.value = "";
    theTimer.textContent = "00:00:00";
    wpmDisplay.textContent = 0;
    errorDisplay.textContent = 0;

    testWrapper.classList.remove("typing", "error", "complete");

    // Inject a random paragraph from the pool
    const randomIndex = Math.floor(Math.random() * textPool.length);
    originTextEl.textContent = textPool[randomIndex];
    originText = originTextEl.innerHTML;
}


// Top 3 score persistence using localStorage
function timeStringToMs(timeStr) {
    const parts = timeStr.split(":").map(Number);
    return (parts[0] * 60 * 1000) + (parts[1] * 1000) + (parts[2] * 10);
}

function loadScores() {
    const stored = localStorage.getItem("topTypingScores");
    return stored ? JSON.parse(stored) : [];
}

function saveScore(timeStr) {
    const scores = loadScores();
    scores.push(timeStr);
    scores.sort((a, b) => timeStringToMs(a) - timeStringToMs(b));
    const topThree = scores.slice(0, 3);
    localStorage.setItem("topTypingScores", JSON.stringify(topThree));
    renderScores();
}

function renderScores() {
    const scores = loadScores();
    topScoresList.innerHTML = "";
    for (let i = 0; i < 3; i++) {
        const li = document.createElement("li");
        li.textContent = scores[i] ? scores[i] : "--:--:--";
        topScoresList.appendChild(li);
    }
}


// Event listeners for keyboard input and the reset button:
testArea.addEventListener("keypress", start);
testArea.addEventListener("input", spellCheck);
resetButton.addEventListener("click", reset);

// Initialize on page load
reset();
renderScores();
