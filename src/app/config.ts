import 'dotenv/config';
import OpenAI from 'openai';

const client = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env['OPENROUTER_API_KEY'],
});

const MAX_TURN = 5;

const model = 'openrouter/free';

export { model, client, MAX_TURN }