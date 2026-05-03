#!/usr/bin/env bash
set -e

node packages/compiler/src/cli/plain.js tokens examples/website.plain >/tmp/plain.tokens.json
node packages/compiler/src/cli/plain.js ast examples/website.plain >/tmp/plain.ast.json
node packages/compiler/src/cli/plain.js check examples/website.plain
node packages/compiler/src/cli/plain.js build examples/website.plain --target web --out dist-web
node packages/compiler/src/cli/plain.js build examples/api.plain --target node --out dist-api
node packages/compiler/src/cli/plain.js build examples/program.plain --target python --out dist-python

echo "Smoke test passed."
