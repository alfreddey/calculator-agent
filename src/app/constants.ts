export const TOOL_NAME = {
    add: 'add',
    multiply: 'multiply',
    done: 'done',
} as const;

export const ITEM_TYPE = {
    functionCall: 'function_call',
    functionCallOutput: 'function_call_output',
    message: 'message',
} as const;

export const STATUS = {
    incomplete: 'incomplete',
    failed: 'failed',
    completed: 'completed',
} as const;

export const INCOMPLETE_REASON = {
    maxOutputTokens: 'max_output_tokens',
    contentFilter: 'content_filter',
} as const;

export const TOOL_ERROR = {
    unknownTool: 'unknown tool',
    error: 'error',
    invalidArg: (name: string) => `invalid argument: ${name} is not a number`,
    invalidDoneResult: 'done called without a valid result',
} as const;

export const TRACE_TYPE = {
    functionCall: 'function_call',
    message: 'message',
} as const;

export const DECISION_LABEL = {
    noToolCalls: 'No tool calls — final answer received',
} as const;
