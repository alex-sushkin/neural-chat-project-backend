import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import routes from './routes';
import { errorMiddleware } from './utils/errorHandler';
import { registerChatSocket } from './sockets/chat.socket';
import { setIO } from './sockets/io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
});
setIO(io);
registerChatSocket(io);

app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.use(errorMiddleware);

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
server.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
 
