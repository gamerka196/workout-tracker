# Gym Workout Tracker PWA

A mobile-friendly Progressive Web App for tracking your gym workouts with automatic weekly scheduling.

## Features

- **Automatic Weekly Schedule**: Shows workouts based on day of week
  - Monday: Chest/Triceps
  - Tuesday: Back/Biceps
  - Wednesday: Rest Day
  - Thursday: Legs
  - Friday: Shoulders
  - Saturday: Arms/Abs
  - Sunday: Rest Day

- **Previous Week Comparison**: View your previous week's weights and reps for each exercise
- **Quick Logging**: Log all 4 sets at once with comma-separated values
- **Local Storage**: All data saved locally in your browser
- **Mobile-Friendly**: Large touch targets and responsive design
- **PWA Support**: Install on your phone for app-like experience
- **Offline Ready**: Works without internet connection

## Setup Instructions

### 1. Generate Icons

1. Open `generate-icons.html` in your web browser
2. Click "Download 192x192" and save as `icon-192.png`
3. Click "Download 512x512" and save as `icon-512.png`
4. Place both PNG files in the same folder as index.html

### 2. Run Locally

#### Option A: Using Python
```bash
cd workout-tracker
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser

#### Option B: Using Node.js
```bash
cd workout-tracker
npx serve
```

#### Option C: Using VS Code
Install the "Live Server" extension and click "Go Live"

### 3. Install as PWA

**On Mobile (Chrome/Safari):**
1. Open the app in your mobile browser
2. Tap the menu button (⋮ or Share icon)
3. Select "Add to Home Screen" or "Install App"
4. The app will appear on your home screen like a native app

**On Desktop (Chrome/Edge):**
1. Open the app in your browser
2. Click the install icon in the address bar (⊕)
3. Click "Install"

## Usage

### Logging a Workout

1. Open the app on your workout day
2. Tap an exercise card
3. View your previous week's performance
4. Enter today's weights (e.g., `135,150,165,180`)
5. Enter today's reps (e.g., `15,12,10,8`)
6. Click "Save Workout"
7. The exercise will be marked as completed with a green checkmark

### Data Format

- **Weights**: Enter 4 comma-separated numbers (e.g., `135,150,165,180`)
- **Reps**: Enter 4 comma-separated numbers (e.g., `15,12,10,8`)

All data is stored locally in your browser's localStorage.

## Customization

To modify the workout schedule, edit the `workoutSchedule` object in `app.js`:

```javascript
const workoutSchedule = {
    1: {
        name: 'Your Custom Day',
        exercises: [
            'Exercise 1',
            'Exercise 2',
            // ... add your exercises
        ]
    },
    // ... other days
};
```

## Technical Details

- **Framework**: Vanilla JavaScript (no dependencies)
- **Storage**: localStorage API
- **PWA**: Service Worker for offline support
- **Styling**: Modern CSS with CSS Custom Properties
- **Mobile**: Touch-optimized with large tap targets (min 56px)

## Browser Support

- Chrome/Edge (recommended)
- Safari (iOS 13+)
- Firefox
- Any modern browser with PWA support

## Data Persistence

Your workout data is stored locally in your browser. To keep your data:
- Don't clear browser data/cache
- Export/backup not currently supported (future feature)

## License

Free to use and modify for personal use.
