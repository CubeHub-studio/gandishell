# GandiShell block and command reference

## Terminal controls

- **Show terminal** — open the terminal panel.
- **show terminal** — open the terminal panel from a script.
- **hide terminal** — hide the terminal panel.
- Drag the title bar to move the terminal.

## Custom commands

### Create a command

**create command [NAME] description [DESCRIPTION]**

Registers a command name and its help description. Both values must be non-empty. Names are case-insensitive and may contain letters, numbers, hyphens, and underscores.

### Define command behavior

**when a created command is entered**

This hat runs when any registered custom command is entered. Use the reporters below to determine which command was invoked and what arguments were supplied.

- **current command name** — name of the invoked command.
- **current command arguments** — everything typed after the command name.
- **print [TEXT] to terminal** — append a response to the terminal output.

Example:

```text
create command greet description Displays a greeting

when a created command is entered
if <(current command name) = [greet]> then
  print (join [Hello! ] (current command arguments)) to terminal
end
```

Entering `greet world` runs the hat and prints `Hello! world`.

## Built-in commands

- `help` — list built-in and registered commands.
- `echo <text>` — print text.
- `clear` — clear terminal output.
- `version` — display the extension version.
- `time` — display local date and time.
- `history` — display recent commands.
- `set <name> <value>` — store a shell variable.
- `get <name>` — read a shell variable.
- `vars` — list shell variables.

Custom command registrations are kept in memory and reset when the project reloads.
