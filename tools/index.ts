import { ToolDefinition, ToolExecutor, ToolResult } from './types';
import { searchMemoriesTool, searchMemoriesExecutor } from './search-memories';

// Registry of all available tools
export const tools: Record<string, {
  definition: ToolDefinition;
  executor: ToolExecutor;
}> = {
  search_memories: {
    definition: searchMemoriesTool,
    executor: searchMemoriesExecutor,
  },
  // Add more tools here as you build them:
  // get_user_profile: { ... },
  // list_followed_creators: { ... },
  // etc.
};

// Get all tool definitions for OpenAI
export function getToolDefinitions(): ToolDefinition[] {
  return Object.values(tools).map(t => t.definition);
}

// Execute a tool by name
export async function executeTool(
  toolName: string,
  userId: string,
  args: any
): Promise<ToolResult> {
  const tool = tools[toolName];
  
  if (!tool) {
    return {
      success: false,
      error: `Tool '${toolName}' not found`,
    };
  }

  return await tool.executor(userId, args);
}

// Export types for use in other files
export type { ToolDefinition, ToolExecutor, ToolResult } from './types';

