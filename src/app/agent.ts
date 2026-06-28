import OpenAI from 'openai';
import { model, MAX_TURN, client } from './config';
import { tools } from './tools';
import { SYSTEM_PROMPT } from './prompt';
import { FN, ITEM_TYPE, STATUS, INCOMPLETE_REASON, RESULT } from './constants';
import { type TraceItem, record, print, clear } from './trace';

const input: OpenAI.Responses.ResponseInputItem[] = [
    {
        role: 'user',
        content: 'solve 2 + 2',
        type: ITEM_TYPE.message,
    },
];

async function run(userMessage: string, withTrace = false) {
    (input[0] as OpenAI.Responses.EasyInputMessage).content = userMessage;

    if (withTrace) clear();

    for (let turn = 0; turn < MAX_TURN; turn++) {
        const turnStart = Date.now();

        const response = await client.responses.create({
            model,
            instructions: SYSTEM_PROMPT,
            tools,
            input,
        });

        const decisions: string[] = [];
        const items: TraceItem[] = [];

        const recordTurn = (status: string | undefined, error?: object | null) => {
            record({
                turn,
                timestamp: new Date().toISOString(),
                responseId: response.id,
                status,
                error,
                promptTokens: response.usage?.input_tokens,
                outputTokens: response.usage?.output_tokens,
                items,
                decisions,
                durationMs: Date.now() - turnStart,
            });
        };

        if (response.status === STATUS.incomplete) {
            const reason = response.incomplete_details?.reason;
            if (reason === INCOMPLETE_REASON.maxOutputTokens) {
                decisions.push('Incomplete: max output tokens reached');
                break;
            }
            if (reason === INCOMPLETE_REASON.contentFilter) {
                decisions.push('Incomplete: content filter triggered');
                break;
            }
        }

        if (response.status === STATUS.failed) {
            decisions.push('Failed');
            recordTurn(STATUS.failed, response.error);
            break;
        }

        if (response.status !== STATUS.completed) {
            decisions.push(`Unexpected status: ${response.status}, retrying`);
            recordTurn(response.status);
            continue;
        }

        decisions.push('Completed');

        let hasFunctionCall = false;

        for (const item of response.output) {
            if (item.type !== ITEM_TYPE.functionCall) continue;

            hasFunctionCall = true;

            if (item.name === FN.done) {
                const args = JSON.parse(item.arguments);
                items.push({ type: 'function_call', name: FN.done, arguments: item.arguments });
                decisions.push(`Done called, result = ${args.result}`);

                recordTurn(STATUS.completed);

                if (withTrace) print();

                return args.result;
            }

            input.push(item);

            let result: string;
            try {
                const args = JSON.parse(item.arguments);
                if (item.name === FN.add) {
                    result = String(args.a + args.b);
                } else if (item.name === FN.multiply) {
                    result = String(args.a * args.b);
                } else {
                    result = RESULT.unknownTool;
                }
            } catch {
                result = RESULT.error;
            }

            items.push({ type: 'function_call', name: item.name, arguments: item.arguments, result });
            decisions.push(`${item.name} = ${result}`);

            input.push({
                type: ITEM_TYPE.functionCallOutput,
                call_id: item.call_id,
                output: result,
            });
        }

        if (!hasFunctionCall) {
            for (const item of response.output) {
                if (item.type === ITEM_TYPE.message) {
                    const text = response.output_text;
                    items.push({ type: 'message', result: text });
                    input.push(item);
                }
            }
            decisions.push('No tool calls — final answer received');
        }

        recordTurn(STATUS.completed);

        if (!hasFunctionCall) {
            if (withTrace) print();
            return response.output_text;
        }
    }
}

; (async () => {
    const result = await run('solve 2 + 2 * 4 - 10 + 4 * 23', true);
    if (result !== undefined) console.log(result);
})();