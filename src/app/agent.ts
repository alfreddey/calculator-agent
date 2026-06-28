import OpenAI from 'openai';
import { model, MAX_TURN, client } from './config';
import { tools } from './tools';
import { SYSTEM_PROMPT } from './prompt';
import { ITEM_TYPE, STATUS, INCOMPLETE_REASON } from './constants';
import { type TraceItem, record, print, clear } from './trace';
import { type TurnOutcome, handleResponseOutput } from './handlers';

function createInitialInput(userMessage: string): OpenAI.Responses.ResponseInputItem[] {
    return [{ role: 'user', content: userMessage, type: ITEM_TYPE.message }];
}

async function runAgent(userMessage: string, withTrace = false) {
    const input = createInitialInput(userMessage);

    if (withTrace) clear();

    for (let turn = 0; turn < MAX_TURN; turn++) {
        const turnStart = Date.now();

        const response = await client.responses.create({
            model,
            instructions: SYSTEM_PROMPT,
            tools,
            input,
        });

        const items: TraceItem[] = [];
        const decisions: string[] = [];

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

        const outcome: TurnOutcome = handleResponseOutput(response, input, items, decisions);

        if (outcome.kind === 'done') {
            recordTurn(STATUS.completed);
            if (withTrace) print();
            return outcome.value;
        }

        recordTurn(STATUS.completed);

        if (outcome.kind === 'message') {
            if (withTrace) print();
            return outcome.value;
        }
    }
}

(async () => {
    const result = await runAgent('solve 2 + 2 * 4 - 10 + 4 * 23', true);
    if (result !== undefined) console.log(result);
})();
