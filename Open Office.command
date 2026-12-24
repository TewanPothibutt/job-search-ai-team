#!/bin/bash
# Double-click to open the Job Search Office. Serves only the office folder, only on this Mac.
DIR="$(cd "$(dirname "$0")" && pwd)/office"
if ! lsof -i :8765 >/dev/null 2>&1; then
  python3 -m http.server 8765 --bind 127.0.0.1 --directory "$DIR" >/dev/null 2>&1 &
  sleep 1
fi
open "http://127.0.0.1:8765/"
