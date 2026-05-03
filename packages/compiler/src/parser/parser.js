import { TokenType } from "../lexer/tokenTypes.js";
import { Program, Statement, Arg } from "../ast/nodes.js";

export function parse(tokens) {
  let pos = 0;

  function peek(offset = 0) {
    return tokens[pos + offset];
  }

  function at(type) {
    return peek().type === type;
  }

  function advance() {
    return tokens[pos++];
  }

  function match(type) {
    if (at(type)) return advance();
    return null;
  }

  function expect(type, message) {
    if (!at(type)) {
      const t = peek();
      throw new Error(`${message}. Found ${t.type} at ${t.line}:${t.column}`);
    }
    return advance();
  }

  function skipNewlines() {
    while (at(TokenType.NEWLINE)) advance();
  }

  function parseArg() {
    const t = advance();
    if (t.type === TokenType.STRING) return Arg("string", t.value, loc(t));
    if (t.type === TokenType.NUMBER) return Arg("number", Number(t.value), loc(t));
    if (t.type === TokenType.NAME) return Arg("name", t.value, loc(t));
    if (t.type === TokenType.SYMBOL) return Arg("symbol", t.value, loc(t));
    if (t.type === TokenType.DOT) return Arg("symbol", ".", loc(t));
    if (t.type === TokenType.COMMA) return Arg("symbol", ",", loc(t));
    if (t.type === TokenType.EQUALS) return Arg("symbol", "=", loc(t));
    throw new Error(`Unexpected argument token ${t.type} at ${t.line}:${t.column}`);
  }

  function parseStatement() {
    skipNewlines();

    if (at(TokenType.EOF) || at(TokenType.DEDENT)) return null;

    const first = expect(TokenType.NAME, "Expected statement name");
    const args = [];

    while (
      !at(TokenType.NEWLINE) &&
      !at(TokenType.COLON) &&
      !at(TokenType.EOF)
    ) {
      args.push(parseArg());
    }

    const children = [];

    if (match(TokenType.COLON)) {
      expect(TokenType.NEWLINE, "Expected newline after ':'");
      expect(TokenType.INDENT, "Expected indentation after block");

      while (!at(TokenType.DEDENT) && !at(TokenType.EOF)) {
        const child = parseStatement();
        if (child) children.push(child);
        skipNewlines();
      }

      expect(TokenType.DEDENT, "Expected dedent");
    } else {
      match(TokenType.NEWLINE);
    }

    return Statement(first.value, args, children, loc(first));
  }

  const body = [];

  while (!at(TokenType.EOF)) {
    const statement = parseStatement();
    if (statement) body.push(statement);
    skipNewlines();
  }

  return Program(body);
}

function loc(t) {
  return { line: t.line, column: t.column };
}
