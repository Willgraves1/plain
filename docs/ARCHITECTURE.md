# Architecture

## Compiler pipeline

```text
.plain source
    ↓
Lexer
    ↓
Parser
    ↓
AST
    ↓
Name resolver
    ↓
Type checker / semantic checker
    ↓
Plain IR
    ↓
Target emitter
    ↓
Generated project
```

## Why use an IR?

Because Plain should support several outputs without rewriting the whole compiler each time.

```text
AST = what user wrote
IR = what program means
Target = how this platform needs it
```

## Core packages

### compiler

Responsible for:

- Reading projects
- Parsing `.plain`
- Building AST
- Checking correctness
- Emitting target output

### runtime-web

Browser helpers:

- Events
- Navigation
- State
- Form handling
- Local storage

### runtime-node

Server helpers:

- Routing
- Request parsing
- JSON responses
- Environment variables
- Files
- Database adapters

### std

Plain standard library definitions.

### language-server

Editor integration:

- Syntax errors
- Autocomplete
- Go-to definition
- Formatting
- Hover docs
