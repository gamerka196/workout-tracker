# Supabase Integration Setup

This workout tracker now includes Supabase authentication and cloud sync! Follow these steps to complete the setup.

## Prerequisites
- Supabase project created at: https://vgtlnpdhsjjjqhyfjeas.supabase.co
- Supabase credentials already configured in `supabase-client.js`

## Setup Steps

### 1. Create Database Table

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/vgtlnpdhsjjjqhyfjeas
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the contents of `supabase-schema.sql` and paste into the query editor
5. Click **Run** to execute the SQL

This will create:
- `workouts` table with proper structure
- Row Level Security (RLS) policies so users only see their own data
- Indexes for fast queries
- Auto-update triggers for timestamps

### 2. Configure Authentication

1. In Supabase dashboard, go to **Authentication** > **Providers**
2. Make sure **Email** provider is enabled (should be enabled by default)
3. Optional: Configure email templates for signup confirmations

### 3. Test the Application

1. Open `index.html` in a web browser
2. You'll see the login screen first
3. Click "Sign up" to create an account
4. After signup, check your email for verification
5. Login with your credentials

## Features

### Authentication
- Email/password signup and login
- Secure session management
- Logout functionality

### Cloud Sync
- **Offline-First**: All data saves to localStorage immediately
- **Auto-Sync**: Syncs to cloud when online
- **On Login**: Downloads all cloud data to local storage
- **On Logout**: Uploads all local data to cloud
- **Background Sync**: Automatically syncs when connection is restored

### Data Flow
1. When you log a workout:
   - Saves to localStorage instantly (works offline)
   - Attempts to sync to Supabase if online
   - If offline, queues for later sync

2. When you come back online:
   - Automatically syncs all pending local changes to cloud

3. When you login on a new device:
   - Downloads all your workout history from cloud
   - Stores locally for offline access

## Preserving Existing Data

All your existing workout data in localStorage is preserved! When you:
1. Create an account and login
2. It will automatically sync all your existing Week 1 data to the cloud
3. Your data becomes accessible from any device

## Troubleshooting

### "Login failed: Invalid login credentials"
- Make sure you verified your email after signup
- Check that email and password are correct

### Data not syncing
- Check browser console for error messages
- Verify you're logged in
- Check internet connection
- Verify database table was created correctly

### Can't see data after login
- First login downloads cloud data - if this is your first device, upload local data first
- Check browser console for sync status

## Technical Details

### Database Schema
```
workouts (
  id,
  user_id,      -- Links to authenticated user
  exercise,     -- Exercise name
  date,         -- Workout date (YYYY-MM-DD)
  weights[],    -- Array of weights for each set
  reps[],       -- Array of reps for each set
  timestamp     -- When workout was logged
)
```

### Security
- Row Level Security (RLS) ensures users only access their own data
- All queries filtered by user_id automatically
- Passwords hashed by Supabase Auth
- Anon key is safe to expose in client code

## Files Modified/Created
- `supabase-client.js` - Supabase configuration and API functions
- `supabase-schema.sql` - Database schema
- `app.js` - Updated with auth and sync logic
- `index.html` - Added login/signup screens
- `styles.css` - Added auth screen styling
