# GandiShell

A small command interpreter for Gandi IDE. GandiShell adds a terminal-style command system through Gandi extension blocks and a simple prompt-based terminal launcher.

## Install in Gandi

1. Open a project in Gandi IDE.
2. Open the **Extensions** tab and choose the custom extension option.
3. Load this file using its raw GitHub URL:

   `https://raw.githubusercontent.com/CubeHub-studio/gandishell/main/extension.js`

4. The **GandiShell** category should appear in the block palette.

## First run

Click **Open GandiShell** in the extension category and enter:

```text
help
```

You can also run commands from a script with **run terminal command [COMMAND]**, then read the result using **terminal output**.

## Included commands

| Command | Purpose |
| --- | --- |
| `help` | List available commands |
| `echo <text>` | Print text |
| `clear` | Clear stored terminal output |
| `version` | Show the extension version |
| `time` | Show the local date and time |
| `history` | Show recent commands |
| `set <name> <value>` | Store a shell variable |
| `get <name>` | Read a shell variable |
| `vars` | List shell variables |

## Current limitations

- This is a simulated shell inside Gandi, not Windows, Linux, or an operating-system terminal.
- It cannot execute system commands or access arbitrary files on your computer.
- Variables and command history are kept in the extension instance and are not persistent across project reloads.
- The first terminal interface uses browser prompt/alert dialogs. A dedicated terminal panel and virtual filesystem are planned for later versions.

## Development

The extension is currently self-contained in `extension.js` so Gandi can load it directly from a single URL. Keep the runtime dependency-free.
