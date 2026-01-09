// ========================================
// AUTH FUNCTIONS (Must be at top)
// ========================================

function showSignup() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('signup-screen').style.display = 'block';
}

function showLogin() {
    document.getElementById('signup-screen').style.display = 'none';
    document.getElementById('login-screen').style.display = 'block';
}

async function handleSignup() {
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-password-confirm').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }

    const { data, error } = await signUp(email, password);
    
    if (error) {
        alert('Signup failed: ' + error.message);
        return;
    }

    alert('Signup successful! You can now login.');
    showLogin();
}

async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    const { data, error} = await signIn(email, password);
    
    if (error) {
        alert('Login failed: ' + error.message);
        return;
    }

    // Hide auth, show app
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('app-container').style.display = 'block';
    
    // Load user data from cloud
    await loadUserData();
    
    // Initialize the workout tracker
    initApp();
}

async function handleLogout() {
    // Sync local data to cloud before logout
    await syncLocalDataToCloud();
    
    const { error } = await signOut();
    
    if (error) {
        alert('Logout failed: ' + error.message);
        return;
    }

    // Show auth, hide app
    document.getElementById('auth-container').style.display = 'block';
    document.getElementById('app-container').style.display = 'none';
    showLogin();
}

async function loadUserData() {
    const { data, error } = await loadWorkouts();
    
    if (error) {
        console.error('Error loading workouts:', error);
        return;
    }

    // Merge cloud data with local data
    const workoutData = {};
    if (data && data.length > 0) {
        data.forEach(workout => {
            const key = `${workout.exercise}_${workout.date}`;
            workoutData[key] = {
                weights: workout.weights,
                reps: workout.reps
            };
        });
        localStorage.setItem('workoutData', JSON.stringify(workoutData));
    }
}

// Check auth status on page load
window.addEventListener('DOMContentLoaded', async () => {
    const user = await getCurrentUser();
    
    if (user) {
        // User is logged in
        document.getElementById('auth-container').style.display = 'none';
        document.getElementById('app-container').style.display = 'block';
        await loadUserData();
        initApp();
    } else {
        // User is not logged in
        document.getElementById('auth-container').style.display = 'block';
        document.getElementById('app-container').style.display = 'none';
    }
});

// ========================================
// WORKOUT TRACKER APP
// ========================================

// Workout schedule from JSON
const workoutSchedule = {
  "0": { "name": "OFF", "exercises": ["Leg Raises/ Hanging Leg Raises", "Bodyweight Crunches/ Decline Crunches", "Oblique Twists"] },
  "1": { "name": "Chest/Triceps", "exercises": ["Dips / Dip Machine if available", "Pec Deck/ Incline DB if not Available", "Flat Bench Variation", "Decline Alt w/ DB Pullover", "Overhead Tricep Press Alt w/ Push downs", "Lat Pull Downs"] },
  "2": { "name": "Back/Biceps", "exercises": ["Lat Pull Downs", "T Bar Row Alt w/ BB Row", "Single Arm Row", "Rack Pulls", "DB Curls Alt w/ BB Curls", "Hammer Curls"] },
  "3": { "name": "OFF", "exercises": ["Leg Raises/ Hanging Leg Raises", "Bodyweight Crunches/ Decline Crunches", "Oblique Twists", "Leg Extension Alt w/ Hamstring Curls"] },
  "4": { "name": "Legs", "exercises": ["Leg Extension Alt w/ Hamstring Curls", "Leg Press Narrow Atl w/ Wide", "Squat Variation Alt w/Stiff Leg Deadlift", "Walking Lunges (reps is for each leg)", "Calf Raises Variation", "Cable Face Pulls"] },
  "5": { "name": "Shoulders", "exercises": ["Cable Face Pulls", "Reverse Pec Deck", "Side Laterals", "Front Raise", "Shoulder Press Variation", "Shrugs", "Dips / Dip Machine if available"] },
  "6": { "name": "Arms/Abs", "exercises": ["Dips / Dip Machine if available", "Close Grip Bench Variation", "Overhead Tricep Press Alt w/ Push downs", "DB Curls Alt w/ BB Curls", "Hammer Curls", "Leg Raises/ Hanging Leg Raises"] }
};

