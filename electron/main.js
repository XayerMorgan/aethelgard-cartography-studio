/* ============================================================================
   Aethelgard Cartography Studio — Unified Electron Desktop Main Process
   Single native executable architecture (Windows & macOS):
   - In-process local static server + LM Studio CORS/SSE streaming proxy
   - Native Chromium BrowserWindow (zero external browser process, zero console!)
   ============================================================================ */

const { app, BrowserWindow, shell } = require("electron");
const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const APP_ROOT = path.resolve(__dirname, "..");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".woff2": "font/woff2",
};

function readAppVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(APP_ROOT, "package.json"), "utf8"));
    return pkg.version || "2.6.0";
  } catch {
    return "2.6.0";
  }
}

function sendJson(res, obj, code = 200) {
  const body = Buffer.from(JSON.stringify(obj), "utf8");
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function proxyHttpRequest(targetUrl, { method = "GET", headers = {}, body = null, timeoutMs = 10000 } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(targetUrl);
    const lib = u.protocol === "https:" ? https : http;
    const req = lib.request(
      {
        hostname: u.hostname,
        port: u.port || (u.protocol === "https:" ? 443 : 80),
        path: u.pathname + u.search,
        method,
        headers,
        timeout: timeoutMs,
      },
      (resp) => {
        const chunks = [];
        resp.on("data", (c) => chunks.push(c));
        resp.on("end", () => resolve({ status: resp.statusCode, text: Buffer.concat(chunks).toString("utf8") }));
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("LM Studio request timed out"));
    });
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

function startEmbeddedServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const parsed = new URL(req.url, "http://127.0.0.1");

        // Health endpoint
        if (req.method === "GET" && parsed.pathname === "/api/health") {
          return sendJson(res, {
            ok: true,
            version: readAppVersion(),
            runtime: "electron",
            packaged: app.isPackaged,
          });
        }

        // LM Studio models probe proxy (P0-6: fast 800ms probe timeout; chat keeps long timeout)
        if (req.method === "GET" && parsed.pathname === "/api/lm/models") {
          const baseUrl = (parsed.searchParams.get("base_url") || "http://127.0.0.1:1234/v1").replace(/\/+$/, "");
          try {
            const { text } = await proxyHttpRequest(`${baseUrl}/models`, {
              method: "GET",
              headers: { Authorization: "Bearer lm-studio" },
              timeoutMs: 800,
            });
            const data = JSON.parse(text);
            const models = (data.data || []).map((m) => m.id).filter(Boolean);
            return sendJson(res, { ok: true, models });
          } catch (err) {
            return sendJson(res, { ok: false, models: [], error: String(err.message || err) });
          }
        }

        // LM Studio chat completion proxy (supports both SSE streaming & standard JSON)
        if (req.method === "POST" && parsed.pathname === "/api/lm/chat") {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const raw = Buffer.concat(chunks).toString("utf8") || "{}";
          try {
            const payload = JSON.parse(raw);
            const baseUrl = String(payload.base_url || "http://192.168.4.152:1234/v1").replace(/\/+$/, "");
            const wantStream = Boolean(payload.stream);
            const lmObj = {
              model: payload.model || "local-model",
              temperature: payload.temperature ?? 0.85,
              max_tokens: payload.max_tokens ?? 1100,
              messages: payload.messages || [],
              stream: wantStream,
            };
            for (const k of ["top_p", "repeat_penalty", "presence_penalty", "frequency_penalty", "seed"]) {
              if (payload[k] !== undefined && payload[k] !== null) lmObj[k] = payload[k];
            }
            const lmBody = Buffer.from(JSON.stringify(lmObj), "utf8");
            const u = new URL(`${baseUrl}/chat/completions`);
            const lib = u.protocol === "https:" ? https : http;

            if (wantStream) {
              const upstream = lib.request(
                {
                  hostname: u.hostname,
                  port: u.port || (u.protocol === "https:" ? 443 : 80),
                  path: u.pathname + u.search,
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    "Content-Length": lmBody.length,
                    Authorization: "Bearer lm-studio",
                  },
                  timeout: 90000,
                },
                (upResp) => {
                  res.writeHead(200, {
                    "Content-Type": "text/event-stream; charset=utf-8",
                    "Cache-Control": "no-cache",
                    "X-Accel-Buffering": "no",
                  });
                  upResp.pipe(res);
                }
              );
              upstream.on("error", (err) => {
                if (!res.headersSent) sendJson(res, { ok: false, error: String(err.message || err) });
                else res.end();
              });
              upstream.write(lmBody);
              upstream.end();
              return;
            }

            const { text } = await proxyHttpRequest(`${baseUrl}/chat/completions`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Content-Length": lmBody.length,
                Authorization: "Bearer lm-studio",
              },
              body: lmBody,
              timeoutMs: 60000,
            });
            const data = JSON.parse(text);
            const content = data?.choices?.[0]?.message?.content || "";
            return sendJson(res, { ok: true, content, usage: data.usage || {} });
          } catch (err) {
            return sendJson(res, { ok: false, error: String(err.message || err) });
          }
        }

        // Static file serving from bundled app root
        let relPath = decodeURIComponent(parsed.pathname);
        if (relPath === "/" || relPath === "") relPath = "/index.html";
        const safeRel = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, "");
        const filePath = path.join(APP_ROOT, safeRel);

        if (!filePath.startsWith(APP_ROOT)) {
          res.writeHead(403);
          return res.end("Forbidden");
        }

        fs.stat(filePath, (err, stat) => {
          if (err || !stat.isFile()) {
            res.writeHead(404);
            return res.end("Not Found");
          }
          const ext = path.extname(filePath).toLowerCase();
          res.writeHead(200, {
            "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
            "Content-Length": stat.size,
            "Cache-Control": "no-store",
          });
          fs.createReadStream(filePath).pipe(res);
        });
      } catch (err) {
        if (!res.headersSent) sendJson(res, { ok: false, error: String(err) }, 500);
      }
    });

    server.on("error", reject);
    // Port 0 = OS assigns a guaranteed free localhost port (zero conflicts ever!)
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

