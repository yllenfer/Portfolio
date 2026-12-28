#!/bin/sh
# Publish the site to computerchronicles.yllen.dev.
# It is served by the "computerchronicles" nginx container on janinfamdell
# (~/computerchronicles/html), behind the yllen.dev Cloudflare Tunnel.
set -e
cd "$(dirname "$0")"
tar czf - index.html style.css desktop.js thumbs | ssh yllen@janinfamdell \
  'rm -rf ~/computerchronicles/html/* && tar xzf - -C ~/computerchronicles/html'
echo "Deployed to https://computerchronicles.yllen.dev"
