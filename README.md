# NestKeep Server

A lightweight Node.js/TypeScript server that receives file data from a client and stores backups on the server’s filesystem. It exposes a small HTTP API for health checks, file change detection, and streaming uploads.

## Features

- **Health check** – `GET /ping` returns `200` with `{ running: true }`.
- **File change detection** – `POST /file-changed` evaluates whether a file has been modified since the last backup.
- **Streaming uploads** – `POST /upload/:absolute_path` accepts a streamed file (e.g., from a client) and writes it to the backup directory preserving the absolute path.
- **Completion acknowledgment** – `GET /upload-complete/:absolute_path` confirms that a backup has been successfully created.
- **Logging** – All server activity is logged to `/var/log/mybackup/mybackup.txt`.

## Prerequisites

- **[Backup client](https://github.com/anshal1/NestKeep_client)** (recommended to setup as a cron job)
- **Node.js** (v18+ recommended)
- **npm** (comes with Node.js)

## Installation

```bash
# Clone the repository (or copy the files into your project)
git clone https://github.com/anshal1/NestKeep_server

cd NestKeep_server

# Install dependencies
npm install
```

## Build & Run

The project uses TypeScript. You can either run it in development mode (watch mode) or build it for production.

### Development (watch mode)

```bash
npm run dev
```

The server will start on **port 5000** and automatically rebuild when source files change.

### Production

```bash
npm run build   # compile TypeScript to ./dist
npm start       # run the compiled JavaScript
```

## Configuration

- **Backup directory** – By default, backups are stored in a folder named `backup` located in the server’s working directory. The server creates this folder if it does not exist.
- **Log file** – Server logs are written to `/var/log/mybackup/mybackup.txt`. Ensure the process has write permissions to `/var/log/mybackup`.

> No environment variables are required for basic operation. If you need to customize paths, modify the source code or extend the server with additional configuration (e.g., via command‑line arguments or a config file).

## API Reference

| Method | Endpoint                          | Description                                              | Request Body / Params                                                                                                             | Response                                                                                                                     |
| ------ | --------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/ping`                           | Simple health check.                                     | –                                                                                                                                 | `{ running: true }` (HTTP 200)                                                                                               |
| `POST` | `/file-changed`                   | Checks if a file has been updated since the last backup. | JSON: `{ absolute_path: string, last_updated_at: number }`                                                                        | `{ upload_file_data: true, path: string }` (if unchanged) <br> `{ upload_file_data: false, path: string }` (if needs backup) |
| `POST` | `/upload/:absolute_path`          | Streams the incoming file data to the backup location.   | Parameter `:absolute_path` (URL‑decoded) <br> Request body: raw file stream (e.g., `multipart/form-data` or any streaming client) | `{ msg: "Chunk written successfully" }` (HTTP 200)                                                                           |
| `GET`  | `/upload-complete/:absolute_path` | Confirms that the backup for the given path is complete. | Parameter `:absolute_path` (URL‑decoded)                                                                                          | `{ msg: "Backup created successfully" }` (HTTP 200)                                                                          |

### Details

- **`/file-changed`**
    - The server stores each file under `backup/<absolute_path>`.
    - If the remote file’s `last_updated_at` timestamp is greater than the backup’s `mtime`, the endpoint returns `upload_file_data: true`, indicating that a new backup chunk should be uploaded.
    - If the backup already exists and is up‑to‑date, it returns `upload_file_data: false`.

- **`/upload/:absolute_path`**
    - The server writes the incoming stream directly to `backup/<absolute_path>`.
    - The client is responsible for ensuring that the stream is closed properly; the server acknowledges each chunk with a JSON message.

- **`/upload-complete/:absolute_path`**
    - A simple GET endpoint used by the client to signal that the upload for a given path is finished.

## Logging

All log entries are appended to `/var/log/mybackup/mybackup.txt` in the following format:

```
YYYY-MM-DD HH:MM:SS [Success]/[Error]: <message>
```

If you need to disable logging, set the `write_log` constant in `src/utils.ts` to `false` and restart the server.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Make your changes.
4. Ensure the server still runs (`npm run dev` or `npm start`).
5. Submit a pull request with a clear description of your changes.

## License

This project is licensed under the **MIT License** – see the `LICENSE` file for details.

---
