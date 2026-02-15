
import fetch from 'node-fetch';

async function verifyStream() {
    const response = await fetch('http://localhost:3001/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            messages: [{ role: 'user', content: 'What are the benefits of cardiovascular exercise?' }],
            model: 'jina-deepsearch-v1',
            stream: true,
            max_steps: 2
        }),
    });

    if (!response.ok) {
        console.error(`Error: ${response.status} ${response.statusText}`);
        return;
    }

    if (!response.body) {
        console.error('No response body');
        return;
    }

    response.body.on('data', (chunk: Buffer) => {
        const text = chunk.toString();
        const lines = text.split('\n');
        for (const line of lines) {
            if (line.startsWith('data: ')) {
                const jsonStr = line.slice(6);
                if (jsonStr === '[DONE]') return;
                try {
                    const data = JSON.parse(jsonStr);
                    const delta = data.choices[0].delta;

                    if (delta.phase !== undefined) {
                        console.log(`[PHASE ${delta.phase}] Payload keys:`, Object.keys(delta.payload || {}));
                        if (delta.payload?.documents) {
                            console.log(`  - Documents count: ${delta.payload.documents.length}`);
                            if (delta.payload.documents.length > 0) {
                                console.log(`  - First doc sample:`, JSON.stringify(delta.payload.documents[0]).slice(0, 100));
                            }
                        }
                        if (delta.payload?.synthesis) {
                            console.log(`  - Synthesis keys:`, Object.keys(delta.payload.synthesis));
                        }
                    } else if (delta.unifiedResult) {
                        console.log('[FINAL] Unified Result received with keys:', Object.keys(delta.unifiedResult));
                    }
                } catch (e) {
                    // ignore incomplete json
                }
            }
        }
    });

    response.body.on('end', () => {
        console.log('Stream ended');
    });
}

verifyStream().catch(console.error);
