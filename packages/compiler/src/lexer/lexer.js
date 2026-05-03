import { TokenType } from "./tokenTypes.js";

function token(type, value, line, column) {
  return { type, value, line, column };
}

export function lex(source) {
  const tokens = [];
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const indentStack = [0];

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const raw = lines[lineIndex];
    const lineNo = lineIndex + 1;

    if (!raw.trim() || raw.trim().startsWith("#")) continue;

    const indent = raw.match(/^ */)[0].length;
    const currentIndent = indentStack[indentStack.length - 1];

    if (indent > currentIndent) {
      indentStack.push(indent);
      tokens.push(token(TokenType.INDENT, null, lineNo, 1));
    }

    while (indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      tokens.push(token(TokenType.DEDENT, null, lineNo, 1));
    }

    const line = raw.trim();
    let i = 0;

    while (i < line.length) {
      const ch = line[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (ch === "#") break;

      if (ch === ":") {
        tokens.push(token(TokenType.COLON, ch, lineNo, i + 1));
        i++;
        continue;
      }

      if (ch === ",") {
        tokens.push(token(TokenType.COMMA, ch, lineNo, i + 1));
        i++;
        continue;
      }

      if (ch === ".") {
        tokens.push(token(TokenType.DOT, ch, lineNo, i + 1));
        i++;
        continue;
      }

      if (ch === "=") {
        tokens.push(token(TokenType.EQUALS, ch, lineNo, i + 1));
        i++;
        continue;
      }

      if (ch === '"' || ch === "'") {
        const quote = ch;
        let value = "";
        const start = i + 1;
        i++;

        while (i < line.length && line[i] !== quote) {
          if (line[i] === "\\" && i + 1 < line.length) {
            const next = line[i + 1];
            const escapes = { n: "\n", t: "\t", r: "\r", '"': '"', "'": "'", "\\": "\\" };
            value += escapes[next] ?? next;
            i += 2;
          } else {
            value += line[i];
            i++;
          }
        }

        if (line[i] !== quote) throw new Error(`Unterminated string at ${lineNo}:${start}`);
        i++;
        tokens.push(token(TokenType.STRING, value, lineNo, start));
        continue;
      }

      if (/[0-9]/.test(ch)) {
        let value = "";
        const start = i + 1;

        while (i < line.length && /[0-9_]/.test(line[i])) {
          value += line[i++];
        }

        if (line[i] === "." && /[0-9]/.test(line[i + 1])) {
          value += line[i++];
          while (i < line.length && /[0-9_]/.test(line[i])) value += line[i++];
        }

        tokens.push(token(TokenType.NUMBER, value.replaceAll("_", ""), lineNo, start));
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        let value = "";
        const start = i + 1;

        while (i < line.length && /[A-Za-z0-9_\-/]/.test(line[i])) {
          value += line[i++];
        }

        tokens.push(token(TokenType.NAME, value, lineNo, start));
        continue;
      }

      if ("()[]{}+-*/<>!".includes(ch)) {
        tokens.push(token(TokenType.SYMBOL, ch, lineNo, i + 1));
        i++;
        continue;
      }

      throw new Error(`Unexpected character '${ch}' at ${lineNo}:${i + 1}`);
    }

    tokens.push(token(TokenType.NEWLINE, null, lineNo, line.length + 1));
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push(token(TokenType.DEDENT, null, lines.length, 1));
  }

  tokens.push(token(TokenType.EOF, null, lines.length + 1, 1));
  return tokens;
}
