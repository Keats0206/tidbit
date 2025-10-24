-- Seed data for Tidbit
-- 
-- STEP 1: First, create test users in Supabase Dashboard
-- Go to Authentication > Users > Add User (top right)
-- Create 4 users with these emails:
--   - sarah@example.com
--   - alex@example.com  
--   - jamie@example.com
--   - taylor@example.com
--
-- STEP 2: Get the generated user IDs
-- Run this query to see the user IDs:
-- SELECT id, email FROM auth.users ORDER BY created_at DESC;
--
-- STEP 3: Replace the UUIDs below with the actual user IDs from Step 2
-- Then run this entire SQL file
--
-- Alternative: If you just want to see the UI working, you can temporarily
-- disable RLS and use fake UUIDs (see QUICK_START below)

-- === QUICK START (FOR TESTING ONLY) ===
-- Uncomment these lines to bypass RLS temporarily:
-- ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.memories DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.follows DISABLE ROW LEVEL SECURITY;
-- Note: Re-enable RLS when you're ready to use real auth:
-- ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
-- =================================

-- Now create the profiles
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

