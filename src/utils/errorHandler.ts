import { NextFunction, Request, Response } from 'express';

export class HttpError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export function errorMiddleware(
    err: Error | HttpError,
    req: Request,
    res: Response,
    next: NextFunction
) {
    const status = (err as HttpError).status || 500;
    const message = err.message || 'Internal Server Error';
    res.status(status).json({ error: message });
}


