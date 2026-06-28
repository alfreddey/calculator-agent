import OpenAI from 'openai';
import { TOOL_NAME, ITEM_TYPE, TOOL_ERROR, TRACE_TYPE, DECISION_LABEL } from './constants';
import { type TraceItem } from './trace';

export type ToolHandler = (args: any) => string;

const TOOL_HANDLERS: Record<string, ToolHandler> = {
    [TOOL_NAME.add]: (args) => String(args.a + args.b),
    [TOOL_NAME.multiply]: (args) => String(args.a * args.b),
};

export type TurnOutcome =
    | { kind: 'done'; value: string }
    | { kind: 'message'; value: string }
    | { kind: 'tool_calls' };

export function handleResponseOutput(
    response: OpenAI.Responses.Response,
    input: OpenAI.Responses.ResponseInputItem[],
    items: TraceItem[],
    decisions: string[],
): TurnOutcome {
    let hasToolCall = false;

    for (const outputItem of response.output) {
        if (outputItem.type !== ITEM_TYPE.functionCall) continue;

        hasToolCall = true;

        if (outputItem.name === TOOL_NAME.done) {
            const doneArgs = JSON.parse(outputItem.arguments);
            items.push({ type: TRACE_TYPE.functionCall, name: TOOL_NAME.done, arguments: outputItem.arguments });
            decisions.push(`Done called, result = ${doneArgs.result}`);
            return { kind: 'done', value: doneArgs.result };
        }

        input.push(outputItem);

        let result: string;
        try {
            const parsedArgs = JSON.parse(outputItem.arguments);
            const handler = TOOL_HANDLERS[outputItem.name];
            result = handler ? handler(parsedArgs) : TOOL_ERROR.unknownTool;
        } catch {
            result = TOOL_ERROR.error;
        }

        items.push({ type: TRACE_TYPE.functionCall, name: outputItem.name, arguments: outputItem.arguments, result });
        decisions.push(`${outputItem.name} = ${result}`);

        input.push({
            type: ITEM_TYPE.functionCallOutput,
            call_id: outputItem.call_id,
            output: result,
        });
    }

    if (!hasToolCall) {
        for (const outputItem of response.output) {
            if (outputItem.type === ITEM_TYPE.message) {
                items.push({ type: TRACE_TYPE.message, result: response.output_text });
                input.push(outputItem);
            }
        }
        decisions.push(DECISION_LABEL.noToolCalls);
        return { kind: 'message', value: response.output_text };
    }

    return { kind: 'tool_calls' };
}
