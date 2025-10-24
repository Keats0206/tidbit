-- Quick seed for testing without authentication
-- This temporarily disables Row Level Security and removes foreign key constraint

-- Drop the foreign key constraint that requires auth.users
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Disable RLS temporarily
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;

-- Insert mock profiles (these won't have real auth users behind them)
INSERT INTO public.profiles (id, name, initials, bio) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Sarah Chen', 'SC', 'Designer & creative coder'),
  ('00000000-0000-0000-0000-000000000002', 'Alex Morgan', 'AM', 'Full-stack developer'),
  ('00000000-0000-0000-0000-000000000003', 'Jamie Lee', 'JL', 'Content creator & writer'),
  ('00000000-0000-0000-0000-000000000004', 'Taylor Brooks', 'TB', 'AI researcher & educator')
ON CONFLICT (id) DO NOTHING;

-- Insert mock memories for Sarah Chen
INSERT INTO public.memories (user_id, content, tags) VALUES
  ('00000000-0000-0000-0000-000000000001', 'I design minimalist user interfaces', ARRAY['#design', '#ui', '#minimalism']),
  ('00000000-0000-0000-0000-000000000001', 'Coffee enthusiast, pour-over is my favorite method', ARRAY['#coffee', '#hobby'])
ON CONFLICT DO NOTHING;

-- Insert mock memories for Alex Morgan
INSERT INTO public.memories (user_id, content, tags) VALUES
  ('00000000-0000-0000-0000-000000000002', 'Building AI-powered tools for productivity', ARRAY['#ai', '#productivity', '#dev']),
  ('00000000-0000-0000-0000-000000000002', 'Runner training for first marathon', ARRAY['#fitness', '#running'])
ON CONFLICT DO NOTHING;

-- Insert mock memories for Jamie Lee
INSERT INTO public.memories (user_id, content, tags) VALUES
  ('00000000-0000-0000-0000-000000000003', 'Write about tech trends and startup culture', ARRAY['#writing', '#tech', '#startups']),
  ('00000000-0000-0000-0000-000000000003', 'Based in San Francisco, love exploring the city', ARRAY['#location', '#travel'])
ON CONFLICT DO NOTHING;

-- Insert mock memories for Taylor Brooks
INSERT INTO public.memories (user_id, content, tags) VALUES
  ('00000000-0000-0000-0000-000000000004', 'Research focused on LLM interpretability', ARRAY['#ai', '#research', '#llm']),
  ('00000000-0000-0000-0000-000000000004', 'Teaching online courses about machine learning', ARRAY['#education', '#teaching'])
ON CONFLICT DO NOTHING;

-- Insert some follow relationships
INSERT INTO public.follows (follower_id, following_id) VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002')
ON CONFLICT DO NOTHING;

