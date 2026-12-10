# GandiShell command reference

GandiShell is a simulated command environment. It parses submitted lines itself; it does not execute commands in the host operating system.

## Terminal blocks

- **Show terminal** — open the terminal panel.
- **Hide terminal** — hide the terminal panel.
- **when terminal input received** — event hat triggered for each non-empty submitted line.
- **last input** — returns the exact most recently submitted line.
- **run terminal command [COMMAND]** — submit a command through the same parser and trigger the input hat.
- **terminal output** — returns the latest command result.
- **clear terminal output** — clear the visible output and command history.

## Commands

- `help` — display the command list.
- `echo <text>` — print the supplied text.
- `clear` — clear terminal output.
- `version` — display the extension version.
- `time` — display the browser's local date and time.
- `history` — display recent commands.
- `set <name> <value>` — create or replace a shell variable.
- `get <name>` — display a shell variable.
- `vars` — list all shell variables.

Arguments may be unquoted, single-quoted, or double-quoted. Unknown commands are handled by GandiShell and return a "Command not found" response.
