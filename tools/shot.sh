#!/bin/sh
# tools/shot.sh <page[?query]> <out.png> [w] [h]: screenshot a page with headless Edge (dev helper).
cd "$(dirname "$0")/.." || exit 1
R=$(pwd -W 2>/dev/null || pwd); R=$(echo "$R" | sed 's/ /%20/g')
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=${3:-1120},${4:-630} --virtual-time-budget=6000 --screenshot="$2" "file:///$R/$1" >/dev/null 2>&1
