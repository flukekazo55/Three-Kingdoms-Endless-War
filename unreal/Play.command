#!/bin/sh
set -eu
cd "$(dirname "$0")"
test -f Preview/dist/index.html || { echo 'Build the preview first. See unreal/README.md.'; exit 1; }
exec python3 - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
import os, webbrowser, urllib.request
os.chdir("Preview/dist")
address = "http://127.0.0.1:4177/"
try:
    server = ThreadingHTTPServer(("127.0.0.1",4177), partial(SimpleHTTPRequestHandler,directory="."))
except OSError:
    with urllib.request.urlopen(address,timeout=2) as response:
        if b"Endless War" not in response.read(8192):
            raise
    webbrowser.open(address)
else:
    print("Playing on",address,"  Press Control-C to stop the preview.")
    webbrowser.open(address)
    try: server.serve_forever()
    except KeyboardInterrupt: pass
PY
