#!/bin/sh
# Bundles the bots to one file each in $1.
for f in play monkeys; do npx rolldown playtest/$f.ts --platform node --format esm --file "$1/$f.mjs" || exit 1; done
