import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Регистрация
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const user = await prisma.user.create({
            data: { username, email, password },
        });
        res.json(user);
    } catch (e) {
        res.status(400).json({ error: 'User already exists' });
    }
});

// Получить все сообщения
app.get('/api/messages', async (req, res) => {
    const messages = await prisma.message.findMany();
    res.json(messages);
});

app.listen(4000, () => console.log('API running on http://localhost:4000'));
