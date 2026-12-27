#!/bin/sh
# Copies the public pages to _site. Netlify runs this; for an upload by hand, drop the _site folder on Netlify's Deploys page.
set -e
cd "$(dirname "$0")"; rm -rf _site; mkdir _site
cp -r ./*.html icons samples ads.txt robots.txt sitemap.xml manifest.webmanifest og-image.png sw.js _headers _site/
