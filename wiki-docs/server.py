#!/usr/bin/env python3
"""Local server for Pine Fig design wikis.

Serves the studio site and every wiki, and saves document edits.

    python server.py
    python server.py 8765
    python server.py --open
"""
from __future__ import annotations

import functools
import os
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import quote, urlsplit

import handler as wikidocs

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(ROOT)


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        return super().translate_path(urlsplit(path).path)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.end_headers()

    def do_GET(self) -> None:
        if wikidocs.handle(self, "GET", SITE):
            return
        super().do_GET()

    def do_POST(self) -> None:
        if wikidocs.handle(self, "POST", SITE):
            return
        wikidocs.send_json(self, {"ok": False, "error": "Unknown request."}, 404)


class Server(ThreadingHTTPServer):
    allow_reuse_address = os.name != "nt"


def main() -> None:
    args = [arg for arg in sys.argv[1:] if arg != "--open"]
    open_browser = "--open" in sys.argv[1:]
    port = int(args[0]) if args else 8765
    wiki_url = "http://127.0.0.1:%s/%s/" % (port, quote("Omurtag wiki"))
    http = functools.partial(Handler, directory=SITE)
    try:
        server = Server(("127.0.0.1", port), http)
    except OSError:
        print("Port %s is busy, so a wiki server is probably already running." % port, flush=True)
        if open_browser:
            webbrowser.open(wiki_url)
        return
    print("Wiki server at http://127.0.0.1:%s/" % port, flush=True)
    print("Omurtag wiki at %s" % wiki_url, flush=True)
    print("Keep this window open while you edit. Close it (or press Ctrl+C) to stop.", flush=True)
    if open_browser:
        webbrowser.open(wiki_url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
