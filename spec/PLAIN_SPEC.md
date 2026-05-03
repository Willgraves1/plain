# Plain Language Specification Draft

## 1. Design goals

Plain must be:

- Easy to read
- Easy to teach
- Hard to accidentally make messy
- Useful for real projects
- Capable of compiling to several targets
- Beginner-friendly first
- Advanced when needed

## 2. Non-goals

Plain does not initially replace:

- Kernel languages
- GPU shader languages
- Hardware description languages
- Hardcore game engine internals
- Real-time embedded firmware
- Safety-critical systems without formal certification

Plain may integrate with those ecosystems later.

## 3. File extension

```text
.plain
```

## 4. Project manifest

```toml
name = "my-project"
version = "0.1.0"
target = "website"
entry = "main.plain"
```

## 5. Top-level declarations

```plain
website MySite:
app MyApp:
api MyAPI:
program MyTool:
library MyLib:
database:
```

## 6. Blocks

Plain uses indentation:

```plain
page Home:
    title "Home"
    text "Hello"
```

## 7. Comments

```plain
# Comment
```

## 8. Values

```plain
"hello"       # string
42            # number
true          # boolean
false         # boolean
none          # null/none
[1, 2, 3]     # list
{name: "Will"} # object, advanced mode
```

## 9. Variables

```plain
let name = "Will"
let count = 10
```

## 10. Constants

```plain
const appName = "Plain"
```

## 11. Types

Types are optional at beginner level.

```plain
let name: Text = "Will"
let age: Number = 18
```

## 12. Functions

```plain
function greet(name):
    return "Hello " + name
```

Advanced:

```plain
function greet(name: Text) -> Text:
    return "Hello " + name
```

## 13. Conditions

```plain
if user exists:
    go to Dashboard
else:
    show "Please sign in"
```

## 14. Loops

```plain
for task in tasks:
    show task.title

while downloading:
    wait 1 second
```

## 15. Error handling

Beginner:

```plain
try:
    upload file
if error:
    show error.message
```

Advanced:

```plain
try:
    riskyOperation()
catch error:
    log error
finally:
    cleanup()
```

## 16. Imports

```plain
use ui
use data.database
use net.http
```

## 17. Components

```plain
component Card(title, body):
    box:
        title title
        text body
```

## 18. Events

```plain
button "Save":
    save task

on app starts:
    load settings

on submit LoginForm:
    auth.login(email.value, password.value)
```

## 19. Async

Plain hides async ceremony at beginner level.

```plain
data = fetch "https://example.com/api"
show data.title
```

Advanced explicit async:

```plain
async function loadData() -> Result:
    return await http.get(url)
```

## 20. Target model

Plain compiles to intermediate representation, then target emitters produce:

- Web: HTML/CSS/JS
- API: Node/Bun/Deno initially
- Python: scripts/data tools
- SQL: migrations
- App: Flutter/React Native/Swift/Kotlin later
- Desktop: Tauri/Electron later
- Native: future target
