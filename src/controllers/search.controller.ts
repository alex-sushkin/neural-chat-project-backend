import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function searchAll(req: Request, res: Response) {
    const userId = (req as any).userId as number;
    const q = String((req.query.q || '').toString()).trim();
    if (!q) return res.json({ users: [], conversations: [], messages: [] });

    const [users, conversations, messages] = await Promise.all([
        prisma.user.findMany({
            where: {
                AND: [
                    { id: { not: userId } },
                    {
                        OR: [
                            { username: { contains: q, mode: 'insensitive' } },
                            { email: { contains: q, mode: 'insensitive' } },
                        ],
                    },
                ],
            },
            select: { id: true, username: true, email: true },
            take: 10,
        }),
        prisma.conversation.findMany({
            where: {
                users: { some: { userId } },
                OR: [{ title: { contains: q, mode: 'insensitive' } }],
            },
            take: 10,
        }),
        prisma.message.findMany({
            where: {
                conversation: { users: { some: { userId } } },
                content: { contains: q, mode: 'insensitive' },
            },
            select: { id: true, content: true, conversationId: true },
            take: 20,
        }),
    ]);

    res.json({ users, conversations, messages });
}


