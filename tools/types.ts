export type ToolDefinition = {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, any>;
      required: string[];
    };
  };
};

export type ToolResult = {
  success: boolean;
  data?: any;
  error?: string;
  citedCreatorIds?: string[];
};

export type ToolExecutor = (
  userId: string,
  args: any
) => Promise<ToolResult>;

