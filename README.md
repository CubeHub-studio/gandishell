# GandiShell

A draggable command terminal and custom command system for Gandi IDE.

## Install in Gandi

Load this extension using its GitHub Pages URL:

`https://cubehub-studio.github.io/gandishell/extension.js`

## Terminal

- Click **Show terminal** or use the **show terminal** block to open it.
- Drag the terminal by its title bar to reposition it.
- Use **move terminal to x [X] y [Y]** to set its top-left position in screen pixels.
- Drag the resize grip in the bottom-right corner to resize it.
- Use **resize terminal to width [WIDTH] height [HEIGHT]** to set its dimensions in pixels. Width is limited to 280–1600 and height to 180–1200 pixels.
- Click **Hide** or use **hide terminal** to close it.
- Enter commands in the input at the bottom and press Enter.

## Create custom commands

Use **create command [NAME] description [DESCRIPTION]** to register a command. Both fields are required. Command names are case-insensitive and may contain letters, numbers, hyphens, and underscores. Use **remove command [NAME]** to unregister a custom command; its name is no longer listed by `help` and typing it returns “Command not found.”

Then use the **when a created command is entered** hat to define what happens when any registered command is entered. Inside that script:

- **current command name** reports which registered command was entered.
- **current command arguments** reports the text after the command name.
- **argument [NUMBER]** returns an individual argument from the most recently executed terminal command. Argument numbering starts at 1; a missing argument returns an empty value. Quoted text counts as one argument.
- **print [TEXT] in [COLOR] to terminal** displays a response using the selected terminal color.

Example setup:

```text
create command greet description Displays a greeting
```

Then make a script:

```text
when a created command is entered
if <(current command name) = [greet]> then
  print (join [Hello! ] (current command arguments)) to terminal
end
```

Typing `greet Skye` in the terminal triggers the hat; the script can respond with `Hello! Skye`.

The custom-command hat runs for every registered custom command. Use the **current command name** reporter to choose which command's behavior to run.

## Built-in commands

| Command | Purpose |
| --- | --- |
| `help` | List built-in and registered commands |
| `echo <text>` | Print text |
| `clear` | Clear terminal output |
| `version` | Show version |
| `time` | Show the current local time |
| `date` | Show the current local date |
| `history [count]` | Show recent commands, optionally limited to the last count |
| `set <name> <value>` | Store a shell variable |
| `get <name>` | Read a shell variable |
| `vars` | List shell variables |
| `unset <name>` | Delete one shell variable |
| `clearvars` | Delete all shell variables |
| `calc <expression>` | Calculate arithmetic with parentheses, +, -, *, /, %, and ^ |
| `upper <text>` / `lower <text>` | Change text case |
| `reverse <text>` | Reverse text |
| `length <text>` | Count characters |
| `random [min] [max]` | Generate a random whole number (default range 0–100) |
| `whoami` | Show the simulated shell username |
| `uptime` | Show time since this terminal instance started |
| `pwd` | Show the simulated working directory |
| `colors` | List supported output colors |
| `cls` | Alias for `clear` |
| `help <command>` | Show help for one command |

## Limitations

- GandiShell is a simulated shell; it does not execute Windows, Linux, or other operating-system commands.
- It cannot access arbitrary files on your computer.
- Custom command registrations and shell variables are held in memory and reset when the project reloads.
- The terminal retains at most 2,000 output lines to prevent unbounded memory growth.
- `calc` uses a built-in arithmetic parser; it does not evaluate JavaScript or run arbitrary code.
- `pwd` and `whoami` return simulated GandiShell values, not your computer account or actual filesystem path.
- Custom command scripts are triggered through Gandi's extension runtime. The extension does not synchronously wait for those scripts to finish before displaying the initial "Running custom command" line.


## Terminal output blocks

- **amount of output lines** reports the current number of lines in the terminal output, including command prompts and blank lines.
- **insert [TEXT] at [LINE] in output** replaces the contents of the specified 1-based line. If the line number is beyond the current output, the text is appended. Multi-line text replaces that line with multiple lines.
- **print [TEXT] in [COLOR] to terminal** prints text using the selected color: white, cyan, magenta, blue, red, yellow, or green. The extension applies the selected color to both the output row and its text wrapper, including the WebKit text-fill property used by some editor themes. The color dropdown defaults to white.

## Install packages with blocks

The **install plugin from [SOURCE] [VALUE]** command block installs a package without typing a terminal command.

- Choose **default library** and enter a package ID such as `textkit`.
- Choose **URL** and enter a direct URL ending in `registry.json`.

