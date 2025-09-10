-- Create user_history table for storing user formula and macro history
CREATE TABLE IF NOT EXISTS public.user_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    prompt TEXT NOT NULL,
    result_type VARCHAR(20) NOT NULL CHECK (result_type IN ('formula', 'macro', 'web_search')),
    result_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_history_user_id ON public.user_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_history_created_at ON public.user_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_history_result_type ON public.user_history(result_type);

-- Add foreign key constraint if users table exists
-- Uncomment the following line if you have a users table with id column
-- ALTER TABLE public.user_history 
-- ADD CONSTRAINT fk_user_history_user_id 
-- FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- Enable Row Level Security (RLS)
ALTER TABLE public.user_history ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Users can only see their own history
CREATE POLICY "Users can view their own history" ON public.user_history
    FOR SELECT USING (user_id = auth.uid()::uuid);

-- Users can insert their own history
CREATE POLICY "Users can insert their own history" ON public.user_history
    FOR INSERT WITH CHECK (user_id = auth.uid()::uuid);

-- Users can update their own history
CREATE POLICY "Users can update their own history" ON public.user_history
    FOR UPDATE USING (user_id = auth.uid()::uuid);

-- Users can delete their own history
CREATE POLICY "Users can delete their own history" ON public.user_history
    FOR DELETE USING (user_id = auth.uid()::uuid);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_user_history_updated_at 
    BEFORE UPDATE ON public.user_history 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions (adjust as needed for your setup)
GRANT ALL ON public.user_history TO authenticated;
GRANT ALL ON public.user_history TO service_role;

-- Optional: Create some sample data for testing (remove in production)
-- INSERT INTO public.user_history (user_id, prompt, result_type, result_data) 
-- VALUES (
--     '460b526a-e856-45a6-98d8-a209426b1d8d'::uuid,
--     'A sütunundaki sayıları topla',
--     'formula',
--     '{"type": "formula", "data": {"formula": {"code": "=SUM(A:A)", "description": "A sütunundaki tüm sayıları toplar"}}}'::jsonb
-- );
