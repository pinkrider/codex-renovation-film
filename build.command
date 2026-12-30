#!/bin/sh
set -eu
cd "$(dirname "$0")/site-film"
npm install
node scripts/build.cjs story.json "../output-$(date +%Y%m%d-%H%M%S)"
