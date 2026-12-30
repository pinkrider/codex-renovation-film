#!/bin/sh
set -eu
cd "$(dirname "$0")/site-film"
npm install
node scripts/from-folder.cjs "../input"
