(function (Scratch) {
  "use strict";

  const { BlockType, ArgumentType, extensions } = Scratch;
  const VERSION = "0.1.0";

  class GandiShell {
    constructor() {
      this.lastOutput = "";
      this.history = [];
      this.variables = Object.create(null);
    }

    getInfo() {
      return {
        id: "gandiShell",
        name: "GandiShell",
        color1: "#26364A",
        color2: "#172333",
        color3: "#101923",
        blocks: [
          {
            blockType: BlockType.BUTTON,
            text: "Open GandiShell",
            onClick: () => this.openTerminal()
          },
          "---",
          {
            opcode: "runCommand",
            blockType: BlockType.COMMAND,
            text: "run terminal command [COMMAND]",
            arguments: {
              COMMAND: {
                type: ArgumentType.STRING,
                defaultValue: "help"
              }
            }
          },
          {
            opcode: "getOutput",
            blockType: BlockType.REPORTER,
            text: "terminal output"
          },
          {
            opcode: "clearOutput",
            blockType: BlockType.COMMAND,
            text: "clear terminal output"
          },
          {
            opcode: "getVersion",
            blockType: BlockType.REPORTER,
            text: "GandiShell version"
          }
        ]
      };
    }

    openTerminal() {
      if (typeof prompt !== "function" || typeof alert !== "function") {
        this.lastOutput = "This environment does not provide terminal dialogs.";
        return;
      }

      const command = prompt(
        "GandiShell " + VERSION + "\nEnter a command (type help for commands):",
        "help"
      );

      if (command === null) return;

      const output = this.execute(command);
      if (command.trim().toLowerCase() !== "clear") {
        alert(output || "(no output)");
      }
    }

    runCommand(args) {
      this.lastOutput = this.execute(args.COMMAND);
    }

    getOutput() {
      return this.lastOutput;
    }

    clearOutput() {
      this.lastOutput = "";
      this.history = [];
    }

    getVersion() {
      return VERSION;
    }

    execute(input) {
      const raw = String(input == null ? "" : input).trim();
      if (!raw) return "";

      this.history.push(raw);
      if (this.history.length > 100) this.history.shift();

      const parts = this.tokenize(raw);
      const command = (parts.shift() || "").toLowerCase();
      const args = parts;

      switch (command) {
        case "help":
          return [
            "GandiShell " + VERSION + " — available commands",
            "help                 Show this help",
            "echo <text>          Print text",
            "clear                Clear stored terminal output",
            "version              Show GandiShell version",
            "time                 Show the current local time",
            "history              Show recent commands",
            "set <name> <value>   Store a shell variable",
            "get <name>           Read a shell variable",
            "vars                 List shell variables"
          ].join("\n");

        case "echo":
          return args.join(" ");

        case "clear":
          this.lastOutput = "";
          return "";

        case "version":
          return "GandiShell " + VERSION;

        case "time":
          return new Date().toLocaleString();

        case "history":
          return this.history.length
            ? this.history.map((item, index) => (index + 1) + "  " + item).join("\n")
            : "No command history.";

        case "set": {
          const name = args.shift();
          if (!name) return "Usage: set <name> <value>";
          this.variables[name] = args.join(" ");
          return name + " = " + this.variables[name];
        }

        case "get": {
          const name = args[0];
          if (!name) return "Usage: get <name>";
          return Object.prototype.hasOwnProperty.call(this.variables, name)
            ? String(this.variables[name])
            : "Variable not found: " + name;
        }

        case "vars": {
          const names = Object.keys(this.variables);
          return names.length
            ? names.map((name) => name + " = " + this.variables[name]).join("\n")
            : "No shell variables are set.";
        }

        default:
          return "Unknown command: " + command + "\nType help to see available commands.";
      }
    }

    tokenize(input) {
      const tokens = [];
      const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
      let match;

      while ((match = pattern.exec(input)) !== null) {
        tokens.push(match[1] !== undefined
          ? match[1]
          : match[2] !== undefined
            ? match[2]
            : match[3]);
      }

      return tokens;
    }
  }

  extensions.register(new GandiShell());
})(Scratch);
