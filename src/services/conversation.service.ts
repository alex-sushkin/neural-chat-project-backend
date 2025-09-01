import { PrismaClient } from '@prisma/client';
import { getIO } from '../sockets/io';

const prisma = new PrismaClient();

export async function listUserConversations(userId: number) {
    const conversations = await prisma.conversation.findMany({
        where: { users: { some: { userId } } },
        include: {
            users: {
                include: {
                    user: { select: { id: true, username: true, email: true } },
                },
            },
            messages: {
                orderBy: { createdAt: 'desc' },
                take: 1,
            },
        },
        orderBy: { updatedAt: 'desc' },
    });
    return conversations;
}

export async function createDirectConversation(
    creatorId: number,
    otherUserId: number
) {
    const existing = await prisma.conversation.findFirst({
        where: {
            isGroup: false,
            users: {
                every: {
                    OR: [{ userId: creatorId }, { userId: otherUserId }],
                },
            },
        },
    });
    if (existing) return existing;

    const convo = await prisma.conversation.create({
        data: {
            isGroup: false,
            users: {
                create: [{ userId: creatorId }, { userId: otherUserId }],
            },
        },
    });
    return convo;
}

export async function listMessages(
    conversationId: number,
    limit = 50,
    cursor?: number
) {
    const messages = await prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor ? { id: cursor } : undefined,
        include: {
            sender: { select: { id: true, username: true, email: true } },
        },
    });
    return messages.reverse();
}

export async function sendMessage(
    conversationId: number,
    senderId: number,
    content: string,
    isAI = false
) {
    const message = await prisma.message.create({
        data: { conversationId, senderId, content, isAI },
        include: {
            sender: { select: { id: true, username: true, email: true } },
        },
    });
    await prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
    });
    try {
        const io = getIO();
        io.to(`conversation:${conversationId}`).emit('message:new', {
            ...message,
            conversationId,
        });
    } catch {}

    return message;
}

export async function deleteConversation(
    conversationId: number,
    userId: number
) {
    // First check if user is part of the conversation
    const conversation = await prisma.conversation.findFirst({
        where: {
            id: conversationId,
            users: { some: { userId } },
        },
    });

    if (!conversation) {
        throw new Error('Conversation not found or user not authorized');
    }

    // Delete all messages in the conversation
    await prisma.message.deleteMany({
        where: { conversationId },
    });

    // Delete conversation users
    await prisma.conversationUser.deleteMany({
        where: { conversationId },
    });

    // Delete the conversation
    await prisma.conversation.delete({
        where: { id: conversationId },
    });

    return { success: true };
}
