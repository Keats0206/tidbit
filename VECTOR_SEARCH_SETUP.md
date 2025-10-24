# Vector Search Setup Guide

This guide will help you upgrade Tidbit to use semantic vector search for memories.

## Overview

The upgrade changes Tidbit from keyword-based search to semantic vector search:
- **Before**: Simple text matching (`ILIKE`)
- **After**: AI-powered semantic similarity using OpenAI embeddings
- **Access**: Fully open - searches all community memories, not just followed users

## Prerequisites

- Supabase project with the schema already set up
- OpenAI API key (for generating embeddings)
- Admin access to your Supabase SQL editor

## Step 1: Database Migration

Run the SQL migration in your Supabase SQL Editor:

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Open and run: `supabase-vector-migration.sql`

This will:
- Enable the `pgvector` extension
- Add an `embedding` column to the memories table
- Create the `match_memories` function for similarity search
- Add indexes for performance

## Step 2: Environment Variables

Make sure you have these in your `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
OPENAI_API_KEY=your_openai_api_key

# Optional: for running backfill script
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Step 3: Install Dependencies (for backfill script)

```bash
npm install -D tsx
```

## Step 4: Backfill Existing Memories

If you have existing memories without embeddings, run the backfill script:

```bash
npx tsx scripts/backfill-embeddings.ts
```

This will:
- Find all memories without embeddings
- Generate embeddings using OpenAI
- Update each memory with its embedding
- Show progress and statistics

**Note**: This costs ~$0.0001 per memory (OpenAI pricing). For 1000 memories, that's about $0.10.

## Step 5: Test It Out

1. Start your dev server: `npm run dev`
2. Create a new memory (it will automatically get an embedding)
3. Try searching with semantic queries:
   - "best pizza" → finds "amazing margherita", "top italian restaurants"
   - "design tips" → finds "UI best practices", "color theory advice"
   - "san francisco" → finds "SF", "bay area", "golden gate"

## What Changed

### Files Modified:
- `app/api/query/route.ts` - Now uses vector search
- `tools/search-memories.ts` - Now uses vector search
- `app/api/memories/route.ts` - **NEW** - Creates memories with embeddings

### Search Behavior:
- **Before**: Only searched people you follow
- **After**: Searches all community memories (fully open)
- **Similarity Threshold**: 70% (adjustable in code)
- **Max Results**: 10 (adjustable in code)

### Creating Memories:
Use the new API endpoint to create memories with embeddings:

```typescript
POST /api/memories
{
  "userId": "user-uuid",
  "content": "Your memory text here",
  "tags": ["optional", "tags"]
}
```

## Tuning

You can adjust these parameters in the code:

- **Similarity Threshold** (`match_threshold`): Lower = more results, higher = stricter matching
  - Default: 0.7 (70% similarity)
  - Range: 0.0 to 1.0

- **Result Count** (`match_count`): How many memories to return
  - Default: 10
  - Adjust based on your UI needs

## Costs

OpenAI embeddings pricing (as of 2024):
- Model: `text-embedding-3-small`
- Cost: ~$0.0001 per memory
- 1536 dimensions (good balance of quality/size)

For a typical app:
- 10,000 memories = ~$1
- 100,000 memories = ~$10

## Troubleshooting

### "function match_memories does not exist"
→ Run the SQL migration file in Supabase

### "extension vector does not exist"
→ Make sure `pgvector` is enabled in your Supabase project

### "No results found"
→ Check that memories have embeddings (not null)
→ Try lowering the `match_threshold` to 0.5 or 0.6

### Backfill script fails
→ Make sure `OPENAI_API_KEY` is set
→ Check rate limits on your OpenAI account

## Next Steps

Consider adding:
- UI for users to create memories
- Filters (by date, tags, creator)
- Trending memories
- Quality scoring
- Follow graph filter toggle (search only followed vs all)

## Support

If you run into issues, check:
- Supabase logs for database errors
- Browser console for API errors
- OpenAI dashboard for API usage/limits

