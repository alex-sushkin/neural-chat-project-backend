import { Request, Response } from 'express';
import { askAI } from '../services/ai.service';

export async function askAIStandalone(req: Request, res: Response) {
    const { prompt } = req.body as { prompt: string };

    if (!prompt) {
        return res.status(400).json({ error: 'prompt is required' });
    }

    try {
        const messagesForAi = [{ role: 'user' as const, content: prompt }];
        const answer = await askAI(messagesForAi);

        res.json({ answer });
    } catch (error) {
        console.error('Error asking AI:', error);
        res.status(500).json({ error: 'Failed to get AI response' });
    }
}
