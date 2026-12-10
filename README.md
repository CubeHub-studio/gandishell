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