// Global state
let currentWeek = 1;
let currentDay = 1; // Monday
let selectedExercise = null;
let currentMode = 'log'; // 'log' or 'progress'

// Program start date
const programStart = new Date(2026, 0, 1); // January 1, 2026

function initApp() {
    // Initialize workout data if not exists
    if (!localStorage.getItem('workoutData')) {
        localStorage.setItem('workoutData', JSON.stringify({}));
    }
    
    // Set to today's week and day automatically
    setToToday();
    
    renderApp();
}

// New function to calculate and set today's week and day
function setToToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    
    // Program started Jan 1, 2026 (Thursday)
    const programStartCopy = new Date(programStart);
    programStartCopy.setHours(0, 0, 0, 0);
    
    // Calculate days since program start
    const diffTime = today - programStartCopy;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // Jan 1, 2026 was Thursday (day 4 in JS: 0=Sun, 4=Thu)
    // Week 1 = Jan 1-3 (Thu-Sat, partial week)
    // Week 2+ start on Sundays
    
    // Days until first Sunday (Jan 4, 2026)
    const daysUntilFirstSunday = (7 - 4) % 7; // 3 days (Thu->Fri->Sat = 3 days until Sun)
    
    let weekNumber;
    if (diffDays < daysUntilFirstSunday) {
        // Still in Week 1 (Jan 1-3)
        weekNumber = 1;
    } else {
        // After first Sunday, calculate which week we're in
        const daysAfterFirstSunday = diffDays - daysUntilFirstSunday;
        weekNumber = 2 + Math.floor(daysAfterFirstSunday / 7);
    }
    
    // Set current week (capped at 52)
    currentWeek = Math.min(Math.max(weekNumber, 1), 52);
    
    // Get actual day of week (0=Sun, 1=Mon, ..., 6=Sat)
    currentDay = today.getDay();
    
    const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    console.log(`Today is ${today.toDateString()}: Week ${currentWeek}, Day ${currentDay} (${dayNames[currentDay]}) - ${diffDays} days since program start`);
}

