"""Write design-document JSON for any game wiki under the Pine Fig site.

Imported by wiki-docs/server.py and by the AOS codex server so either
process can save pages.
"""
from __future__ import annotations

import json
import os
from urllib.parse import urlsplit

MAX_BODY = 8 * 1024 * 1024

# Folder name under the Pine Fig site root.
WIKIS = {
    "omurtag": "Omurtag wiki",
    "aos": "AOS wiki",
}


def wiki_root(site: str, wiki: str) -> str:
    folder = WIKIS.get(str(wiki or ""))
    if not folder:
        raise ValueError("Unknown wiki.")
    root = os.path.normpath(os.path.join(site, folder))
    if not os.path.isdir(root):
        raise ValueError("Wiki folder is missing.")
    return root


def safe_path(wiki_dir: str, rel: str) -> str:
    rel = str(rel or "").replace("\\", "/").lstrip("/")
    name = os.path.basename(rel)
    allowed = rel == "data/outline.json" or rel == "data/documents-index.json"
    if rel.startswith("data/documents/") and rel.endswith(".json"):
        stem = name[:-5]
        allowed = bool(stem) and stem.replace("-", "").replace("_", "").isalnum() and stem[0].isalnum()
    if not allowed:
        raise ValueError("Refusing to touch " + rel)
    full = os.path.normpath(os.path.join(wiki_dir, rel.replace("/", os.sep)))
    data_root = os.path.normpath(os.path.join(wiki_dir, "data"))
    if full != data_root and not full.startswith(data_root + os.sep):
        raise ValueError("Refusing to touch " + rel)
    return full


def write_bundle(wiki_dir: str) -> None:
    """Snapshot JSON so the wiki still opens from a file:// address."""
    files = {}
    data = os.path.join(wiki_dir, "data")
    if not os.path.isdir(data):
        return
    for dirpath, _, filenames in os.walk(data):
        for name in filenames:
            if not name.endswith(".json"):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, wiki_dir).replace("\\", "/")
            try:
                safe_path(wiki_dir, rel)
            except ValueError:
                continue
            with open(full, encoding="utf-8") as handle:
                files[rel] = json.load(handle)
    payload = json.dumps(files, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    path = os.path.join(data, "bundle.js")
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as handle:
        handle.write("window.WikiDocsFiles = " + payload + ";\n")
    os.replace(tmp, path)


def commit(site: str, payload: dict) -> int:
    if not isinstance(payload, dict):
        raise ValueError("Commit body must be an object.")
    wiki_dir = wiki_root(site, payload.get("wiki"))
    planned = []
    for item in payload.get("files") or []:
        if not isinstance(item, dict) or "json" not in item:
            raise ValueError("Each file needs a path and json.")
        path = safe_path(wiki_dir, item.get("path"))
        text = json.dumps(item["json"], indent=2, ensure_ascii=False) + "\n"
        planned.append((path, text.encode("utf-8")))
    for path, data in planned:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp = path + ".tmp"
        with open(tmp, "wb") as handle:
            handle.write(data)
        os.replace(tmp, path)
    # AOS keeps its own CodexFiles snapshot via the codex server.
    if payload.get("wiki") != "aos":
        write_bundle(wiki_dir)
    return len(planned)


def send_json(handler, payload: dict, status: int = 200) -> None:
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def handle(handler, method: str, site: str) -> bool:
    route = urlsplit(handler.path).path
    if not route.startswith("/__wikidocs/"):
        return False
    if method == "GET" and route == "/__wikidocs/status":
        send_json(handler, {"ok": True, "wikis": sorted(WIKIS)})
        return True
    if method == "POST" and route == "/__wikidocs/commit":
        try:
            length = int(handler.headers.get("Content-Length", "0"))
        except ValueError:
            send_json(handler, {"ok": False, "error": "Invalid upload size."}, 400)
            return True
        if length < 0 or length > MAX_BODY:
            send_json(handler, {"ok": False, "error": "Upload is too large."}, 413)
            return True
        try:
            payload = json.loads(handler.rfile.read(length).decode("utf-8") or "{}")
            wrote = commit(site, payload)
        except ValueError as err:
            send_json(handler, {"ok": False, "error": str(err)}, 400)
            return True
        except OSError as err:
            send_json(handler, {"ok": False, "error": "Could not write the data folder. " + str(err)}, 500)
            return True
        send_json(handler, {"ok": True, "wrote": wrote})
        return True
    send_json(handler, {"ok": False, "error": "Unknown request."}, 404)
    return True
