import type { Response } from "express";

class BckErr extends Error {
    status: number;
    constructor(message: string, status?: number) {
        super(message);
        this.status = status ?? 500;
    }
}
export function throw_err(message: string, status?: number) {
    throw new BckErr(message, status);
}
export function send_error(error: unknown, res: Response) {
    const err = error as BckErr;
    res.status(err.status).json({ error: err.message });
}
