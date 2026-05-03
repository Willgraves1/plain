#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { lex } from "../lexer/lexer.js";
import { parse } from "../parser/parser.js";
import { check } from "../checker/checker.js";
import { emitWeb } from "../targets/web/emitWeb.js";
import { emitNodeApi } from "../targets/node/emitNodeApi.js";
import { emitPython } from "../targets/python/emitPython.js";

const args = process.argv.slice(2);
const command = args[0];

if (!command || ["help", "--help", "-h"].includes(command)) {
  help();
  process.exit(0);
}

try {
  if (command === "tokens") {
    const file = args[1];
    const source = read(file);
    console.log(JSON.stringify(lex(source), null, 2));
  } else if (command === "ast") {
    const file = args[1];
    const source = read(file);
    console.log(JSON.stringify(parse(lex(source)), null, 2));
  } else if (command === "check") {
    const file = args[1];
    const ast = parse(lex(read(file)));
    const result = check(ast);
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  } else if (command === "build") {
    const file = args[1];
    const target = readOption(args, "--target") || "web";
    const outDir = readOption(args, "--out") || "dist";

    const ast = parse(lex(read(file)));
    const result = check(ast);

    if (!result.ok) {
      for (const error of result.errors) {
        console.error(`${error.line}:${error.column} ${error.message}`);
      }
      process.exit(1);
    }

    let emitted;

    if (target === "web") emitted = emitWeb(ast, outDir);
    else if (target === "node") emitted = emitNodeApi(ast, outDir);
    else if (target === "python") emitted = emitPython(ast, outDir);
    else throw new Error(`Unknown target '${target}'`);

    console.log(`Built ${file} -> ${path.resolve(outDir)}`);
    console.log(`Files: ${emitted.files.join(", ")}`);
  } else if (command === "new") {
    createNew(args[1], args[2]);
  } else {
    throw new Error(`Unknown command '${command}'`);
  }
} catch (error) {
  console.error("Plain error:", error.message);
  process.exit(1);
}

function read(file) {
  if (!file) throw new Error("Missing file path");
  return fs.readFileSync(file, "utf8");
}

function readOption(args, name) {
  const index = args.indexOf(name);
  if (index === -1) return null;
  return args[index + 1] ?? null;
}

function createNew(type, name) {
  if (!type || !name) throw new Error("Usage: plain new <website|api|app|program> <name>");

  fs.mkdirSync(name, { recursive: true });

  const title = pascal(name);

  const templates = {
    website: `website ${title}:\n    page Home:\n        title "Welcome to ${title}"\n        text "Built with Plain."\n`,
    api: `api ${title}:\n    route GET /:\n        return "Hello from ${title}"\n`,
    app: `app ${title}:\n    screen Home:\n        title "${title}"\n        text "Built with Plain."\n`,
    program: `program ${title}:\n    print "Hello from ${title}"\n`
  };

  if (!templates[type]) throw new Error(`Unknown template '${type}'`);

  fs.writeFileSync(path.join(name, "main.plain"), templates[type]);
  fs.writeFileSync(path.join(name, "plain.toml"), `name = "${name}"\ntarget = "${type}"\nentry = "main.plain"\n`);

  console.log(`Created ${type} project: ${name}`);
}

function pascal(value) {
  return String(value).split(/[^A-Za-z0-9]/).filter(Boolean).map(part => part[0].toUpperCase() + part.slice(1)).join("");
}

function help() {
  console.log(`Plain CLI

Usage:
  plain new <website|api|app|program> <name>
  plain tokens <file>
  plain ast <file>
  plain check <file>
  plain build <file> --target <web|node|python> [--out dist]

Examples:
  node packages/compiler/src/cli/plain.js build examples/website.plain --target web
  node packages/compiler/src/cli/plain.js build examples/api.plain --target node
`);
}
