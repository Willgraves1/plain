# Compilation Targets

## Web target

Input:

```plain
website MySite:
    page Home:
        title "Hello"
```

Output:

- HTML
- CSS
- JavaScript
- Optional framework output later

## API target

Input:

```plain
api MyAPI:
    route GET /users:
        return users.all
```

Output:

- Node/Bun/Deno server
- Express/Hono/Fastify adapter

## Python target

Input:

```plain
program Report:
    data = file.read "sales.csv"
    print data
```

Output:

- Python script
- Useful for automation/data tasks

## SQL target

Input:

```plain
database:
    table users:
        name text
        email email unique
```

Output:

- SQL migrations

## App target

Output choices:

- Flutter
- React Native
- Swift/Kotlin split later

## Desktop target

Output choices:

- Tauri
- Electron
- Native later
