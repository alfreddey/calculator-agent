export const FN = {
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

export const RESULT = {
    unknownTool: 'unknown tool',
    error: 'error',
} as const;
