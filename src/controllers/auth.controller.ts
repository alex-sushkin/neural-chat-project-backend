import { Request, Response } from 'express';
import { loginUser, registerUser } from '../services/auth.service';

export async function register(req: Request, res: Response) {
    const { username, email, password } = req.body as { username: string; email: string; password: string };
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'username, email, password are required' });
    }
    try {
        const result = await registerUser(username, email, password);
        res.json(result);
    } catch (e: any) {
        res.status(400).json({ error: 'User exists or invalid data' });
    }
}

export async function login(req: Request, res: Response) {
    const { email, password } = req.body as { email: string; password: string };
    if (!email || !password) {
        return res.status(400).json({ error: 'email, password are required' });
    }
    const result = await loginUser(email, password);
    if (!result) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(result);
}


