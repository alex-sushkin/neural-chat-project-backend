import { Server } from 'socket.io';

export function registerChatSocket(io: Server) {
    io.on('connection', (socket) => {
        socket.on('join:conversation', (conversationId: number) => {
            socket.join(`conversation:${conversationId}`);
        });
        socket.on('leave:conversation', (conversationId: number) => {
            socket.leave(`conversation:${conversationId}`);
        });
    });
}

export function emitNewMessage(io: Server, conversationId: number, payload: any) {
    io.to(`conversation:${conversationId}`).emit('message:new', payload);
}


