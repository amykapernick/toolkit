#!/bin/bash
# Required parameters:
# @vicinae.schemaVersion 1
# @vicinae.title Search Icons
# @vicinae.mode silent
# @vicinae.icon 🔣
# @vicinae.argument1 { "type": "text", "placeholder": "icon name or tag" }
# @vicinae.packageName Library

# Opens the library app at the icon search, in Edge's app window if it's installed as one
query=$(printf '%s' "$1" | jq -sRr @uri)
xdg-open "http://localhost:${LIBRARY_PORT:-${ICONS_PORT:-5274}}/?q=${query}"
