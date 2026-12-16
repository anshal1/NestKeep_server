import express from "express";
import { log, send_error, throw_err } from "./utils.js";
import path from "path";
import {
    createWriteStream,
    existsSync,
    mkdirSync,
    statSync,
    writeFileSync,
} from "fs";
import { pipeline } from "stream";
import { dirname } from "path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json({ limit: "20mb" }));
const backup_path = path.join(__dirname, "../backup");
if (!existsSync(backup_path)) {
    mkdirSync(backup_path);
}

app.get("/ping", (req, res) => {
    log({ message: "Server pinged", type: "suc" });
    res.status(200).json({ running: true });
});

app.post("/file-changed", async (req, res) => {
    const body = req.body as { absolute_path: string; last_updated_at: number };
    try {
        if (!body.absolute_path || !body.last_updated_at) {
            throw_err("Absolute path and last updated at is required");
            return;
        }
        const backup_pth = path.join(backup_path, body.absolute_path);
        if (!existsSync(path.dirname(backup_pth))) {
            mkdirSync(path.dirname(backup_pth), { recursive: true });
        }
        if (!existsSync(backup_pth)) {
            writeFileSync(backup_pth, "");
            return res.json({
                upload_file_data: true,
                path: body.absolute_path,
            });
        }
        const stat = statSync(backup_pth);
        const backup_update_date = stat.mtimeMs;
        const original_update_date = body.last_updated_at;
        if (original_update_date >= backup_update_date) {
            return res.json({
                upload_file_data: true,
                path: body.absolute_path,
            });
        }

        res.json({ upload_file_data: false, path: body.absolute_path });
    } catch (err) {
        console.log(err);
        log({ message: (err as Error).message, type: "err" });
        send_error(err, res);
    }
});

app.post("/upload/:absolute_path", async (req, res) => {
    try {
        const absolute_path = decodeURI(req.params.absolute_path);
        log({ message: `Creating backup for ${absolute_path}`, type: "suc" });
        // do not add extra overhead by checking if path exists or not, its already done by the above route
        const backup_pth = path.join(backup_path, absolute_path);
        await new Promise((resolve, reject) => {
            pipeline(req, createWriteStream(backup_pth), (err) => {
                if (err) {
                    return throw_err(err.message, 500);
                }
                res.json({ msg: "Chunk written successfully" });
            });
        });
    } catch (err) {
        log({ message: (err as Error).message, type: "err" });
        console.log(err);
        send_error(err, res);
    }
});

app.get("/upload-complete/:absolute_path", (req, res) => {
    const absolute_path = decodeURI(req.params.absolute_path);
    log({ message: `Backup created for ${absolute_path}`, type: "suc" });
    res.status(200).json({ msg: "Backup created successfully" });
});

app.listen(5000, async () => {
    console.log("Server running port 5000");
});
