#!/usr/bin/env bash
# Build prototype D into ../site/d (served by ../serve.mjs on :4400 at /d/). Local only.
cd "$(dirname "$0")"
SITE_BASE=/d SITE_URL=http://localhost:4400 PUBLIC_SITE_MODE=preview npx astro build --outDir "../site/d" 2>&1 | grep -E "error|Error|Complete|pages? built" | tail -5