let embeddedServer = null;
let mainWindow = null;

function createMainWindow(url) {
  const version = readAppVersion();
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1120,
    minHeight: 720,
    title: `Aethelgard Cartography Studio v${version}`,
    icon: path.join(APP_ROOT, "assets", "aethelgard_icon.ico"),
    backgroundColor: "#12100E",
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  // Open external links (e.g. GitHub) in default browser, keep studio URLs in-app
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (target.startsWith("http://127.0.0.1")) {
      return { action: "allow" };
    }
    shell.openExternal(target);
    return { action: "deny" };
  });

  mainWindow.loadURL(url);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  const started = await startEmbeddedServer();
  embeddedServer = started.server;

  if (process.argv.includes("--smoke-test")) {
    try {
      const health = await proxyHttpRequest(`${started.url}api/health`);
      const html = await proxyHttpRequest(started.url);
      const parsed = JSON.parse(health.text);
      if (!parsed.ok || !html.text.includes("AETHELGARD")) {
        throw new Error("Smoke test validation failed");
      }
      console.log(`ELECTRON SMOKE TEST PASSED: v${parsed.version} packaged=${parsed.packaged} html=${html.text.length} bytes`);
      embeddedServer.close();
      app.exit(0);
    } catch (err) {
      console.error("ELECTRON SMOKE TEST FAILED:", err);
      embeddedServer.close();
      app.exit(1);
    }
    return;
  }

  createMainWindow(started.url);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow(started.url);
    }
  });
});

app.on("window-all-closed", () => {
  if (embeddedServer) {
    try { embeddedServer.close(); } catch {}
  }
  if (process.platform !== "darwin") {
    app.quit();
  }
});
