"""Запускать перед каждым коммитом: python3 tools/sheet.py
1. Дописывает к файлам игры в index.html версию (?v=...), чтобы Telegram не держал старые из кэша.
2. Собирает characters.html: разметка игры нужна game.js, поэтому берём её из index.html."""
import re, pathlib, hashlib
root = pathlib.Path(__file__).parent.parent
page = (root/'index.html').read_text()
stamp = lambda m: f'{m[1]}{m[2]}?v={hashlib.md5((root/m[2]).read_bytes()).hexdigest()[:8]}"'
(root/'index.html').write_text(re.sub(r'((?:src|href)=")([a-z]+\.(?:js|css))(?:\?v=\w+)?"', stamp, page))
body = re.search(r'<body>(.*?)<script', (root/'index.html').read_text(), re.S).group(1)
(root/'characters.html').write_text((root/'tools/sheet.html').read_text().replace('<!--GAME-->', body))
