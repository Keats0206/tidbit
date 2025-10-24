-- Mock data for Tidbit application
-- 
-- OPTION 1: If you have Supabase auth users already
-- Replace the UUIDs below with actual user IDs from auth.users in your Supabase instance
-- Run this: SELECT id, email FROM auth.users;
--
-- OPTION 2: For testing without auth (TEMPORARY ONLY - BYPASS RLS)
-- You can temporarily disable RLS for testing:
-- ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
-- Then re-enable it later: ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Insert mock profiles
-- Replace these UUIDs with actual auth.users IDs from your Supabase instance
insert into public.profiles (id, name, initials, bio) values
  ('00000000-0000-0000-0000-000000000001', 'Sarah Chen', 'SC', 'Designer & creative coder'),
  ('00000000-0000-0000-0000-000000000002', 'Alex Morgan', 'AM', 'Full-stack developer'),
  ('00000000-0000-0000-0000-000000000003', 'Jamie Lee', 'JL', 'Content creator & writer'),
  ('00000000-0000-0000-0000-000000000004', 'Taylor Brooks', 'TB', 'AI researcher & educator')
on conflict (id) do nothing;

-- Insert mock memories for Sarah Chen
insert into public.memories (user_id, content, tags) values
  ('00000000-0000-0000-0000-000000000001', 'I design minimalist user interfaces', array['#design', '#ui', '#minimalism']),
  ('00000000-0000-0000-0000-000000000001', 'Coffee enthusiast, pour-over is my favorite method', array['#coffee', '#hobby'])
on conflict do nothing;

-- Insert mock memories for Alex Morgan
insert into public.memories (user_id, content, tags) values
  ('00000000-0000-0000-0000-000000000002', 'Building AI-powered tools for productivity', array['#ai', '#productivity', '#dev']),
  ('00000000-0000-0000-0000-000000000002', 'Runner training for first marathon', array['#fitness', '#running'])
on conflict do nothing;

-- Insert mock memories for Jamie Lee
insert into public.memories (user_id, content, tags) values
  ('00000000-0000-0000-0000-000000000003', 'Write about tech trends and startup culture', array['#writing', '#tech', '#startups']),
  ('00000000-0000-0000-0000-000000000003', 'Based in San Francisco, love exploring the city', array['#location', '#travel'])
on conflict do nothing;

-- Insert mock memories for Taylor Brooks
insert into public.memories (user_id, content, tags) values
  ('00000000-0000-0000-0000-000000000004', 'Research focused on LLM interpretability', array['#ai', '#research', '#llm']),
  ('00000000-0000-0000-0000-000000000004', 'Teaching online courses about machine learning', array['#education', '#teaching'])
on conflict do nothing;

-- Insert some follow relationships
-- Example: If current user is 00000000-0000-0000-0000-000000000001, they follow Jamie and Sarah
insert into public.follows (follower_id, following_id) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002')
on conflict do nothing;

