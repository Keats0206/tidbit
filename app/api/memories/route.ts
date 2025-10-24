import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { OpenAI } from 'openai';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { userId, content, tags } = await req.json();

    if (!userId || !content) {
      return NextResponse.json(
        { error: 'userId and content are required' },
        { status: 400 }
      );
    }

    // Generate embedding for the memory content
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: content,
    });

    const embedding = embeddingResponse.data[0].embedding;

    // Insert memory with embedding
    const { data, error } = await supabase
      .from('memories')
      .insert({
        user_id: userId,
        content,
        tags: tags || [],
        embedding,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating memory:', error);
      return NextResponse.json(
        { error: error.message || 'Failed to create memory' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, memory: data });
  } catch (error: any) {
    console.error('Memory API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create memory' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    // Get user's memories
    const { data: memories, error } = await supabase
      .from('memories')
      .select('id, content, tags, created_at, updated_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching memories:', error);
      return NextResponse.json(
        { error: error.message || 'Failed to fetch memories' },
        { status: 500 }
      );
    }

    return NextResponse.json({ memories });
  } catch (error: any) {
    console.error('Memory API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch memories' },
      { status: 500 }
    );
  }
}

