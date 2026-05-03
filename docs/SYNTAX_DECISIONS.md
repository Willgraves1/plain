# Syntax Decisions

## Indentation

Use indentation because it removes visual noise.

## Colons

Blocks end with `:`.

```plain
page Home:
    title "Hello"
```

## Beginner commands

Plain supports command-like statements:

```plain
show "Hello"
go to Home
save task
```

## Advanced expressions

Plain also supports normal expressions:

```plain
let total = price + tax
```

## Avoid too much English

Do not allow vague natural language.

Bad:

```plain
make the site nice and add some stuff
```

Good:

```plain
section Hero:
    title "Welcome"
    button "Start":
        go to Signup
```
