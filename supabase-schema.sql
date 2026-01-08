-- Create workouts table for storing all workout data
CREATE TABLE IF NOT EXISTS workouts (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    exercise TEXT NOT NULL,
    date DATE NOT NULL,
    weights NUMERIC[] NOT NULL,
    reps NUMERIC[] NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Ensure one workout entry per user per exercise per date
    UNIQUE(user_id, date, exercise)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON workouts(user_id, date);
CREATE INDEX IF NOT EXISTS idx_workouts_user_exercise ON workouts(user_id, exercise);

-- Enable Row Level Security
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own workouts
CREATE POLICY "Users can view own workouts"
    ON workouts
    FOR SELECT
    USING (auth.uid() = user_id);

-- Create policy: Users can insert their own workouts
CREATE POLICY "Users can insert own workouts"
    ON workouts
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can update their own workouts
CREATE POLICY "Users can update own workouts"
    ON workouts
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can delete their own workouts
CREATE POLICY "Users can delete own workouts"
    ON workouts
    FOR DELETE
    USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_workouts_updated_at
    BEFORE UPDATE ON workouts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
