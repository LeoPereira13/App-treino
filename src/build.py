#!/usr/bin/env python3
"""Monta o app em um único index.html (CSS, JS e fontes embutidos) + sw.js + manifest.json."""
import base64, json, pathlib, sys

SRC = pathlib.Path(__file__).parent
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pwa')
VERSION = sys.argv[2] if len(sys.argv) > 2 else '6.0.0'
OUT.mkdir(parents=True, exist_ok=True)

def b64(path):
    return base64.b64encode((SRC / 'fonts' / path).read_bytes()).decode()

fonts = f"""@font-face{{font-family:'Big Shoulders Display';font-style:normal;font-weight:500 800;font-display:swap;src:url(data:font/woff2;base64,{b64('display.woff2')}) format('woff2');}}
@font-face{{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,{b64('body.woff2')}) format('woff2');}}"""

js_parts = [(SRC / 'js' / n).read_text() for n in sorted(p.name for p in (SRC / 'js').glob('*.js'))]
js = '(function(){\n' + '\n'.join(js_parts) + '\n})();'
js = js.replace('__APP_VERSION__', VERSION)

html = (SRC / 'index.template.html').read_text()
html = html.replace('/*__FONTS__*/', fonts).replace('/*__CSS__*/', (SRC / 'style.css').read_text()).replace('/*__JS__*/', js)
(OUT / 'index.html').write_text(html)

sw = (SRC / 'sw.template.js').read_text().replace('__APP_VERSION__', VERSION)
(OUT / 'sw.js').write_text(sw)

manifest = {
    "name": "Registro de Treino",
    "short_name": "Treino",
    "description": "Tracker pessoal de musculação",
    "start_url": "./index.html",
    "scope": "./",
    "display": "standalone",
    "background_color": "#0E151C",
    "theme_color": "#0E151C",
    "orientation": "portrait",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}
(OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n')
print(f'ok: versão {VERSION}, index.html = {(OUT / "index.html").stat().st_size/1024:.0f} KB')
