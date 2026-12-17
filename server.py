"""
Aethelgard Cartography Studio local server and optional AI relay.
"""

from __future__ import annotations

import json
import os
import urllib.error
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

    def _relay(self, chat):
        endpoint = self.headers.get("X-Mapmaker-Endpoint")
        origin = self.headers.get("Origin")
        if not endpoint or (origin and origin != "http://" + self.headers.get("Host", "")):
            return self._send_json({"ok": False}, 403)
        try:
            url = urllib.parse.urlsplit(endpoint)
            if url.scheme not in ("http", "https") or not url.hostname or url.username or url.password or url.query or url.fragment:
                return self._send_json({"ok": False}, 400)
            target = endpoint + ("/chat/completions" if chat else "/models")
            headers = {}
            if self.headers.get("Authorization"):
                headers["Authorization"] = self.headers["Authorization"]
            body = None
            if chat:
                headers["Content-Type"] = "application/json"
                body = self.rfile.read(int(self.headers.get("Content-Length", "0")))
            req = urllib.request.Request(target, data=body, headers=headers)
            opener = urllib.request.build_opener(NoRedirect)
            response = opener.open(req, timeout=90 if chat else 10)
        except urllib.error.HTTPError as exc:
            return self._send_json({"ok": False}, exc.code if exc.code >= 400 else 502)
        except (ValueError, OSError):
            return self._send_json({"ok": False}, 502)
        with response:
            streaming = "text/event-stream" in response.headers.get("Content-Type", "")
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream" if streaming else "application/json")
            self.end_headers()
            while chunk := (response.readline() if streaming else response.read(65536)):
                self.wfile.write(chunk)
                self.wfile.flush()

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path == "/api/health":
            return self._send_json({"mapmakerProxy": True})
        if path == "/api/lm/models":
            return self._relay(False)
        return super().do_GET()

    def do_POST(self):
        if urllib.parse.urlparse(self.path).path == "/api/lm/chat":
            return self._relay(True)
        self.send_error(404)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), StudioHandler)
    print(f"Aethelgard Cartography Studio running at http://127.0.0.1:{PORT}")
    server.serve_forever()
