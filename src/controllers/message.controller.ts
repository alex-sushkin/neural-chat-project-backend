import { Request, Response } from 'express';
import { listMessages, sendMessage } from '../services/conversation.service';
import { PrismaClient } from '@prisma/client';
import { getIO } from '../sockets/io';

const prisma = new PrismaClient();

export async function getConversationMessages(req: Request, res: Response) {
    const { id } = req.params;
    const { cursor, limit } = req.query as any;
    const messages = await listMessages(Number(id), limit ? Number(limit) : 50, cursor ? Number(cursor) : undefined);
    res.json(messages);
}

export async function createMessage(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { id } = req.params;
    const { content } = req.body as { content: string };
    if (!content) return res.status(400).json({ error: 'content required' });
    const message = await sendMessage(Number(id), userId, content);
    res.json(message);
}

export async function updateMessage(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { id, messageId } = req.params as any;
    const { content } = req.body as { content: string };
    const msg = await prisma.message.findUnique({ where: { id: Number(messageId) } });
    if (!msg || msg.senderId !== userId) return res.status(403).json({ error: 'Forbidden' });
    const updated = await prisma.message.update({ where: { id: msg.id }, data: { content } });
    try { getIO().to(`conversation:${Number(id)}`).emit('message:updated', updated); } catch {}
    res.json(updated);
}

export async function deleteMessage(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const { id, messageId } = req.params as any;
    const msg = await prisma.message.findUnique({ where: { id: Number(messageId) } });
    if (!msg || msg.senderId !== userId) return res.status(403).json({ error: 'Forbidden' });
    await prisma.message.delete({ where: { id: msg.id } });
    try { getIO().to(`conversation:${Number(id)}`).emit('message:deleted', { id: msg.id }); } catch {}
    res.json({ ok: true });
}


