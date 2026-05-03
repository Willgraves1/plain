export function emitSql(ast) {
  const db = ast.body.find(n => n.name === "database") || findNested(ast, "database");
  if (!db) return "";

  const tables = db.children.filter(n => n.name === "table");

  return tables.map(table => {
    const tableName = firstName(table);
    const fields = table.children.map(field => {
      const fieldName = firstName(field);
      return `  ${fieldName} ${sqlType(field.name)}`;
    });

    return `CREATE TABLE IF NOT EXISTS ${tableName} (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n${fields.join(",\n")}\n);`;
  }).join("\n\n");
}

function sqlType(type) {
  switch (type) {
    case "text":
    case "email":
      return "TEXT";
    case "number":
      return "REAL";
    case "date":
      return "TEXT";
    case "boolean":
      return "INTEGER";
    default:
      return "TEXT";
  }
}

function firstName(node) {
  return node.args?.find(a => a.type === "name" || a.type === "string")?.value ?? "";
}

function findNested(ast, name) {
  const stack = [...ast.body];
  while (stack.length) {
    const n = stack.shift();
    if (n.name === name) return n;
    stack.push(...(n.children ?? []));
  }
  return null;
}
