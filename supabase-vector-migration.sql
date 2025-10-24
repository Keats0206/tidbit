-- Migration: Add vector search support to memories table
-- Run this in your Supabase SQL Editor

-- Enable pgvector extension
create extension if not exists vector;

-- Add embedding column to memories table
alter table public.memories add column if not exists embedding vector(1536);

-- Create function to match memories by semantic similarity
create or replace function match_memories(
  query_embedding vector(1536),
  match_threshold float default 0.7,
  match_count int default 10
)
returns table (
  id uuid,
  content text,
  tags text[],
  user_id uuid,
  similarity float
)
language sql stable
as $$
  select
    id,
    content,
    tags,
    user_id,
    1 - (embedding <=> query_embedding) as similarity
  from public.memories
  where embedding is not null
    and 1 - (embedding <=> query_embedding) > match_threshold
  order by embedding <=> query_embedding
  limit match_count;
$$;

-- Create index for faster vector similarity search
-- Note: This will be created in the background for large tables
create index if not exists memories_embedding_idx 
  on public.memories 
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Create index for faster general queries
create index if not exists memories_content_idx 
  on public.memories 
  using gin(to_tsvector('english', content));

