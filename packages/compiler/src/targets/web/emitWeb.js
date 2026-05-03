import fs from "node:fs";
import path from "node:path";

export function emitWeb(ast, outDir) {
  const website = ast.body.find(n => n.name === "website") || findNested(ast, "website");
  if (!website) throw new Error("No website block found.");

  fs.mkdirSync(outDir, { recursive: true });

  const pages = website.children.filter(n => n.name === "page");
  if (!pages.length) throw new Error("Website needs at least one page.");

  const pageFiles = [];

  for (const page of pages) {
    const pageName = firstName(page) || "Home";
    const file = pageName.toLowerCase() === "home" ? "index.html" : `${slug(pageName)}.html`;
    const html = renderPage(website, page, pages);
    fs.writeFileSync(path.join(outDir, file), html);
    pageFiles.push(file);
  }

  fs.writeFileSync(path.join(outDir, "style.css"), defaultCss());
  fs.writeFileSync(path.join(outDir, "app.js"), defaultJs());

  return { files: [...pageFiles, "style.css", "app.js"] };
}

function renderPage(website, page, pages) {
  const title = firstName(page) || firstName(website) || "Plain Site";
  const nav = pages.map(p => {
    const name = firstName(p) || "Page";
    const href = name.toLowerCase() === "home" ? "index.html" : `${slug(name)}.html`;
    return `<a href="${href}">${escapeHtml(name)}</a>`;
  }).join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="./style.css">
</head>
<body>
  <nav>${nav}</nav>
  <main>
    ${page.children.map(renderNode).join("\n")}
  </main>
  <script src="./app.js"></script>
</body>
</html>`;
}

function renderNode(node) {
  const value = firstValue(node);

  switch (node.name) {
    case "title":
      return `<h1>${escapeHtml(value)}</h1>`;
    case "text":
      return `<p>${escapeHtml(value)}</p>`;
    case "image":
      return `<img src="${escapeHtml(value)}" alt="">`;
    case "section":
      return `<section>${node.children.map(renderNode).join("\n")}</section>`;
    case "box":
      return `<div class="box">${node.children.map(renderNode).join("\n")}</div>`;
    case "row":
      return `<div class="row">${node.children.map(renderNode).join("\n")}</div>`;
    case "column":
      return `<div class="column">${node.children.map(renderNode).join("\n")}</div>`;
    case "grid":
      return `<div class="grid">${node.children.map(renderNode).join("\n")}</div>`;
    case "button":
      return renderButton(node);
    case "form":
      return renderForm(node);
    case "input":
      return renderInput(node);
    default:
      return node.children.map(renderNode).join("\n");
  }
}

function renderButton(node) {
  const label = firstValue(node) || "Button";
  const show = node.children.find(c => c.name === "show");
  const go = node.children.find(c => c.name === "go");

  if (show) {
    return `<button onclick="Plain.show(${JSON.stringify(firstValue(show))})">${escapeHtml(label)}</button>`;
  }

  if (go) {
    const page = firstValue(go).replace(/^to\s+/, "");
    const href = page.toLowerCase() === "home" ? "index.html" : `${slug(page)}.html`;
    return `<a class="button" href="${href}">${escapeHtml(label)}</a>`;
  }

  return `<button>${escapeHtml(label)}</button>`;
}

function renderForm(node) {
  const name = firstName(node) || "Form";
  return `<form name="${escapeHtml(name)}" onsubmit="Plain.form(event)">
${node.children.map(renderNode).join("\n")}
</form>`;
}

function renderInput(node) {
  const name = firstName(node) || "input";
  const typeArg = node.args.find(a => a.type === "name" && a.value !== name);
  const type = typeArg?.value === "email" ? "email" : typeArg?.value === "date" ? "date" : "text";
  return `<label>${escapeHtml(name)}<input name="${escapeHtml(name)}" type="${type}"></label>`;
}

function firstValue(node) {
  if (!node.args?.length) return "";
  return node.args.map(a => a.value).join(" ");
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

function slug(value) {
  return String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function defaultCss() {
  return `:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #101114;
  background: #f5f6f8;
}

body {
  margin: 0;
}

nav {
  display: flex;
  gap: 16px;
  padding: 18px 28px;
  background: rgba(255,255,255,0.84);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(0,0,0,0.08);
  position: sticky;
  top: 0;
}

nav a {
  color: inherit;
  text-decoration: none;
  font-weight: 650;
}

main {
  max-width: 920px;
  margin: 48px auto;
  padding: 0 24px;
}

section, .box {
  background: white;
  border-radius: 24px;
  padding: 28px;
  margin: 20px 0;
  box-shadow: 0 18px 50px rgba(0,0,0,0.07);
}

h1 {
  font-size: clamp(40px, 7vw, 82px);
  letter-spacing: -0.06em;
  line-height: 0.95;
}

p {
  font-size: 20px;
  line-height: 1.55;
}

.button, button {
  display: inline-flex;
  border: 0;
  border-radius: 999px;
  padding: 13px 19px;
  font-weight: 750;
  background: #111;
  color: white;
  text-decoration: none;
  cursor: pointer;
}

label {
  display: grid;
  gap: 8px;
  margin: 12px 0;
  font-weight: 700;
}

input {
  border: 1px solid rgba(0,0,0,0.16);
  border-radius: 14px;
  padding: 13px 14px;
  font: inherit;
}

.row {
  display: flex;
  gap: 16px;
}

.column {
  display: grid;
  gap: 16px;
}

.grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}`;
}

function defaultJs() {
  return `window.Plain = {
  show(message) {
    alert(message);
  },
  form(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    console.log("Plain form submitted:", data);
    alert("Form submitted. Check console.");
  }
};`;
}
