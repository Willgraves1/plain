import fs from "node:fs";
import path from "node:path";

export function emitNodeApi(ast, outDir) {
  const api = ast.body.find(n => n.name === "api") || findNested(ast, "api");
  if (!api) throw new Error("No api block found.");

  fs.mkdirSync(outDir, { recursive: true });

  const routes = api.children.filter(n => n.name === "route");
  const server = generateServer(routes);

  fs.writeFileSync(path.join(outDir, "server.js"), server);
  fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({
    type: "module",
    scripts: { start: "node server.js" },
    dependencies: {}
  }, null, 2));

  return { files: ["server.js", "package.json"] };
}

function generateServer(routes) {
  const routeCode = routes.map(route => {
    const method = route.args[0]?.value || "GET";
    const url = route.args[1]?.value || "/";
    const returnNode = route.children.find(c => c.name === "return");
    const response = returnNode ? firstValue(returnNode) : "ok";

    return `if (method === "${method}" && path === "${url}") {
      return json(res, 200, ${JSON.stringify(response)});
    }`;
  }).join("\n\n    ");

  return `import http from "node:http";

const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const method = req.method;
  const path = url.pathname;

  try {
    ${routeCode}

    return json(res, 404, { error: "Not found" });
  } catch (error) {
    return json(res, 500, { error: error.message });
  }
});

server.listen(port, () => {
  console.log("Plain API running on http://localhost:" + port);
});

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}`;
}

function firstValue(node) {
  if (!node.args?.length) return "";
  return node.args.map(a => a.value).join(" ");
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
