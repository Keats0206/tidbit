import { createClient } from '@supabase/supabase-js';
import { OpenAI } from 'openai';
import { ToolDefinition, ToolExecutor } from './types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Tool definition for OpenAI
export const searchMemoriesTool: ToolDefinition = {
  type: 'function',
  function: {
    name: 'search_memories',
    description: 'Search through all memories from the community using semantic similarity. Use this to find specific information about preferences, recommendations, experiences, locations, etc.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search term to look for in memories (e.g., "coffee", "restaurants", "design tips", "San Francisco")',
        },
      },
      required: ['query'],
    },
  },
};

// Tool execution function
export const searchMemoriesExecutor: ToolExecutor = async (userId, args) => {
  try {
    const { query } = args;

    if (!query || typeof query !== 'string') {
      return {
        success: false,
        error: 'Query parameter is required and must be a string',
      };
    }

    // Generate embedding for the search query
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: query,
    });

    const queryEmbedding = embeddingResponse.data[0].embedding;

    console.log('🔍 Searching with query:', query);

    // Search all memories using vector similarity (fully open)
    // Lowered threshold to 0.5 for better recall
    const { data: memories, error } = await supabase.rpc('match_memories', {
      query_embedding: queryEmbedding,
      match_threshold: 0.5,
      match_count: 10,
    });

    console.log('📊 Search results:', {
      error: error?.message,
      resultCount: memories?.length || 0,
      sampleResult: memories?.[0]
    });

    if (error) {
      console.error('❌ Supabase RPC error:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    // Get profile information for the memories
    const userIds = [...new Set(memories?.map((m: any) => m.user_id) || [])];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, initials, bio')
      .in('id', userIds);

    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

    const results = (memories || []).map((m: any) => {
      const profile = profileMap.get(m.user_id);
      return {
        content: m.content,
        tags: m.tags,
        similarity: m.similarity,
        creator: profile?.name || 'Unknown',
        isYou: m.user_id === userId,
      };
    });

    // Track which creators were cited
    const userIdsSet = new Set<string>();
    memories?.forEach((m: any) => {
      if (m.user_id !== userId) {
        userIdsSet.add(m.user_id);
      }
    });
    const citedCreatorIds = Array.from(userIdsSet);

    return {
      success: true,
      data: results,
      citedCreatorIds,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Unknown error occurred',
    };
  }
};

