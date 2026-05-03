# Plain Universal Language Platform

Plain is a proposed all-purpose, easy-first programming language for building:

- Websites
- Web apps
- Mobile apps
- Desktop apps
- APIs
- CLI tools
- Automation scripts
- Libraries
- Data tools
- AI wrappers
- Games/prototypes
- Business software

Plain is not trying to make every specialist language obsolete. It is trying to make everyday software development drastically easier.

## Core promise

```plain
website
app
api
program
library
database
component
screen
page
route
task
```

One language. Multiple targets.

## MVP priority

1. Plain source files
2. Lexer/parser/AST
3. Static checker
4. Web target
5. Node/API target
6. Package manager
7. Language server
8. App/Desktop targets
9. Native/runtime targets

## Repo structure

```text
packages/compiler       Main compiler
packages/runtime-web    Browser runtime helpers
packages/runtime-node   Server/runtime helpers
packages/std            Standard library drafts
packages/language-server Editor integration
templates               Starter projects
spec                    Language specification
rfcs                    Design decisions
examples                Example Plain projects
```

## Current state

This is a full architecture scaffold and implementation blueprint. It includes a basic compiler foundation but not a finished universal production compiler.
