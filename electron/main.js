/* ============================================================================
   Aethelgard Cartography Studio — Unified Electron Desktop Main Process
   Single native executable architecture (Windows & macOS):
   - In-process local static server + optional AI provider relay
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
            mapmakerProxy: true,
            packaged: app.isPackaged,
          });
        }

        // Relay only model discovery and chat. Never follow redirects or put
        // credentials in a URL, a log, or the provider's JSON body.
        const chat = req.method === "POST" && parsed.pathname === "/api/lm/chat";
        if (chat || (req.method === "GET" && parsed.pathname === "/api/lm/models")) {
          const endpoint = req.headers["x-mapmaker-endpoint"];
          if (!endpoint || (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)) {
            return sendJson(res, { ok: false }, 403);
          }
          const target = new URL(endpoint + (chat ? "/chat/completions" : "/models"));
          if (!["http:", "https:"].includes(target.protocol) || target.username || target.password || target.search || target.hash) {
            return sendJson(res, { ok: false }, 400);
          }
          const headers = {};
          if (req.headers.authorization) headers.Authorization = req.headers.authorization;
          if (chat) headers["Content-Type"] = "application/json";
          const lib = target.protocol === "https:" ? https : http;
          const upstream = lib.request(target, { method: req.method, headers, timeout: chat ? 90000 : 10000 }, response => {
            if (response.statusCode !== 200) {
              response.resume();
              return sendJson(res, {ok: false}, response.statusCode >= 400 ? response.statusCode : 502);
            }
            res.writeHead(200, {
              "Content-Type": response.headers["content-type"]?.includes("text/event-stream") ? "text/event-stream" : "application/json",
              "Cache-Control": "no-store",
            });
            response.on("error", () => res.destroy());
            response.pipe(res);
          });
          upstream.on("timeout", () => upstream.destroy(new Error("Provider timed out")));
          upstream.on("error", () => {
            if (!res.headersSent) sendJson(res, { ok: false }, 502);
            else res.end();
          });
          res.on("close", () => upstream.destroy());
          req.pipe(upstream);
          return;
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
    backgroundColor: "#0d191e",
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
      const get = async path => {
        const response = await fetch(started.url + path, {signal:AbortSignal.timeout(5000)});
        if (!response.ok) throw new Error("Could not load " + path);
        return response.text();
      };
      const parsed = JSON.parse(await get("api/health"));
      const html = await get("");
      await Promise.all(["js/wizard.js", "assets/studio.css", "assets/procedural.jpg"].map(get));
      if (!parsed.ok || !html.includes('id="startupModal"') || !parsed.mapmakerProxy) {
        throw new Error("Smoke test validation failed");
      }
      console.log(`ELECTRON SMOKE TEST PASSED: v${parsed.version} packaged=${parsed.packaged} html=${html.length} bytes`);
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
