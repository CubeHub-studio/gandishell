(function (Scratch) {
  "use strict";

  const { BlockType, ArgumentType, extensions } = Scratch;
  const VERSION = "0.2.0";

  class GandiShell {
    constructor() {
      this.lastOutput = "";
      this.lastInput = "";
      this.history = [];
      this.variables = Object.create(null);
      this.panel = null;
      this.outputElement = null;
      this.inputElement = null;
      this.styleElement = null;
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
            text: "Show terminal",
            onClick: () => this.showTerminal()
          },
          "---",
          {
            opcode: "whenTerminalInputReceived",
            blockType: BlockType.HAT,
            text: "when terminal input received"
          },
          {
            opcode: "lastInput",
            blockType: BlockType.REPORTER,
            text: "last input"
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
            opcode: "showTerminalBlock",
            blockType: BlockType.COMMAND,
            text: "show terminal"
          },
          {
            opcode: "hideTerminalBlock",
            blockType: BlockType.COMMAND,
            text: "hide terminal"
          },
          {
            opcode: "getVersion",
            blockType: BlockType.REPORTER,
            text: "GandiShell version"
          }
        ]
      };
    }

    whenTerminalInputReceived() {
      // Event hat. Triggered by startHats when a line is submitted.
    }

    lastInput() {
      return this.lastInput;
    }

    runCommand(args) {
      const input = String(args.COMMAND == null ? "" : args.COMMAND);
      this.lastInput = input;
      this.fireInputHat();
      this.lastOutput = this.execute(input);
      this.writeOutput("$ " + input + (this.lastOutput ? "\n" + this.lastOutput : ""));
    }

    getOutput() {
      return this.lastOutput;
    }

    clearOutput() {
      this.lastOutput = "";
      this.history = [];
      if (this.outputElement) this.outputElement.textContent = "";
    }

    showTerminalBlock() {
      this.showTerminal();
    }

    hideTerminalBlock() {
      this.hideTerminal();
    }

    getVersion() {
      return VERSION;
    }

    showTerminal() {
      if (typeof document === "undefined" || !document.body) {
        this.lastOutput = "Terminal panel unavailable: this extension needs access to the page UI.";
        return;
      }

      this.createTerminal();
      this.panel.style.display = "flex";
      if (this.inputElement) this.inputElement.focus();
    }

    hideTerminal() {
      if (this.panel) this.panel.style.display = "none";
    }

    createTerminal() {
      if (this.panel) return;

      this.styleElement = document.createElement("style");
      this.styleElement.textContent = [
        ".gandishell-panel{position:fixed;right:18px;bottom:18px;width:min(560px,calc(100vw - 36px));height:min(390px,calc(100vh - 36px));z-index:2147483000;display:flex;flex-direction:column;background:#101923;color:#e8eef5;border:1px solid #52677f;border-radius:10px;box-shadow:0 12px 40px #0009;font:13px/1.45 ui-monospace,SFMono-Regular,Consolas,monospace;overflow:hidden}",
        ".gandishell-header{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:#26364a;border-bottom:1px solid #52677f;font-weight:700}",
        ".gandishell-close{border:0;border-radius:5px;background:#40546b;color:white;padding:4px 9px;cursor:pointer}",
        ".gandishell-output{flex:1;overflow:auto;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}",
        ".gandishell-form{display:flex;gap:8px;padding:10px;border-top:1px solid #34485d}",
        ".gandishell-prompt{color:#8fc7ff;align-self:center}",
        ".gandishell-input{min-width:0;flex:1;background:#172333;color:#fff;border:1px solid #52677f;border-radius:5px;padding:8px;font:inherit;outline:none}",
        ".gandishell-input:focus{border-color:#8fc7ff}"
      ].join("\n");
      document.head.appendChild(this.styleElement);

      this.panel = document.createElement("section");
      this.panel.className = "gandishell-panel";
      this.panel.setAttribute("aria-label", "GandiShell terminal");

      const header = document.createElement("div");
      header.className = "gandishell-header";

      const title = document.createElement("span");
      title.textContent = "GandiShell " + VERSION;

      const close = document.createElement("button");
      close.className = "gandishell-close";
      close.type = "button";
      close.textContent = "Hide";
      close.addEventListener("click", () => this.hideTerminal());

      header.appendChild(title);
      header.appendChild(close);

      this.outputElement = document.createElement("div");
      this.outputElement.className = "gandishell-output";
      this.outputElement.setAttribute("role", "log");
      this.outputElement.setAttribute("aria-live", "polite");
      this.outputElement.textContent = "GandiShell ready. Type help to see commands.\n";

      const form = document.createElement("form");
      form.className = "gandishell-form";

      const promptLabel = document.createElement("span");
      promptLabel.className = "gandishell-prompt";
      promptLabel.textContent = ">";

      this.inputElement = document.createElement("input");
      this.inputElement.className = "gandishell-input";
      this.inputElement.type = "text";
      this.inputElement.autocomplete = "off";
      this.inputElement.spellcheck = false;
      this.inputElement.setAttribute("aria-label", "Terminal command");
      this.inputElement.placeholder = "Enter a command…";

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const value = this.inputElement.value;
        if (!value.trim()) return;
        this.inputElement.value = "";
        this.submitInput(value);
      });

      form.appendChild(promptLabel);
      form.appendChild(this.inputElement);
      this.panel.appendChild(header);
      this.panel.appendChild(this.outputElement);
      this.panel.appendChild(form);
      document.body.appendChild(this.panel);
    }

    submitInput(input) {
      this.lastInput = String(input);
      this.fireInputHat();
      this.lastOutput = this.execute(this.lastInput);
      this.writeOutput("$ " + this.lastInput + (this.lastOutput ? "\n" + this.lastOutput : ""));
    }

    fireInputHat() {
      const runtime = Scratch.vm && Scratch.vm.runtime;
      if (runtime && typeof runtime.startHats === "function") {
        runtime.startHats("gandiShell_whenTerminalInputReceived");
      }
    }

    writeOutput(text) {
      if (!this.outputElement) return;
      const line = document.createElement("div");
      line.textContent = text;
      this.outputElement.appendChild(line);
      this.outputElement.scrollTop = this.outputElement.scrollHeight;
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
            "clear                Clear terminal output",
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
          this.clearOutput();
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
          return "Command not found: " + command + "\nType help to see available commands.";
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
