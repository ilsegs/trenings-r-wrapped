"""Builds the single-file site: python3 src/build.py  ->  index.html

Inlines the fonts, class photos, music engine and bookmarklet into src/template.html,
so the published page has no external requests.
"""
import base64
import json
import pathlib

SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent


def data_uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


page = (SRC / "template.html").read_text(encoding="utf-8")
fonts = SRC / "assets" / "fonts"
page = page.replace("__FONT_I__", data_uri(fonts / "archivo-wdth-italic.woff2", "font/woff2"))
page = page.replace("__FONT_N__", data_uri(fonts / "archivo-wdth-normal.woff2", "font/woff2"))
photos = {p.stem: data_uri(p, "image/jpeg") for p in sorted((SRC / "assets" / "photos").glob("*.jpg"))}
page = page.replace("__PHOTOS__", json.dumps(photos))
page = page.replace("__BM_SRC__", json.dumps((SRC / "bookmarklet.js").read_text(encoding="utf-8")))
page = page.replace("__MUSIC__", (SRC / "music.js").read_text(encoding="utf-8"))
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"index.html written ({len(page) // 1024} KB)")
