# GandiShell command reference

GandiShell is a simulated command environment. Commands are parsed by the extension and do not run in the host operating system.

## Syntax

Arguments may be unquoted, single-quoted, or double-quoted.

```text
echo Hello from GandiShell
echo "This is one argument"
set projectName "My Gandi project"
get projectName
```

## Commands

- `help` — display the command list.
- `echo <text>` — return the supplied text.
- `clear` — clear the saved output.
- `version` — display the extension version.
- `time` — display the browser's local date and time.
- `history` — display up to the 100 most recent commands.
- `set <name> <value>` — create or replace a shell variable.
- `get <name>` — display a shell variable.
- `vars` — list all shell variables.

Unknown commands return an error message instead of being executed.
