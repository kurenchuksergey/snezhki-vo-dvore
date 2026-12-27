"""Собирает characters.html: разметка игры нужна game.js, поэтому берём её из index.html. Запуск: python3 tools/sheet.py"""
import re, pathlib
root = pathlib.Path(__file__).parent.parent
body = re.search(r'<body>(.*?)<script', (root/'index.html').read_text(), re.S).group(1)
(root/'characters.html').write_text((root/'tools/sheet.html').read_text().replace('<!--GAME-->', body))
