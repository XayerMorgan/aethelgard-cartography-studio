"""
Aethelgard Cartography Studio — Standalone Windows Desktop Launcher (.exe entry point)
Starts the local-first HTTP + LM Studio SSE proxy server on 127.0.0.1 and opens
the studio in a native desktop app window (Edge/Chrome --app mode) or default browser.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def get_bundle_root() -> Path:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent


ROOT = get_bundle_root()


def read_app_version() -> str:
    vf = ROOT / "js" / "version.js"
    if vf.exists():
        m = re.search(r'APP_VERSION\s*=\s*"([^"]+)"', vf.read_text(encoding="utf-8", errors="ignore"))
        if m:
            return m.group(1)
    return "2.4.0"


def pick_port(preferred: int = 8766) -> int:
    for port in (preferred, 8767, 8768, 8769, 0):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return s.getsockname()[1]
            except OSError:
                continue
    return 0


class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *args):
        # Keep console clean unless verbose requested
        if os.environ.get("AETHELGARD_VERBOSE"):
            super().log_message(format, *args)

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
        if parsed.path == "/api/health":
            self._send_json({"ok": True, "version": read_app_version(), "frozen": bool(getattr(sys, "frozen", False))})
            return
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


def launch_desktop_window(url: str):
    """Open as a clean frameless-toolbar desktop app window in Edge or Chrome, else default browser."""
    candidates = [
        shutil.which("msedge"),
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        shutil.which("chrome"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for exe in candidates:
        if exe and Path(exe).exists():
            try:
                subprocess.Popen([exe, f"--app={url}", "--window-size=1440,900"], close_fds=True)
                return
            except Exception:
                pass
    webbrowser.open(url)


def main():
    version = read_app_version()
    if "--version" in sys.argv:
        print(f"Aethelgard Cartography Studio v{version}")
        return

    preferred = int(os.environ.get("MAPMAKER_PORT", "8766"))
    port = pick_port(preferred)
    server = ThreadingHTTPServer(("127.0.0.1", port), StudioHandler)
    url = f"http://127.0.0.1:{port}/"

    if "--smoke-test" in sys.argv:
        t = threading.Thread(target=server.serve_forever, daemon=True)
        t.start()
        with urllib.request.urlopen(f"{url}api/health", timeout=5.0) as r:
            health = json.loads(r.read().decode("utf-8"))
        with urllib.request.urlopen(url, timeout=5.0) as r:
            html = r.read().decode("utf-8", errors="ignore")
        server.shutdown()
        assert health.get("ok") is True, f"Health failed: {health}"
        assert "AETHELGARD" in html, "index.html missing brand header"
        print(f"SMOKE TEST PASSED: v{health.get('version')} frozen={health.get('frozen')} html={len(html)} bytes")
        return

    print("============================================================")
    print(f"  Aethelgard Cartography Studio v{version}")
    print(f"  Local-First Desktop Server: {url}")
    print("  Close this window (or press Ctrl+C) to exit the studio.")
    print("============================================================")

    threading.Timer(0.6, lambda: launch_desktop_window(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Aethelgard Cartography Studio...")
        server.shutdown()


if __name__ == "__main__":
    main()
