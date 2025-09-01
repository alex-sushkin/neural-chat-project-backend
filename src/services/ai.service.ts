import axios from 'axios';

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

// Default to DeepSeek free/community API style; can be swapped later
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

export async function askAI(messages: ChatMessage[]): Promise<string> {
    if (!DEEPSEEK_API_KEY) {
        return 'AI API key is not configured.';
    }
    try {
        const response = await axios.post(
            `${DEEPSEEK_BASE_URL}/chat/completions`,
            {
                model: DEEPSEEK_MODEL,
                messages,
                temperature: 0.7,
            },
            {
                headers: {
                    'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            }
        );
        const text = response.data?.choices?.[0]?.message?.content || 'Нет ответа';
        return text;
    } catch (e: any) {
        return `AI error: ${e?.response?.data?.error || e.message}`;
    }
}


