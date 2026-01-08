// Supabase Client Configuration (CDN version - no imports needed)
const { createClient } = supabase;

const supabaseUrl = 'https://vgtlnpdhsjjjqhyfjeas.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZndGxucGRoc2pqanFoeWZqZWFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc0ODQxNzMsImV4cCI6MjA4MzA2MDE3M30.TWTMYsqm7VfdVDVktuKf_65NoV5xci2We0MVausMfR4';

const supabaseClient = createClient(supabaseUrl, supabaseKey);

// Authentication functions
async function signUp(email, password) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
  });
  return { data, error };
}

async function signIn(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();
  return { error };
}

async function getCurrentUser() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  return user;
}

// Database functions
async function saveWorkout(workoutData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Not authenticated' };

  const { data, error } = await supabaseClient
    .from('workouts')
    .upsert({
      user_id: user.id,
      exercise: workoutData.exercise,
      date: workoutData.date,
      weights: workoutData.weights,
      reps: workoutData.reps,
    }, {
      onConflict: 'user_id,date,exercise'
    });

  return { data, error };
}

async function loadWorkouts() {
  const user = await getCurrentUser();
  if (!user) return { data: [], error: null };

  const { data, error } = await supabaseClient
    .from('workouts')
    .select('*')
    .eq('user_id', user.id);

  return { data, error };
}

async function syncLocalDataToCloud() {
  const localData = localStorage.getItem('workoutData');
  if (!localData) return;

  const workouts = JSON.parse(localData);
  const user = await getCurrentUser();
  if (!user) return;

  for (const [key, value] of Object.entries(workouts)) {
    const [exercise, date] = key.split('_');
    await saveWorkout({
      exercise,
      date,
      weights: value.weights,
      reps: value.reps
    });
  }
}
