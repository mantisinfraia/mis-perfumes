#!/bin/sh
# Publish a new version: stamps the version in index.html and version.json,
# commits and pushes. The installed app then shows "Actualizar".
set -e
cd "$(dirname "$0")"
v=$(date +%Y%m%d%H%M%S)
sed -i '' "s|<meta name=\"app-version\" content=\"[^\"]*\">|<meta name=\"app-version\" content=\"$v\">|" index.html
printf '{"version":"%s"}\n' "$v" > version.json
git add -A
git commit -q -m "${1:-chore: publish version $v}"
git push -q
echo "Published version $v"
