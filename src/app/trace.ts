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
    for (const t of traces) {
        console.log('');
        console.log(`=== Turn ${t.turn} ===`);
        console.log(`  status:       ${t.status}${t.incompleteReason ? ` (${t.incompleteReason})` : ''}`);
        console.log(`  response:     ${t.responseId}`);
        console.log(`  duration:     ${t.durationMs}ms`);
        console.log(`  tokens:       ${t.promptTokens ?? '?'} in / ${t.outputTokens ?? '?'} out`);

        if (t.decisions.length) {
            console.log(`  decisions:`);
            for (const d of t.decisions) {
                console.log(`    - ${d}`);
            }
        }

        for (const item of t.items) {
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
