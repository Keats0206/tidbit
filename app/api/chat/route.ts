import { OpenAI } from 'openai';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getToolDefinitions, executeTool } from '@/tools';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { messages, userId } = await req.json();
    console.log('🚀 Chat API called with userId:', userId);

    // MOCK MODE: Return fake data for UI development
    const MOCK_MODE = true;
    if (MOCK_MODE) {
      return NextResponse.json({
        message: "Here are some great coffee shops in San Francisco based on community recommendations!",
        citedCreators: [
          { id: '1', name: 'Sarah Chen', initials: 'SC', bio: 'Coffee enthusiast & SF local' },
          { id: '2', name: 'Alex Rodriguez', initials: 'AR', bio: 'Food blogger' },
          { id: '3', name: 'Jamie Lee', initials: 'JL', bio: 'Designer & caffeine addict' },
        ],
        tidbits: [
          {
            content: 'Blue Bottle Coffee in Hayes Valley is absolutely incredible. Their New Orleans-style iced coffee is a must-try, and the minimalist aesthetic makes it perfect for laptop work.',
            tags: ['coffee', 'sf', 'hayes-valley', 'work-friendly'],
            similarity: 0.92,
            creator: 'Sarah Chen',
            isYou: false
          },
          {
            content: 'Philz Coffee has the best customized blends. Try the "Tesora" - it\'s sweet, creamy, and perfectly balanced. The baristas remember your order!',
            tags: ['coffee', 'philz', 'mission'],
            similarity: 0.89,
            creator: 'Alex Rodriguez',
            isYou: false
          },
          {
            content: 'Sightglass Coffee in SOMA has amazing pour-overs and the space is huge with lots of natural light. Great for meetings or just hanging out.',
            tags: ['coffee', 'soma', 'pour-over', 'spacious'],
            similarity: 0.85,
            creator: 'Jamie Lee',
            isYou: false
          },
          {
            content: 'Don\'t sleep on Ritual Coffee Roasters in the Mission. Their espresso is top-tier and they roast their own beans. The cortado is perfect.',
            tags: ['coffee', 'mission', 'espresso', 'local-roaster'],
            similarity: 0.83,
            creator: 'Sarah Chen',
            isYou: false
          },
          {
            content: 'Four Barrel Coffee is my go-to. Less crowded than others, great vibe, and their single-origin options change seasonally. The outdoor seating is a plus!',
            tags: ['coffee', 'mission', 'outdoor-seating', 'seasonal'],
            similarity: 0.78,
            creator: 'Alex Rodriguez',
            isYou: false
          }
        ]
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Get available tools from registry
    const toolDefinitions = getToolDefinitions();

    // System message
    const systemMessage = {
      role: 'system' as const,
      content: `You are Tidbit, an AI assistant that helps users discover community-curated knowledge through semantic search.

        When users ask questions, use the search_memories function to find relevant information from the community knowledge base.

        Important:
        - Always search memories when users ask questions (use the tool proactively)
        - The search uses semantic similarity, so it finds conceptually related content, not just keyword matches
        - Base your answers ONLY on the search results - don't make things up or use outside knowledge
        - If search returns no results, say "I couldn't find any community knowledge about that"
        - Always cite sources by mentioning who contributed the information (e.g., "According to Sarah Chen..." or "Alex mentioned...")
        - Be conversational, helpful, and synthesize multiple memories into coherent answers
        - Think of yourself as crowdsourced wisdom - like Waze for information`,
    };

    let conversationMessages = [systemMessage, ...messages];
    let citedCreatorIds: string[] = [];
    let allMemories: any[] = [];

    // Main loop for function calling
    let continueLoop = true;
    let maxIterations = 5;
    let iteration = 0;

    while (continueLoop && iteration < maxIterations) {
      iteration++;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: conversationMessages,
        tools: toolDefinitions, // Always available - fully open access
        tool_choice: 'auto',
        temperature: 0.7,
        max_tokens: 1000,
      });

      const responseMessage = response.choices[0].message;
      conversationMessages.push(responseMessage);

      // Check if the model wants to call a function
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        // Handle each function call
        for (const toolCall of responseMessage.tool_calls) {
          // @ts-ignore - OpenAI SDK type definitions
          if (toolCall.type === 'function' && toolCall.function) {
            // @ts-ignore
            const functionName = toolCall.function.name;
            // @ts-ignore
            const args = JSON.parse(toolCall.function.arguments);

            // Execute the tool (use dummy userId if not logged in for fully open access)
            const result = await executeTool(functionName, userId || 'anonymous', args);

            console.log('🔧 Tool execution result:', {
              functionName,
              success: result.success,
              dataType: Array.isArray(result.data) ? 'array' : typeof result.data,
              dataLength: Array.isArray(result.data) ? result.data.length : 'n/a',
              sampleData: Array.isArray(result.data) ? result.data[0] : result.data
            });

            // Track cited creators
            if (result.citedCreatorIds) {
              citedCreatorIds.push(...result.citedCreatorIds);
            }

            // Track memories (tidbits) returned from search
            if (result.success && result.data && Array.isArray(result.data)) {
              console.log('✅ Adding tidbits to allMemories:', result.data.length);
              allMemories.push(...result.data);
            } else {
              console.log('❌ Not adding to allMemories:', { success: result.success, isArray: Array.isArray(result.data) });
            }

            // Add function result to conversation
            conversationMessages.push({
              role: 'tool' as const,
              tool_call_id: toolCall.id,
              content: JSON.stringify(result.success ? result.data : { error: result.error }),
            });
          }
        }
      } else {
        // No more function calls, we have our final answer
        continueLoop = false;
      }
    }

    const finalMessage = conversationMessages[conversationMessages.length - 1];
    const assistantMessage = finalMessage.role === 'assistant' ? finalMessage.content : 'Sorry, I had trouble generating a response.';

    // Get cited creator profiles
    const citedCreators: any[] = [];
    if (citedCreatorIds.length > 0) {
      const uniqueCreatorIds = [...new Set(citedCreatorIds)];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, name, initials, bio')
        .in('id', uniqueCreatorIds);
      
      if (profiles) {
        citedCreators.push(...profiles);
      }
    }

    console.log('📤 Sending response:', {
      messageLength: assistantMessage?.length,
      tidbitCount: allMemories.length,
      tidbitsPreview: allMemories.slice(0, 2)
    });

    return NextResponse.json({ 
      message: assistantMessage,
      citedCreators: citedCreators,
      tidbits: allMemories
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate response' },
      { status: 500 }
    );
  }
}

