import OpenAI from 'openai';
import { TOOL_NAME, ITEM_TYPE, TOOL_ERROR, TRACE_TYPE, DECISION_LABEL } from './constants';
import { type TraceItem } from './trace';

export type ToolHandler = (args: any) => string;

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

const TOOL_HANDLERS: Record<string, ToolHandler> = {
    [TOOL_NAME.add]: (args) => {
        if (!isFiniteNumber(args.a)) return TOOL_ERROR.invalidArg('a');
        if (!isFiniteNumber(args.b)) return TOOL_ERROR.invalidArg('b');
        return String(args.a + args.b);
    },
    [TOOL_NAME.multiply]: (args) => {
        if (!isFiniteNumber(args.a)) return TOOL_ERROR.invalidArg('a');
        if (!isFiniteNumber(args.b)) return TOOL_ERROR.invalidArg('b');
        return String(args.a * args.b);
    },
};

export type TurnOutcome =
    | { kind: 'done'; value: string }
    | { kind: 'message'; value: string }
    | { kind: 'tool_calls' };

export function handleResponseOutput(
    response: OpenAI.Responses.Response,
    input: OpenAI.Responses.ResponseInputItem[],
    traceItems: TraceItem[],
    decisionLog: string[],
): TurnOutcome {
    let hasToolCall = false;

    for (const outputItem of response.output) {
        if (outputItem.type !== ITEM_TYPE.functionCall) continue;

        hasToolCall = true;

        if (outputItem.name === TOOL_NAME.done) {
            let doneArgs: Record<string, unknown>;
            try {
                doneArgs = JSON.parse(outputItem.arguments);
            } catch {
                doneArgs = {};
            }
            traceItems.push({ type: TRACE_TYPE.functionCall, name: TOOL_NAME.done, arguments: outputItem.arguments });
            if (!isFiniteNumber(doneArgs.result)) {
                decisionLog.push('Done called with invalid result');
                input.push({
                    type: ITEM_TYPE.functionCallOutput,
                    call_id: outputItem.call_id,
                    output: TOOL_ERROR.invalidDoneResult,
                });
                continue;
            }
            decisionLog.push(`Done called, result = ${doneArgs.result}`);
            return { kind: 'done', value: String(doneArgs.result) };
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

        traceItems.push({ type: TRACE_TYPE.functionCall, name: outputItem.name, arguments: outputItem.arguments, result });
        decisionLog.push(`${outputItem.name} = ${result}`);

        input.push({
            type: ITEM_TYPE.functionCallOutput,
            call_id: outputItem.call_id,
            output: result,
        });
    }

    if (!hasToolCall) {
        for (const outputItem of response.output) {
            if (outputItem.type === ITEM_TYPE.message) {
                traceItems.push({ type: TRACE_TYPE.message, result: response.output_text });
                input.push(outputItem);
            }
        }
        decisionLog.push(DECISION_LABEL.noToolCalls);
        return { kind: 'message', value: response.output_text };
    }

    return { kind: 'tool_calls' };
}
