"""Local preview like GitHub Pages: /privacy serves privacy.html. python3 tools/serve.py [folder] [port]"""
import http.server
import os
import sys
from functools import partial

folder = sys.argv[1] if len(sys.argv) > 1 else 'public'
port = int(sys.argv[2]) if len(sys.argv) > 2 else 8765


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        real = super().translate_path(path)
        if not os.path.exists(real) and os.path.exists(real + '.html'):
            return real + '.html'
        return real


http.server.ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory=folder)).serve_forever()
