#!/usr/bin/env python3
"""Serve only this review packet and the portfolio assets it explicitly uses."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse

PACKET = Path(__file__).resolve().parent
REPO = PACKET.parents[1]
SOURCE_ASSETS = PACKET / "source" / "assets"
CANONICAL = REPO / "public" / "portfolio" / "assets" / "room" / "master" / "studio-environment-v2.webp"
PREFIX = "/docs/chat-check-room-2026-11-22/"

class ReviewHandler(SimpleHTTPRequestHandler):
    def translate_path(self, request_path):
        route = unquote(urlsplit(request_path).path)
        if route == "/":
            return str(PACKET / "index.html")
        if route.startswith(PREFIX):
            base, relative = PACKET, route[len(PREFIX):]
        elif route.startswith("/assets/"):
            base, relative = SOURCE_ASSETS, route[len("/assets/"):]
            if relative == "room/master/studio-environment-v2.webp" and not (base / relative).exists():
                return str(CANONICAL)
        else:
            return str(PACKET / "__not_found__")
        candidate = (base / relative).resolve()
        if not candidate.is_relative_to(base.resolve()):
            return str(PACKET / "__not_found__")
        return str(candidate)

    def list_directory(self, path):
        self.send_error(404, "Directory listing is disabled")
        return None

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def do_GET(self):
        if urlsplit(self.path).path == "/":
            self.send_response(302)
            self.send_header("Location", PREFIX + "index.html")
            self.end_headers()
            return
        super().do_GET()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4189)
    args = parser.parse_args()
    print(f"Review: http://127.0.0.1:{args.port}{PREFIX}index.html", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), ReviewHandler).serve_forever()
