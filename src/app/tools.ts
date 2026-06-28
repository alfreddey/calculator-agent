import OpenAI from 'openai';

export const tools: OpenAI.Responses.FunctionTool[] = [
    // {
    //     name: 'add',
    //     description: 'Add two numbers together',
    //     parameters: {
    //         type: 'object',
    //         properties: {
    //             a: { type: 'number', description: 'The first number' },
    //             b: { type: 'number', description: 'The second number' },
    //         },
    //         required: ['a', 'b'],
    //         additionalProperties: false,
    //     },
    //     strict: true,
    //     type: 'function',
    // },
    {
        name: 'multiply',
        description: 'Multiply two numbers together',
        parameters: {
            type: 'object',
            properties: {
                a: { type: 'number', description: 'The first number' },
                b: { type: 'number', description: 'The second number' },
            },
            required: ['a', 'b'],
            additionalProperties: false,
        },
        strict: true,
        type: 'function',
    },
    {
        name: 'done',
        description: 'Signal that the calculation is complete and return the final result to the user',
        parameters: {
            type: 'object',
            properties: {
                result: { type: 'number', description: 'The final calculated result' },
            },
            required: ['result'],
            additionalProperties: false,
        },
        strict: true,
        type: 'function',
    },
];
