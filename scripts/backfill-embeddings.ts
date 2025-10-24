/**
 * Backfill Embeddings Script
 * 
 * This script generates embeddings for existing memories that don't have them yet.
 * Run this after you've executed the vector migration SQL and want to add embeddings
 * to existing data.
 * 
 * Usage:
 * 1. Make sure you have NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and OPENAI_API_KEY in .env.local
 * 2. Run: npx tsx scripts/backfill-embeddings.ts
 */

import { createClient } from '@supabase/supabase-js';
import { OpenAI } from 'openai';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env.local or .env
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });

// Validate required environment variables
if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL is not set in .env or .env.local');
  process.exit(1);
}

if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY is not set in .env or .env.local');
  process.exit(1);
}

if (!process.env.OPENAI_API_KEY) {
  console.error('❌ OPENAI_API_KEY is not set in .env or .env.local');
  process.exit(1);
}

// Use service role key for admin access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function backfillEmbeddings() {
  try {
    console.log('🚀 Starting embedding backfill...\n');

    // Get all memories without embeddings
    const { data: memories, error } = await supabase
      .from('memories')
      .select('id, content')
      .is('embedding', null);

    if (error) {
      console.error('❌ Error fetching memories:', error);
      return;
    }

    if (!memories || memories.length === 0) {
      console.log('✅ No memories need embeddings. All done!');
      return;
    }

    console.log(`📝 Found ${memories.length} memories without embeddings\n`);

    let successful = 0;
    let failed = 0;

    // Process in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < memories.length; i += batchSize) {
      const batch = memories.slice(i, i + batchSize);
      
      console.log(`Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(memories.length / batchSize)}...`);

      for (const memory of batch) {
        try {
          // Generate embedding
          const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: memory.content,
          });

          const embedding = response.data[0].embedding;

          // Update memory with embedding
          const { error: updateError } = await supabase
            .from('memories')
            .update({ embedding })
            .eq('id', memory.id);

          if (updateError) {
            console.error(`  ❌ Failed to update memory ${memory.id}:`, updateError.message);
            failed++;
          } else {
            console.log(`  ✅ Updated memory ${memory.id}`);
            successful++;
          }
        } catch (error: any) {
          console.error(`  ❌ Error processing memory ${memory.id}:`, error.message);
          failed++;
        }

        // Small delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log('');
    }

    console.log('🎉 Backfill complete!');
    console.log(`✅ Successful: ${successful}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📊 Total: ${memories.length}`);

  } catch (error: any) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

// Run the script
backfillEmbeddings();