function renderApp() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <div class="container">
            <div class="week-selector">
                <button onclick="previousWeek()">◀ Previous</button>
                <span class="week-display">Week ${currentWeek} / 52</span>
                <button onclick="nextWeek()">Next ▶</button>
            </div>
            
            <div class="mode-toggle">
                <button class="${currentMode === 'log' ? 'active' : ''}" onclick="setMode('log')">Log Workout</button>
                <button class="${currentMode === 'progress' ? 'active' : ''}" onclick="setMode('progress')">Progress</button>
            </div>
            
            <div class="day-selector">
                ${renderDayButtons()}
            </div>
            
            <div class="workout-content">
                ${currentMode === 'log' ? renderLogMode() : renderProgressMode()}
            </div>
        </div>
    `;
}

function renderDayButtons() {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map((day, index) => {
        const isActive = index === currentDay;
        const workout = workoutSchedule[index];
        return `<button class="day-btn ${isActive ? 'active' : ''}" onclick="selectDay(${index})">
            ${day}<br><small>${workout.name}</small>
        </button>`;
    }).join('');
}

function renderLogMode() {
    const workout = workoutSchedule[currentDay];
    const date = getDateForWeekAndDay(currentWeek, currentDay);
    const dateStr = formatDate(date);
    
    return `
        <div class="log-mode">
            <h3>${workout.name} - ${dateStr}</h3>
            <div class="exercise-list">
                ${workout.exercises.map(exercise => renderExerciseCard(exercise, dateStr)).join('')}
            </div>
        </div>
    `;
}

function renderExerciseCard(exercise, date) {
    const key = `${exercise}_${date}`;
    const data = getWorkoutData(key);
    const hasData = data && (data.weights || data.reps);
    
    return `
        <div class="exercise-card ${hasData ? 'completed' : ''}" onclick="selectExercise('${exercise}', '${date}')">
            <div class="exercise-name">${exercise}</div>
            ${hasData ? 
                `<div class="exercise-data">
                    <strong>Weights:</strong> ${data.weights || 'N/A'}<br>
                    <strong>Reps:</strong> ${data.reps || 'N/A'}
                </div>` 
                : 
                '<div class="exercise-data">Tap to log</div>'
            }
        </div>
    `;
}

function renderProgressMode() {
    const workout = workoutSchedule[currentDay];
    
    return `
        <div class="progress-mode">
            <h3>${workout.name} - Progress Tracking</h3>
            <div class="progress-list">
                ${workout.exercises.map(exercise => renderProgressCard(exercise)).join('')}
            </div>
        </div>
    `;
}

function renderProgressCard(exercise) {
    const history = getExerciseHistory(exercise);
    const peak = getPeakPerformance(history);
    
    return `
        <div class="progress-card">
            <div class="exercise-name">${exercise}</div>
            ${history.length > 0 ? `
                <div class="peak-stats">
                    <strong>Peak:</strong> ${peak.weights} lbs × ${peak.reps} reps
                    <br><small>${peak.date}</small>
                </div>
                <div class="history-count">${history.length} workouts logged</div>
            ` : '<div class="no-data">No data yet</div>'}
        </div>
    `;
}

// Navigation functions
function previousWeek() {
    if (currentWeek > 1) {
        currentWeek--;
        renderApp();
    }
}

function nextWeek() {
    if (currentWeek < 52) {
        currentWeek++;
        renderApp();
    }
}

function selectDay(dayIndex) {
    currentDay = dayIndex;
    renderApp();
}

function setMode(mode) {
    currentMode = mode;
    renderApp();
}

// ========================================
// VALIDATION FUNCTIONS
// ========================================

// Basic Validation (Phase 1)
function validateWorkoutInput(weights, reps) {
    const errors = [];
    
    // Check if empty
    if (!weights || weights.trim() === '') {
        errors.push("⚠️ Weights cannot be empty");
    }
    if (!reps || reps.trim() === '') {
        errors.push("⚠️ Reps cannot be empty");
    }
    
    if (errors.length > 0) {
        return { valid: false, errors };
    }
    
    // Parse values
    const weightArr = weights.split(',').map(w => w.trim()).filter(w => w !== '');
    const repsArr = reps.split(',').map(r => r.trim()).filter(r => r !== '');
    
    // Check if all are numbers
    const invalidWeights = weightArr.filter(w => isNaN(w));
    if (invalidWeights.length > 0) {
        errors.push("⚠️ Weights must be numbers (e.g., 135,150,165)");
    }
    
    const invalidReps = repsArr.filter(r => isNaN(r));
    if (invalidReps.length > 0) {
        errors.push("⚠️ Reps must be numbers (e.g., 12,10,8)");
    }
    
    // Check if counts match
    if (weightArr.length !== repsArr.length) {
        errors.push(`⚠️ Number of weights (${weightArr.length}) must match number of reps (${repsArr.length})`);
    }
    
    // Enhanced validation: Range checks
    const weightValues = weightArr.map(Number);
    if (weightValues.some(w => w < 0)) {
        errors.push("⚠️ Weights cannot be negative");
    }
    if (weightValues.some(w => w > 1000)) {
        errors.push("⚠️ Weights seem unrealistic (over 1000 lbs). Please check.");
    }
    
    const repsValues = repsArr.map(Number);
    if (repsValues.some(r => r < 0)) {
        errors.push("⚠️ Reps cannot be negative");
    }
    if (repsValues.some(r => r > 100)) {
        errors.push("⚠️ Reps seem unrealistic (over 100). Please check.");
    }
    
    // Enhanced validation: Reasonable set count (adjusted for user's typical 12 sets)
    if (weightArr.length > 15) {
        errors.push("⚠️ More than 15 sets? Please verify your input.");
    }
    
    if (errors.length > 0) {
        return { valid: false, errors };
    }
    
    return { 
        valid: true, 
        errors: [],
        cleanedWeights: weightArr.join(','),
        cleanedReps: repsArr.join(',')
    };
}

// Format validation errors for display
function formatValidationErrors(errors) {
    return "❌ Please fix the following:\n\n" + errors.map((err, i) => `${i + 1}. ${err}`).join('\n');
}

// Helper: Check if workout already logged today
function isWorkoutAlreadyLogged(exercise, date) {
    const key = `${exercise}_${date}`;
    const data = getWorkoutData(key);
    return data && (data.weights || data.reps);
}

// ========================================
// EXERCISE SELECTION & INPUT
// ========================================

async function selectExercise(exercise, date) {
    selectedExercise = exercise;
    const key = `${exercise}_${date}`;
    const existingData = getWorkoutData(key) || { weights: '', reps: '' };
    
    // Check if already logged (optional warning)
    if (isWorkoutAlreadyLogged(exercise, date)) {
        const overwrite = confirm(`⚠️ You already logged ${exercise} on ${date}.\n\nDo you want to update it?`);
        if (!overwrite) return;
    }
    
    let weightsInput = null;
    let repsInput = null;
    let isValid = false;
    
    // Validation loop - keep asking until valid input or user cancels
    while (!isValid) {
        weightsInput = prompt(
            `Enter weights for ${exercise}\n` +
            `(comma-separated numbers, e.g., 135,150,165,180):`, 
            existingData.weights || ''
        );
        
        if (weightsInput === null) return; // User cancelled
        
        repsInput = prompt(
            `Enter reps for ${exercise}\n` +
            `(comma-separated numbers, e.g., 12,10,8,6):`, 
            existingData.reps || ''
        );
        
        if (repsInput === null) return; // User cancelled
        
        // Validate input
        const validation = validateWorkoutInput(weightsInput, repsInput);
        
        if (!validation.valid) {
            // Show errors and ask if they want to try again
            const tryAgain = confirm(
                formatValidationErrors(validation.errors) + 
                "\n\nWould you like to try again?"
            );
            if (!tryAgain) return; // User gave up
        } else {
            // Valid! Use cleaned data
            isValid = true;
            weightsInput = validation.cleanedWeights;
            repsInput = validation.cleanedReps;
        }
    }
    
    // Save locally
    const workoutData = JSON.parse(localStorage.getItem('workoutData') || '{}');
    workoutData[key] = {
        weights: weightsInput,
        reps: repsInput
    };
    localStorage.setItem('workoutData', JSON.stringify(workoutData));
    
    // Save to cloud
    const saveResult = await saveWorkout({
        exercise: exercise,
        date: date,
        weights: weightsInput,
        reps: repsInput
    });
    
    // Show success or error message
    if (saveResult && saveResult.error) {
        alert(`⚠️ Saved locally but cloud sync failed:\n${saveResult.error.message}\n\nWill sync when connection is restored.`);
    }
    
    renderApp();
}

// Helper functions
function getDateForWeekAndDay(week, day) {
    const date = new Date(programStart);
    date.setDate(date.getDate() + (week - 1) * 7 + day);
    return date;
}

function formatDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getWorkoutData(key) {
    const data = JSON.parse(localStorage.getItem('workoutData') || '{}');
    return data[key];
}

function getExerciseHistory(exercise) {
    const allData = JSON.parse(localStorage.getItem('workoutData') || '{}');
    const history = [];
    
    for (const [key, value] of Object.entries(allData)) {
        if (key.startsWith(exercise + '_')) {
            const date = key.split('_')[1];
            history.push({ date, ...value });
        }
    }
    
    return history.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function getPeakPerformance(history) {
    if (history.length === 0) return { weights: '-', reps: '-', date: '-' };
    
    let peak = history[0];
    let peakTotal = calculateTotal(peak.weights, peak.reps);
    
    history.forEach(entry => {
        const total = calculateTotal(entry.weights, entry.reps);
        if (total > peakTotal) {
            peak = entry;
            peakTotal = total;
        }
    });
    
    return peak;
}

function calculateTotal(weights, reps) {
    if (!weights || !reps) return 0;
    
    const weightArr = weights.split(',').map(w => parseFloat(w) || 0);
    const repsArr = reps.split(',').map(r => parseFloat(r) || 0);
    
    let total = 0;
    for (let i = 0; i < Math.min(weightArr.length, repsArr.length); i++) {
        total += weightArr[i] * repsArr[i];
    }
    
    return total;
}
