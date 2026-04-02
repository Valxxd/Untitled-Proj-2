// Task Database
const tasksDatabase = [
    // Tired
    { text: "Take a 10-minute power nap or just rest your eyes.", maxTime: 15, moods: ['Tired'], energy: ['Low', 'Medium'] },
    { text: "Drink a large glass of water and do some light stretching.", maxTime: 5, moods: ['Tired', 'Stressed'], energy: ['Low', 'Medium', 'High'] },
    { text: "Listen to a chill, relaxing lo-fi playlist.", maxTime: 15, moods: ['Tired', 'Stressed'], energy: ['Low'] },
    { text: "Go for a brief, leisurely walk outside to get fresh air.", maxTime: 15, moods: ['Tired', 'Bored'], energy: ['Medium', 'High'] },
    { text: "Cuddle up with a blanket and rest silently.", maxTime: 15, moods: ['Tired'], energy: ['Low'] },
    
    // Focused
    { text: "Tackle the most important or difficult task on your to-do list.", maxTime: 60, moods: ['Focused'], energy: ['High'] },
    { text: "Write out a detailed action plan for your upcoming week.", maxTime: 30, moods: ['Focused'], energy: ['High', 'Medium'] },
    { text: "Read a chapter of a non-fiction book or an educational article.", maxTime: 30, moods: ['Focused', 'Bored'], energy: ['Medium', 'High'] },
    { text: "Start a strict 25-minute Pomodoro session with zero distractions.", maxTime: 30, moods: ['Focused'], energy: ['High', 'Medium'] },
    { text: "Organize your digital workspace or clean up your inbox to zero.", maxTime: 15, moods: ['Focused'], energy: ['High', 'Medium'] },
    
    // Bored
    { text: "Watch a short, entertaining or educational YouTube video.", maxTime: 15, moods: ['Bored'], energy: ['Low', 'Medium'] },
    { text: "Spend 15 minutes learning a new skill or language online.", maxTime: 15, moods: ['Bored'], energy: ['Medium', 'High'] },
    { text: "Text or call an old friend you haven't spoken to in a while.", maxTime: 15, moods: ['Bored'], energy: ['Medium', 'High'] },
    { text: "Doodle, sketch, or write something randomly on a piece of paper.", maxTime: 15, moods: ['Bored'], energy: ['Low', 'Medium'] },
    { text: "Do a quick brain teaser, puzzle, Sudoku, or Wordle.", maxTime: 15, moods: ['Bored'], energy: ['Medium', 'High'] },
    
    // Stressed
    { text: "Do a 5-minute guided deep breathing exercise (e.g., Box Breathing).", maxTime: 5, moods: ['Stressed'], energy: ['Low', 'Medium', 'High'] },
    { text: "Step away from all screens and look at a distant object outside.", maxTime: 5, moods: ['Stressed'], energy: ['Low', 'Medium', 'High'] },
    { text: "Brain dump: Write down everything that is stressing you out.", maxTime: 15, moods: ['Stressed'], energy: ['Medium'] },
    { text: "Make and slowly drink a warm cup of herbal tea.", maxTime: 15, moods: ['Stressed'], energy: ['Low', 'Medium'] },

    // Generic Quick
    { text: "Declutter your immediate physical desk or workspace.", maxTime: 5, moods: ['Focused', 'Bored', 'Stressed'], energy: ['Medium', 'High'] },
    { text: "Stretch out your neck, shoulders, and back for 2 minutes.", maxTime: 5, moods: ['Tired', 'Focused', 'Stressed', 'Bored'], energy: ['Low', 'Medium', 'High'] },
    
    // Generic Long
    { text: "Watch an episode of your favorite comforting TV show.", maxTime: 60, moods: ['Tired', 'Bored', 'Stressed'], energy: ['Low', 'Medium'] },
    { text: "Cook or prepare a healthy snack/meal from scratch.", maxTime: 60, moods: ['Bored', 'Focused'], energy: ['Medium', 'High'] }
];

// Fallback Task logic if rules yield too few results
const fallbackTasks = [
    "Take three deep breaths and just relax for a minute.",
    "Reflect on one thing you are grateful for today.",
    "Stand up, stretch your arms, and shake off the tension."
];

// DOM Elements
const form = document.getElementById('decision-form');
const resultsContainer = document.getElementById('results-container');
const suggestionsList = document.getElementById('suggestions-list');
const tryAgainBtn = document.getElementById('try-again-btn');
const resetBtn = document.getElementById('reset-btn');

// Local Storage Key
const STORAGE_KEY = 'daily-decision-session';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadSessionData();
});

// Load saved data from localStorage into the form
function loadSessionData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        const { mood, time, energy } = JSON.parse(savedData);
        if (mood) document.getElementById('mood').value = mood;
        if (time) document.getElementById('time').value = time;
        if (energy) document.getElementById('energy').value = energy;
    }
}

// Save form input to localStorage
function saveSessionData(mood, time, energy) {
    const data = { mood, time, energy };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Form Submission
form.addEventListener('submit', (e) => {
    e.preventDefault();
    processForm();
});

// Try Again Button
tryAgainBtn.addEventListener('click', () => {
    // Generate new random suggestions without changing inputs
    processForm(false);
});

// Reset Button
resetBtn.addEventListener('click', () => {
    form.reset();
    localStorage.removeItem(STORAGE_KEY);
    hideResults();
});

function processForm(shouldSave = true) {
    const mood = document.getElementById('mood').value;
    const time = parseInt(document.getElementById('time').value, 10);
    const energy = document.getElementById('energy').value;
    
    if (shouldSave) {
        saveSessionData(mood, time, energy);
    }
    
    const suggestions = getSuggestions(mood, time, energy);
    displaySuggestions(suggestions);
    showResults();
}

function getSuggestions(mood, time, energy) {
    let filteredTasks = tasksDatabase.filter(task => {
        // Must fit within available time unless it's a 1-hour task and time is 60+
        if (task.maxTime > time) return false;
        
        // Mood match
        if (!task.moods.includes(mood)) return false;
        
        // Energy match (if High energy focused, don't show low energy tasks, etc.)
        if (!task.energy.includes(energy)) return false;
        
        return true;
    });
    
    // If we have fewer than 2 tasks, relax the energy constraint
    if (filteredTasks.length < 2) {
        filteredTasks = tasksDatabase.filter(task => {
            if (task.maxTime > time) return false;
            if (!task.moods.includes(mood)) return false;
            return true;
        });
    }

    // Shuffle and pick top 2-3
    filteredTasks = shuffleArray(filteredTasks);
    
    const results = filteredTasks.slice(0, 3).map(t => t.text);
    
    // If STILL empty (very edge case), use fallbacks
    if (results.length === 0) {
        return shuffleArray(fallbackTasks).slice(0, 3);
    }
    
    return results;
}

// Utility: Shuffle Array directly
function shuffleArray(array) {
    let newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
}

function showResults() {
    form.classList.add('hidden');
    resultsContainer.classList.remove('hidden');
}

function hideResults() {
    resultsContainer.classList.add('hidden');
    form.classList.remove('hidden');
}

function displaySuggestions(suggestions) {
    suggestionsList.innerHTML = ''; // Clear previous
    suggestions.forEach(suggestion => {
        const li = document.createElement('li');
        li.textContent = suggestion;
        suggestionsList.appendChild(li);
    });
}
