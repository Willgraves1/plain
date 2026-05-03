const topLevelAllowed = new Set([
  "website",
  "app",
  "api",
  "program",
  "library",
  "database",
  "fullstack"
]);

const childRules = {
  website: new Set(["page", "component", "style", "database", "api"]),
  app: new Set(["screen", "component", "database", "service", "style"]),
  api: new Set(["route", "database", "use", "middleware"]),
  program: new Set(["ask", "print", "let", "const", "for", "if", "while", "function", "use"]),
  database: new Set(["table"]),
  page: new Set(["title", "text", "section", "box", "row", "column", "grid", "button", "form", "image", "component", "list", "on"]),
  screen: new Set(["title", "text", "section", "box", "row", "column", "grid", "button", "form", "image", "component", "list", "on"]),
  form: new Set(["input", "button", "text", "validate"]),
  table: new Set(["text", "number", "email", "date", "boolean", "id", "field"])
};

export function check(ast) {
  const errors = [];

  for (const node of ast.body) {
    if (!topLevelAllowed.has(node.name)) {
      errors.push(error(node, `Unknown top-level block '${node.name}'`));
    }
    checkChildren(node, errors);
  }

  return {
    ok: errors.length === 0,
    errors
  };
}

function checkChildren(node, errors) {
  const allowed = childRules[node.name];

  if (allowed) {
    for (const child of node.children) {
      if (!allowed.has(child.name) && !isGenericStatement(child.name)) {
        errors.push(error(child, `'${child.name}' is unusual inside '${node.name}'`));
      }
      checkChildren(child, errors);
    }
  } else {
    for (const child of node.children) checkChildren(child, errors);
  }
}

function isGenericStatement(name) {
  return [
    "if", "else", "for", "while", "let", "const", "return", "show", "go", "save",
    "submit", "validate", "send", "fetch", "log", "print", "try", "catch", "finally"
  ].includes(name);
}

function error(node, message) {
  return {
    message,
    line: node.loc?.line ?? 0,
    column: node.loc?.column ?? 0
  };
}
