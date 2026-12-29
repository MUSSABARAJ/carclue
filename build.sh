#!/bin/sh
# Copies the public site to _site. Netlify runs this when the repository is linked; for an upload by hand, drop the _site folder on Netlify's Deploys page.
# Everything the live site serves must be listed here: a file that is missing from this list disappears from the next deploy.
set -e
cd "$(dirname "$0")"; rm -rf _site; mkdir _site
cp -r ./*.html icons samples itch promo mofi ads.txt robots.txt sitemap.xml manifest.webmanifest og-image.png favicon.ico sw.js _headers _site/
echo "_site: $(find _site -type f | wc -l) files"
