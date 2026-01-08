const fs = require('fs');

// Read the JSON data
const data = JSON.parse(fs.readFileSync('excel-data.json', 'utf8'));

// Map day names to JavaScript day numbers (0=Sunday, 1=Monday, etc.)
const dayMap = {
    'MONDAY': 1,
    'TUESDAY': 2,
    'WEDNESDAY': 3,
    'THURSDAY': 4,
    'FRIDAY': 5,
    'SATURDAY': 6,
    'SUNDAY': 0
};

// Initialize workout schedule
const workoutSchedule = {
    0: { name: 'OFF', exercises: [] },
    1: { name: 'Chest/Triceps', exercises: [] },
    2: { name: 'Back/Biceps', exercises: [] },
    3: { name: 'OFF', exercises: [] },
    4: { name: 'Legs', exercises: [] },
    5: { name: 'Shoulders', exercises: [] },
    6: { name: 'Arms/Abs', exercises: [] }
};

// Helper function to clean exercise name
function cleanExerciseName(name) {
    if (!name || typeof name !== 'string') return null;
    name = name.trim();
    // Skip rows that are not exercise names
    if (name === 'Exercise' || name === 'Gym' || name === 'Post Cardio' ||
        name === 'Fasted Cardio' || name === 'Calories Burned' ||
        name.includes('min') || name === '') {
        return null;
    }
    return name;
}

// Parse each row
for (let i = 0; i < data.length; i++) {
    const row = data[i];

    // Check column 4 for day names (MONDAY, TUESDAY, etc.)
    if (row[4] && typeof row[4] === 'string') {
        const dayName = row[4].toUpperCase();

        if (dayMap.hasOwnProperty(dayName)) {
            const dayNum = dayMap[dayName];

            // Check if this is a workout day definition row
            if (row[5] && typeof row[5] === 'string') {
                const bodyParts = row[5];

                // Update the workout name
                if (bodyParts !== 'OFF DAY' && bodyParts !== 'OFF') {
                    // Keep our simplified names
                    // workoutSchedule[dayNum].name = bodyParts;
                }

                // Look for exercises in column 6
                if (row[6]) {
                    const exerciseName = cleanExerciseName(row[6]);
                    if (exerciseName) {
                        workoutSchedule[dayNum].exercises.push(exerciseName);
                    }
                }
            }
        }
    }

    // Also check if column 6 has exercise names for current context
    // This catches exercises that are part of the same day but in different rows
    if (row[6] && typeof row[6] === 'string') {
        const exerciseName = cleanExerciseName(row[6]);

        // Look backwards to find which day this belongs to
        if (exerciseName) {
            let foundDay = null;
            for (let j = i - 1; j >= 0 && j >= i - 20; j--) {
                if (data[j][4] && typeof data[j][4] === 'string') {
                    const dayName = data[j][4].toUpperCase();
                    if (dayMap.hasOwnProperty(dayName)) {
                        foundDay = dayMap[dayName];
                        break;
                    }
                }
            }

            if (foundDay !== null && !workoutSchedule[foundDay].exercises.includes(exerciseName)) {
                workoutSchedule[foundDay].exercises.push(exerciseName);
            }
        }
    }
}

// Print the extracted workout schedule
console.log('\n=== EXTRACTED WORKOUT SCHEDULE ===\n');
console.log(JSON.stringify(workoutSchedule, null, 2));

// Generate JavaScript code for app.js
console.log('\n=== CODE FOR app.js ===\n');
console.log('const workoutSchedule = ' + JSON.stringify(workoutSchedule, null, 2) + ';');

// Write to file
fs.writeFileSync('workout-schedule.json', JSON.stringify(workoutSchedule, null, 2));
console.log('\n✓ Workout schedule saved to workout-schedule.json');
