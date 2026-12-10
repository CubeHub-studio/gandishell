# GandiShell

A command interpreter and in-project terminal panel for Gandi IDE.

## Install in Gandi

1. Open a project in Gandi IDE.
2. Open **Extensions** and choose the custom extension option.
3. Load this URL:

   `https://raw.githubusercontent.com/CubeHub-studio/gandishell/main/extension.js`

4. The **GandiShell** category should appear.

## Use

Click **Show terminal** in the extension category, or run the **show terminal** block. Enter a command in the panel and press Enter. Use **Hide terminal** to close the panel; the **Show terminal** block opens it again.

The **when terminal input received** hat runs whenever a non-empty line is submitted in the terminal or through the **run terminal command** block. The **last input** reporter returns the exact submitted line.

## Commands

| Command | Purpose |
| --- | --- |
| `help` | List commands |
| `echo <text>` | Print text |
| `clear` | Clear terminal output |
| `version` | Show version |
| `time` | Show local date and time |
| `history` | Show recent commands |
| `set <name> <value>` | Store a shell variable |
| `get <name>` | Read a shell variable |
| `vars` | List shell variables |

GandiShell has its own command parser. It handles every submitted line itself and displays a clear "Command not found" message for commands it does not implement. It does not pass unknown commands to the host operating system.

## Limitations

- This is a simulated shell inside Gandi, not a Windows, Linux, or operating-system terminal.
- It cannot execute system commands or access arbitrary files on your computer.
- Variables and history are stored in the extension instance and reset when the project is reloaded.
- The terminal panel requires the extension environment to permit page UI access. If Gandi loads the extension in a restricted sandbox, the panel may be unavailable.

## Development

The extension is self-contained in `extension.js` and has no external package dependencies.
