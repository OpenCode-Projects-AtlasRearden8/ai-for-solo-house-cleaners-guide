import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = path.join(ROOT, "site");
const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT) || 4173;

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

function send(response, status, body, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(body);
}

const server = createServer(async (request, response) => {
  try {
    if (request.method !== "GET" && request.method !== "HEAD") {
      send(response, 405, "Method Not Allowed\n", { Allow: "GET, HEAD" });
      return;
    }

    const requestUrl = new URL(request.url || "/", `http://${HOST}:${PORT}`);
    let pathname;
    try {
      pathname = decodeURIComponent(requestUrl.pathname);
    } catch {
      send(response, 400, "Bad Request\n");
      return;
    }

    const relative = pathname.replace(/^\/+/, "");
    let filePath = path.resolve(SITE_DIR, relative);
    if (filePath !== SITE_DIR && !filePath.startsWith(SITE_DIR + path.sep)) {
      send(response, 403, "Forbidden\n");
      return;
    }

    let fileStat;
    try {
      fileStat = await stat(filePath);
    } catch {
      send(response, 404, "Not Found\n");
      return;
    }

    if (fileStat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      try {
        fileStat = await stat(filePath);
      } catch {
        send(response, 404, "Not Found\n");
        return;
      }
    }

    if (!fileStat.isFile()) {
      send(response, 404, "Not Found\n");
      return;
    }

    const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    response.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": fileStat.size,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });

    if (request.method === "HEAD") {
      response.end();
      return;
    }

    createReadStream(filePath).pipe(response);
  } catch (error) {
    console.error(error);
    send(response, 500, "Internal Server Error\n");
  }
});

server.listen(PORT, HOST, () => {
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : PORT;
  console.log(`Calm Clean Quote Kit preview: http://${HOST}:${port}`);
  console.log("Press Ctrl+C to stop.");
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Try: PORT=8080 npm run serve`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
