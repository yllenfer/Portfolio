#!/bin/sh
# Publish the site to computerchronicles.yllen.dev.
# It is served by the "computerchronicles" nginx container on janinfamdell
# (~/computerchronicles/html), behind the yllen.dev Cloudflare Tunnel.
#
# Cloudflare caches CSS/JS, so each deploy stamps them with a content hash
# (style.css?v=abc123) to make sure visitors get the new files right away.
set -e
cd "$(dirname "$0")"
build=$(mktemp -d)
chmod 755 "$build"   # mktemp makes it private; the web server must be able to read it
trap 'rm -rf "$build"' EXIT
cp -r index.html style.css desktop.js thumbs photos "$build/"
css=$(sha1sum style.css | cut -c1-10)
js=$(sha1sum desktop.js | cut -c1-10)
sed -i "s|href=\"style.css\"|href=\"style.css?v=$css\"|; s|src=\"desktop.js\"|src=\"desktop.js?v=$js\"|" "$build/index.html"
grep -q "style.css?v=$css" "$build/index.html" && grep -q "desktop.js?v=$js" "$build/index.html"
tar czf - -C "$build" . | ssh yllen@janinfamdell \
  'rm -rf ~/computerchronicles/html/* && tar xzf - -C ~/computerchronicles/html && chmod -R a+rX ~/computerchronicles/html'
echo "Deployed to https://computerchronicles.yllen.dev (css $css, js $js)"
