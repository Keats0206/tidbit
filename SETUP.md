# Tidbit Database Setup

## Setting Up Supabase

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for your database to be provisioned

### 2. Run the Schema SQL
1. Go to the SQL Editor in your Supabase dashboard
2. Copy the contents of `supabase-schema.sql`
3. Paste and run it in the SQL Editor
4. This will create all the necessary tables, policies, and functions

### 3. Set Up Environment Variables
1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in your Supabase credentials in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`: Found in Project Settings > API
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Found in Project Settings > API

### 4. Add Mock Data

#### Option A: Quick Test (No Real Auth)
1. Open `supabase-seed-with-auth.sql` in SQL Editor
2. Uncomment the "QUICK START" section at the top to disable RLS temporarily
3. Run the entire file - it will create mock profiles with fake user IDs
4. You can now see data in the UI without authentication

#### Option B: With Real Authentication
1. Go to Authentication > Users in Supabase dashboard
2. Click "Add User" and create 4 test users:
   - sarah@example.com
   - alex@example.com
   - jamie@example.com
   - taylor@example.com
3. Run this SQL to get their user IDs:
   ```sql
   SELECT id, email FROM auth.users ORDER BY created_at DESC;
   ```
4. Open `supabase-seed-with-auth.sql`
5. Replace the placeholder UUIDs with the actual user IDs from step 3
6. Run the SQL file

## Authentication Setup

To use the app, you'll need to set up Supabase Authentication:

1. In your Supabase dashboard, go to Authentication > Providers
2. Enable Email authentication (or any provider you prefer)
3. Create some test users in Authentication > Users

## Running the App

```bash
npm install
npm run dev
```

## Database Schema Overview

### Tables
- **profiles**: User profiles (extends auth.users)
- **memories**: One-line memories with AI-generated tags
- **messages**: Chat messages between user and AI
- **follows**: Creator following relationships

### Security
- Row Level Security (RLS) is enabled on all tables
- Users can only modify their own data
- All profiles and memories are publicly viewable

