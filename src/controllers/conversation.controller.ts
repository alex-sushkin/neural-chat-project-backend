import { Request, Response } from 'express';
import {
    createDirectConversation,
    listMessages,
    listUserConversations,
    sendMessage,
    deleteConversation,
} from '../services/conversation.service';
import { askAI } from '../services/ai.service';

export async function getMyConversations(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const conversations = await listUserConversations(userId);
    res.json(conversations);
}

export async function createDirect(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { otherUserId } = req.body as { otherUserId: number };
    if (!otherUserId)
        return res.status(400).json({ error: 'otherUserId required' });
    const conversation = await createDirectConversation(userId, otherUserId);
    res.json(conversation);
}

export async function getMessages(req: Request, res: Response) {
    const { id } = req.params;
    const { cursor, limit } = req.query as any;
    const messages = await listMessages(
        Number(id),
        limit ? Number(limit) : 50,
        cursor ? Number(cursor) : undefined
    );
    res.json(messages);
}

export async function postMessage(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { id } = req.params;
    const { content } = req.body as { content: string };
    if (!content) return res.status(400).json({ error: 'content required' });
    const message = await sendMessage(Number(id), userId, content);
    res.json(message);
}

export async function askAiForConversation(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { id } = req.params;
    const { prompt, useHistory } = req.body as {
        prompt: string;
        useHistory?: boolean;
    };

    if (!prompt) return res.status(400).json({ error: 'prompt required' });

    let messagesForAi: { role: 'user' | 'assistant'; content: string }[] = [
        { role: 'user', content: prompt },
    ];

    if (useHistory) {
        const history = await listMessages(Number(id), 200);
        const mapped = history.map((m) => ({
            role: m.isAI ? ('assistant' as const) : ('user' as const),
            content: m.content,
        }));
        messagesForAi = [...mapped, ...messagesForAi]; // История + новый промпт
    }

    const answer = await askAI(messagesForAi);
    const aiMessage = await sendMessage(Number(id), userId, answer, true);

    res.json({ answer, aiMessage });
}

export async function deleteConversationById(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { id } = req.params;
    try {
        await deleteConversation(Number(id), userId);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting conversation:', error);
        res.status(500).json({ error: 'Failed to delete conversation' });
    }
}
