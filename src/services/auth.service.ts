import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { signJwt } from '../utils/jwt';

const prisma = new PrismaClient();

export async function registerUser(username: string, email: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { username, email, password: passwordHash },
    });
    const token = signJwt({ userId: user.id, email: user.email });
    return { user: { id: user.id, username: user.username, email: user.email }, token };
}

export async function loginUser(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        return null;
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
        return null;
    }
    const token = signJwt({ userId: user.id, email: user.email });
    return { user: { id: user.id, username: user.username, email: user.email }, token };
}


