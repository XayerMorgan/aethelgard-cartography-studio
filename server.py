"""
Aethelgard Cartography Studio — Local-First Dev Server & LM Studio CORS Proxy.
Runs on http://127.0.0.1:8766 and proxies /api/lm/* to LAN or Localhost LM Studio
(mirroring tools/dm-character-editor/procedural_studio.py).
"""

from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("MAPMAKER_PORT", "8766"))


class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, obj, code=200):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/lm/models":
            qs = urllib.parse.parse_qs(parsed.query)
            base_url = (qs.get("base_url", ["http://192.168.4.152:1234/v1"])[0]).rstrip("/")
            try:
                req = urllib.request.Request(
                    f"{base_url}/models",
                    headers={"Authorization": "Bearer lm-studio"},
                )
                with urllib.request.urlopen(req, timeout=5.0) as resp:
                    data = json.loads(resp.read().decode("utf-8", errors="replace"))
                models = [m.get("id") for m in data.get("data", []) if m.get("id")]
                self._send_json({"ok": True, "models": models})
            except Exception as exc:
                self._send_json({"ok": False, "models": [], "error": str(exc)}, code=200)
            return
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/lm/chat":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length) if length else b"{}"
            try:
                payload = json.loads(raw.decode("utf-8"))
                base_url = str(payload.get("base_url", "http://192.168.4.152:1234/v1")).rstrip("/")
                want_stream = bool(payload.get("stream", False))
                lm_req_obj = {
                    "model": payload.get("model") or "local-model",
                    "temperature": payload.get("temperature", 0.85),
                    "max_tokens": payload.get("max_tokens", 1100),
                    "messages": payload.get("messages", []),
                    "stream": want_stream,
                }
                for opt_key in ("top_p", "repeat_penalty", "presence_penalty", "frequency_penalty", "seed"):
                    if opt_key in payload and payload[opt_key] is not None:
                        lm_req_obj[opt_key] = payload[opt_key]

                lm_body = json.dumps(lm_req_obj).encode("utf-8")
                req = urllib.request.Request(
                    f"{base_url}/chat/completions",
                    data=lm_body,
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": "Bearer lm-studio",
                    },
                    method="POST",
                )

                if want_stream:
                    with urllib.request.urlopen(req, timeout=90.0) as resp:
                        self.send_response(200)
                        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
                        self.send_header("Cache-Control", "no-cache")
                        self.send_header("X-Accel-Buffering", "no")
                        self.end_headers()
                        while True:
                            line = resp.readline()
                            if not line:
                                break
                            self.wfile.write(line)
                            self.wfile.flush()
                    return

                with urllib.request.urlopen(req, timeout=60.0) as resp:
                    data = json.loads(resp.read().decode("utf-8", errors="replace"))
                content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                self._send_json({"ok": True, "content": content, "usage": data.get("usage", {})})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, code=200)
            return
        self.send_error(404)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), StudioHandler)
    print(f"Aethelgard Cartography Studio running at http://127.0.0.1:{PORT}")
    server.serve_forever()
