export interface TraceItem {
    type: string;
    name?: string;
    arguments?: string;
    result?: string;
    callId?: string;
}

export interface TraceEntry {
    turn: number;
    timestamp: string;
    responseId: string;
    status: string | undefined;
    incompleteReason?: string;
    error?: object | null;
    promptTokens?: number;
    outputTokens?: number;
    items: TraceItem[];
    decisions: string[];
    durationMs: number;
}

const traces: TraceEntry[] = [];

export function record(entry: TraceEntry) {
    traces.push(entry);
}

export function print() {
    for (const trace of traces) {
        console.log('');
        console.log(`=== Turn ${trace.turn} ===`);
        console.log(`  status:       ${trace.status}${trace.incompleteReason ? ` (${trace.incompleteReason})` : ''}`);
        console.log(`  response:     ${trace.responseId}`);
        console.log(`  duration:     ${trace.durationMs}ms`);
        console.log(`  tokens:       ${trace.promptTokens ?? '?'} in / ${trace.outputTokens ?? '?'} out`);

        if (trace.decisions.length) {
            console.log(`  decisions:`);
            for (const decision of trace.decisions) {
                console.log(`    - ${decision}`);
            }
        }

        for (const item of trace.items) {
            if (item.type === 'function_call') {
                console.log(`  tool call:    ${item.name}(${item.arguments})`);
                if (item.result !== undefined) {
                    console.log(`  tool result:  ${item.result}`);
                }
            }
            if (item.type === 'message') {
                console.log(`  message:      ${item.result ? item.result.slice(0, 200) : '(empty)'}`);
            }
        }
    }
}

export function clear() {
    traces.length = 0;
}