The block reports installation progress and success or failure in the terminal. The same package trust and CORS requirements as terminal-based installation apply.

## Plugin packages

GandiShell v1.1.0 includes a package manager for adding terminal commands from JavaScript packages.

### Commands

| Command | Purpose |
| --- | --- |
| `plugin install <package-id>` | Install from `/packages/<id>/registry.json` in the built-in library |
| `plugin install -e <registry.json URL>` | Install using a direct URL to a package registry |
| `plugin purge <package-id>` | Uninstall a package and remove its commands |
| `plugin upgrade <package-id>` | Re-fetch and reinstall one package |
| `plugin update` | Re-fetch and reinstall all installed packages |

The `-e` flag is only for `install`. Its URL must point to the package's `registry.json`, not `main.js`. For external hosts, both the registry and its `main.js` must allow browser cross-origin (CORS) requests from the Gandi IDE page.

### Package layout

```text
/packages/
  hello/
    registry.json
    main.js
```

### Package registry format

```json
{
  "name": "An example!",
  "desc": "This is an example!",
  "id": "example",
  "dependencies": ["example2", "example3"],
  "urldependencies": ["https://example.org/example4/registry.json"],
  "main": "main.js",
  "version": "1.0.0"
}
```

- `name`, `id`, and `main` are required. `desc` and `version` are optional.
- `dependencies` is an optional JSON array of package IDs, resolved from the built-in `/packages/<id>/registry.json` library.
- `urldependencies` is an optional JSON array of URLs to other package `registry.json` files. Relative URLs resolve against the current registry URL.
- `main` is the package entry-point JavaScript file, resolved relative to the registry URL.
- Dependencies install recursively; one operation is limited to 25 distinct packages.

### Package JavaScript API

The package's `main.js` receives an `api` object. Example:

```js
api.registerCommand("hello", "Print a greeting", (args) => {
  return "Hello, " + (args.join(" ") || "world") + "!";
});
```

Handlers receive an array of parsed arguments and may return a value or a promise. Available methods/properties:

- `api.registerCommand(name, description, handler)`
- `api.unregisterCommand(name)`
- `api.registerBlock(opcode, definition, handler)`
- `api.unregisterBlock(opcode)`
- `api.print(text, color)`
- `api.get(name)` and `api.set(name, value)`
- `api.package` and `api.version`

#### Registering Gandi blocks

Plugins can add real blocks to the GandiShell extension category. Use `registerBlock` from `main.js`:

```js
api.registerBlock("greeting", {
  blockType: "reporter",
  text: "plugin greeting for [NAME]",
  arguments: {
    NAME: { type: "string", defaultValue: "world" }
  }
}, (args) => {
  return "Hello, " + args.NAME + "!";
});
```

Supported `blockType` values are `command`, `reporter`, and `boolean`. The definition uses the normal Scratch/Gandi block format (`text` and optional `arguments`). The handler receives the block's argument object, plus the Gandi utility object and plugin API as its second and third parameters. Reporter handlers return a value; boolean handlers return `true` or `false`; command handlers perform an action.

Block opcodes are namespaced by package ID, so different packages can use the same local opcode. GandiShell refreshes its dynamic block list after installation and removes a package's blocks when that package is purged. Blocks are restored when saved plugins are loaded again.

Plugin commands are included in `help`; use `help <command>` to see an individual plugin command's description.

Installed package records are saved in browser storage and restored when GandiShell starts. Purging a package does not automatically purge its dependencies.

**Security:** package `main.js` files execute as JavaScript in the Gandi IDE page context, not in an isolated sandbox. Only install packages from sources you trust.


## Android Simulator package

Install the built-in package with:

```text
plugin install android-sim
```

Then launch the simulated phone in a separate browser window:

```text
android
```

Commands:

- `android` — open or focus the simulator window.
- `android-home` — return the simulator to its home screen.
- `android-close` — close the simulator window.

The package also adds three GandiShell blocks: **launch Android simulator**, **close Android simulator**, and **Android simulator is open?**

The simulated interface includes a home screen, app drawer, quick settings, and demo Settings, Calculator, Notes, Files, Phone, Messages, Camera, and About apps. Notes are saved in the simulator window's browser storage. Other apps are demonstrations; they do not access device hardware, make calls, send messages, or read files from your computer.

The simulator opens a separate browser popup. If the browser blocks it, allow pop-ups for the Gandi IDE page and run `android` again. This is a browser-based Android-style simulation, not the Android operating system, and it cannot install Android APK files or run Android apps.
