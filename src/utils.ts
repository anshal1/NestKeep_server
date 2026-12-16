import path from "path";
import fs from "fs/promises";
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

interface LogMsg {
    type: "err" | "suc";
    message: string;
}

const write_log = true;

export async function log(message: LogMsg) {
    if (!write_log) return;
    const date = new Date();
    const format = `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
    const format_message = `${format} ${message.type == "err" ? "[Error]" : "[Success]"}: ${message.message}\n`;
    console.log(format_message);
    const log_path = path.join("/var/log/mybackup", "mybackup.txt");
    fs.appendFile(log_path, format_message, "utf-8");
}
