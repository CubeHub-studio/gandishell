(function (Scratch) {
  "use strict";

  const { BlockType, ArgumentType, extensions } = Scratch;
  const VERSION = "1.3.0";

  class GandiShell {
    constructor() {
      this.lastOutput = "";
      this.outputLines = [];
      this.history = [];
      this.variables = Object.create(null);
      this.customCommands = Object.create(null);
      this.pluginCommands = Object.create(null);
      this.pluginBlocks = Object.create(null);
      this.installedPlugins = Object.create(null);
      this.pluginStorageKey = "gandiShell.installedPlugins.v1";
      this.restoreInstalledPlugins();
      this.currentCustomCommand = "";
      this.currentCustomArguments = "";
      this.lastCommandArguments = [];
      this.panel = null;
      this.outputElement = null;
      this.inputElement = null;
      this.styleElement = null;
      this.terminalWidth = 560;
      this.terminalHeight = 390;
      this.terminalX = null;
      this.terminalY = null;
      this.startedAt = Date.now();
    }

    getInfo() {
      return {
        isDynamic: true,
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
            opcode: "createCommand",
            blockType: BlockType.COMMAND,
            text: "create command [NAME] description [DESCRIPTION]",
            arguments: {
              NAME: { type: ArgumentType.STRING, defaultValue: "greet" },
              DESCRIPTION: { type: ArgumentType.STRING, defaultValue: "Displays a greeting" }
            }
          },
          {
            opcode: "removeCommand",
            blockType: BlockType.COMMAND,
            text: "remove command [NAME]",
            arguments: {
              NAME: { type: ArgumentType.STRING, defaultValue: "greet" }
            }
          },
          {
            opcode: "whenCustomCommand",
            blockType: BlockType.HAT,
            text: "when a created command is entered"
          },
          {
            opcode: "currentCommand",
            blockType: BlockType.REPORTER,
            text: "current command name"
          },
          {
            opcode: "currentArguments",
            blockType: BlockType.REPORTER,
            text: "current command arguments"
          },
          {
            opcode: "getArgument",
            blockType: BlockType.REPORTER,
            text: "argument [NUMBER]",
            arguments: {
              NUMBER: { type: ArgumentType.NUMBER, defaultValue: 1 }
            }
          },
          {
            opcode: "printToTerminal",
            blockType: BlockType.COMMAND,
            text: "print [TEXT] in [COLOR] to terminal",
            arguments: {
              TEXT: { type: ArgumentType.STRING, defaultValue: "Hello!" },
              COLOR: { type: ArgumentType.STRING, menu: "outputColors", defaultValue: "white" }
            }
          },
          {
            opcode: "outputLineCount",
            blockType: BlockType.REPORTER,
            text: "amount of output lines"
          },
          {
            opcode: "insertOutputLine",
            blockType: BlockType.COMMAND,
            text: "insert [TEXT] at [LINE] in output",
            arguments: {
              TEXT: { type: ArgumentType.STRING, defaultValue: "Inserted text" },
              LINE: { type: ArgumentType.NUMBER, defaultValue: 1 }
            }
          },
          "---",
          {
            opcode: "installPluginBlock",
            blockType: BlockType.COMMAND,
            text: "install plugin from [SOURCE] [VALUE]",
            arguments: {
              SOURCE: { type: ArgumentType.STRING, menu: "pluginSources", defaultValue: "library" },
              VALUE: { type: ArgumentType.STRING, defaultValue: "textkit" }
            }
          },
          {
            opcode: "runCommand",
            blockType: BlockType.COMMAND,
            text: "run terminal command [COMMAND]",
            arguments: {
              COMMAND: { type: ArgumentType.STRING, defaultValue: "help" }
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
            opcode: "moveTerminal",
            blockType: BlockType.COMMAND,
            text: "move terminal to x [X] y [Y]",
            arguments: {
              X: { type: ArgumentType.NUMBER, defaultValue: 40 },
              Y: { type: ArgumentType.NUMBER, defaultValue: 40 }
            }
          },
          {
            opcode: "resizeTerminal",
            blockType: BlockType.COMMAND,
            text: "resize terminal to width [WIDTH] height [HEIGHT]",
            arguments: {
              WIDTH: { type: ArgumentType.NUMBER, defaultValue: 560 },
              HEIGHT: { type: ArgumentType.NUMBER, defaultValue: 390 }
            }
          },
          {
            opcode: "getVersion",
            blockType: BlockType.REPORTER,
            text: "GandiShell version"
          },
          ...Object.values(this.pluginBlocks).map((item) => item.definition)
        ],
        menus: {
          pluginSources: {
            acceptReporters: false,
            items: [
              { text: "default library", value: "library" },
              { text: "URL", value: "url" }
            ]
          },
          outputColors: {
            acceptReporters: false,
            items: ["white", "cyan", "magenta", "blue", "red", "yellow", "green"]
          }
        }
      };
    }

    createCommand(args) {
      const name = String(args.NAME == null ? "" : args.NAME).trim().toLowerCase();
      const description = String(args.DESCRIPTION == null ? "" : args.DESCRIPTION).trim();
      if (!name || !description) {
        this.lastOutput = "A command name and description are both required.";
        this.writeOutput(this.lastOutput);
        return;
      }
      if (!/^[a-z0-9_-]+$/.test(name)) {
        this.lastOutput = "Command names can contain only letters, numbers, hyphens, and underscores.";
        this.writeOutput(this.lastOutput);
        return;
      }
      const reserved = ["help", "echo", "clear", "cls", "version", "time", "date", "history", "set", "get", "vars", "unset", "clearvars", "calc", "upper", "lower", "reverse", "length", "random", "whoami", "uptime", "pwd", "colors", "plugin"];
      if (reserved.includes(name)) {
        this.lastOutput = "That name is reserved for a built-in command: " + name;
        this.writeOutput(this.lastOutput);
        return;
      }
      this.customCommands[name] = description;
      this.lastOutput = "Created command: " + name + " — " + description;
      this.writeOutput(this.lastOutput);
    }

    removeCommand(args) {
      const name = String(args.NAME == null ? "" : args.NAME).trim().toLowerCase();
      if (!name) this.lastOutput = "A command name is required.";
      else if (!Object.prototype.hasOwnProperty.call(this.customCommands, name)) this.lastOutput = "Custom command not found: " + name;
      else {
        delete this.customCommands[name];
        this.lastOutput = "Removed command: " + name;
      }
      this.writeOutput(this.lastOutput);
    }

    whenCustomCommand() {}

    currentCommand() {
      return this.currentCustomCommand;
    }

    currentArguments() {
      return this.currentCustomArguments;
    }

    getArgument(args) {
      const index = Math.floor(Number(args.NUMBER));
      if (!Number.isFinite(index) || index < 1) return "";
      return this.lastCommandArguments[index - 1] ?? "";
    }

    printToTerminal(args) {
      const text = String(args.TEXT == null ? "" : args.TEXT);
      const color = String(args.COLOR || "white").toLowerCase();
      this.lastOutput = text;
      this.writeOutput(text, color);
    }

    outputLineCount() {
      return this.outputLines.length;
    }

    insertOutputLine(args) {
      const text = String(args.TEXT == null ? "" : args.TEXT);
      const requestedLine = Math.floor(Number(args.LINE));
      const lineNumber = Number.isFinite(requestedLine) ? Math.max(1, requestedLine) : 1;
      const replacements = text.split(/\r?\n/).map((line) => ({ text: line, color: "white" }));
      const index = lineNumber - 1;
      if (index < this.outputLines.length) {
        this.outputLines.splice(index, 1, ...replacements);
      } else {
        this.outputLines.push(...replacements);
      }
      if (this.outputLines.length > 2000) this.outputLines.splice(0, this.outputLines.length - 2000);
      this.lastOutput = text;
      this.renderOutput();
    }

    async installPluginBlock(args) {
      const source = String(args.SOURCE || "library").toLowerCase();
      const value = String(args.VALUE == null ? "" : args.VALUE).trim();
      let registryURL = "";
      if (!value) {
        this.lastOutput = "Enter a package ID or registry.json URL.";
        this.writeOutput(this.lastOutput, "red");
        return;
      }
      if (source === "library") {
        const id = value.toLowerCase();
        if (!/^[a-z0-9_-]+$/.test(id)) {
          this.lastOutput = "Invalid package ID. Use letters, numbers, hyphens, or underscores.";
          this.writeOutput(this.lastOutput, "red");
          return;
        }
        registryURL = this.getBuiltinPackageRegistry(id);
      } else if (source === "url") {
        registryURL = value;
      } else {
        this.lastOutput = "Unknown plugin source.";
        this.writeOutput(this.lastOutput, "red");
        return;
      }

      this.lastOutput = "Installing plugin from " + (source === "library" ? "the default library: " + value : registryURL);
      this.writeOutput(this.lastOutput, "cyan");
      try {
        const manifest = await this.installPackageFromRegistry(registryURL, new Set(), false);
        this.lastOutput = "Installed package: " + manifest.id + " (" + manifest.name + ")";
        this.writeOutput(this.lastOutput, "green");
      } catch (error) {
        this.lastOutput = "Plugin install failed: " + error.message;
        this.writeOutput(this.lastOutput, "red");
      }
    }

    runCommand(args) {
      this.submitInput(String(args.COMMAND == null ? "" : args.COMMAND));
    }

    getOutput() {
      return this.lastOutput;
    }

    clearOutput() {
      this.lastOutput = "";
      this.outputLines = [];
      this.renderOutput();
    }

    showTerminalBlock() {
      this.showTerminal();
    }

    hideTerminalBlock() {
      this.hideTerminal();
    }

    moveTerminal(args) {
      const x = Number(args.X), y = Number(args.Y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      this.terminalX = Math.max(0, Math.round(x));
      this.terminalY = Math.max(0, Math.round(y));
      this.applyTerminalGeometry();
    }

    resizeTerminal(args) {
      const width = Number(args.WIDTH), height = Number(args.HEIGHT);
      if (!Number.isFinite(width) || !Number.isFinite(height)) return;
      this.terminalWidth = Math.max(280, Math.min(1600, Math.round(width)));
      this.terminalHeight = Math.max(180, Math.min(1200, Math.round(height)));
      this.applyTerminalGeometry();
    }

    applyTerminalGeometry() {
      if (!this.panel) return;
      this.panel.style.width = Math.min(this.terminalWidth, Math.max(280, window.innerWidth)) + "px";
      this.panel.style.height = Math.min(this.terminalHeight, Math.max(180, window.innerHeight)) + "px";
      if (this.terminalX !== null) {
        this.panel.style.left = Math.min(this.terminalX, Math.max(0, window.innerWidth - this.panel.offsetWidth)) + "px";
        this.panel.style.right = "auto";
      }
      if (this.terminalY !== null) {
        this.panel.style.top = Math.min(this.terminalY, Math.max(0, window.innerHeight - this.panel.offsetHeight)) + "px";
        this.panel.style.bottom = "auto";
      }
    }

    getVersion() {
      return VERSION;
    }

    showTerminal() {
      if (typeof document === "undefined" || !document.body) {
        this.lastOutput = "Terminal panel unavailable in this extension environment.";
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
        ".gandishell-header{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:#26364a;border-bottom:1px solid #52677f;font-weight:700;cursor:move;user-select:none;touch-action:none}",
        ".gandishell-close{border:0;border-radius:5px;background:#40546b;color:white;padding:4px 9px;cursor:pointer}",
        ".gandishell-output{flex:1;overflow:auto;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}",
        ".gandishell-form{display:flex;gap:8px;padding:10px;border-top:1px solid #34485d}",
        ".gandishell-prompt{color:#8fc7ff;align-self:center}",
        ".gandishell-input{min-width:0;flex:1;background:#172333;color:#fff;border:1px solid #52677f;border-radius:5px;padding:8px;font:inherit;outline:none}",
        ".gandishell-input:focus{border-color:#8fc7ff}",
        ".gandishell-resize{position:absolute;right:2px;bottom:2px;width:17px;height:17px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 45%,#8fc7ff 46%,#8fc7ff 54%,transparent 55%),linear-gradient(135deg,transparent 65%,#8fc7ff 66%,#8fc7ff 74%,transparent 75%);opacity:.8}"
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
      this.outputLines = this.outputLines || [];
      if (this.outputLines.length === 0) {
        this.outputLines.push({ text: "GandiShell ready. Type help to see commands.", color: "white" });
      }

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

      const resizeHandle = document.createElement("div");
      resizeHandle.className = "gandishell-resize";
      resizeHandle.setAttribute("role", "separator");
      resizeHandle.setAttribute("aria-label", "Resize terminal");
      this.panel.appendChild(resizeHandle);

      document.body.appendChild(this.panel);
      this.renderOutput();
      this.applyTerminalGeometry();
      this.makeDraggable(header);
      this.makeResizable(resizeHandle);
    }

    makeDraggable(handle) {
      let startX = 0;
      let startY = 0;
      let originX = 0;
      let originY = 0;
      let dragging = false;

      handle.addEventListener("pointerdown", (event) => {
        if (event.target.closest("button")) return;
        const rect = this.panel.getBoundingClientRect();
        dragging = true;
        startX = event.clientX;
        startY = event.clientY;
        originX = rect.left;
        originY = rect.top;
        this.panel.style.left = rect.left + "px";
        this.panel.style.top = rect.top + "px";
        this.panel.style.right = "auto";
        this.panel.style.bottom = "auto";
        if (handle.setPointerCapture) handle.setPointerCapture(event.pointerId);
        event.preventDefault();
      });

      handle.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        const maxX = Math.max(0, window.innerWidth - this.panel.offsetWidth);
        const maxY = Math.max(0, window.innerHeight - this.panel.offsetHeight);
        const nextX = Math.min(maxX, Math.max(0, originX + event.clientX - startX));
        const nextY = Math.min(maxY, Math.max(0, originY + event.clientY - startY));
        this.panel.style.left = nextX + "px";
        this.panel.style.top = nextY + "px";
      });

      const stop = () => { dragging = false; };
      handle.addEventListener("pointerup", stop);
      handle.addEventListener("pointercancel", stop);
      handle.addEventListener("lostpointercapture", stop);
    }

    makeResizable(handle) {
      let startX = 0, startY = 0, startWidth = 0, startHeight = 0;
      let resizing = false;
      handle.addEventListener("pointerdown", (event) => {
        const rect = this.panel.getBoundingClientRect();
        resizing = true;
        startX = event.clientX; startY = event.clientY;
        startWidth = rect.width; startHeight = rect.height;
        if (handle.setPointerCapture) handle.setPointerCapture(event.pointerId);
        event.preventDefault(); event.stopPropagation();
      });
      handle.addEventListener("pointermove", (event) => {
        if (!resizing) return;
        this.terminalWidth = Math.max(280, Math.min(1600, Math.round(startWidth + event.clientX - startX)));
        this.terminalHeight = Math.max(180, Math.min(1200, Math.round(startHeight + event.clientY - startY)));
        this.applyTerminalGeometry();
      });
      const stop = () => { resizing = false; };
      handle.addEventListener("pointerup", stop);
      handle.addEventListener("pointercancel", stop);
      handle.addEventListener("lostpointercapture", stop);
    }

    async submitInput(input) {
      const raw = String(input);
      const commandName = raw.trim().split(/\s+/, 1)[0].toLowerCase();
      this.writeOutput("$ " + raw);
      this.lastOutput = await this.execute(raw);
      if (commandName === "clear" || commandName === "cls") return;
      if (this.lastOutput) this.writeOutput(this.lastOutput);
    }

    writeOutput(text, color) {
      const safeColor = this.normalizeOutputColor(color);
      const lines = String(text == null ? "" : text).split(/\r?\n/);
      for (const line of lines) this.outputLines.push({ text: line, color: safeColor });
      if (this.outputLines.length > 2000) this.outputLines.splice(0, this.outputLines.length - 2000);
      this.renderOutput();
    }

    normalizeOutputColor(color) {
      const value = String(color == null ? "white" : color).trim().toLowerCase();
      const colors = {
        white: "#ffffff",
        cyan: "#00ffff",
        magenta: "#ff00ff",
        blue: "#4287ff",
        red: "#ff4d4d",
        yellow: "#ffff00",
        green: "#39d353"
      };
      // writeOutput stores normalized hex values in outputLines. Accept those
      // values too when renderOutput normalizes them a second time.
      if (/^#[0-9a-f]{6}$/.test(value)) return value;
      return colors[value] || colors.white;
    }

    renderOutput() {
      if (!this.outputElement || typeof document === "undefined") return;
      this.outputElement.textContent = "";
      for (const item of this.outputLines) {
        const color = this.normalizeOutputColor(item.color);
        const line = document.createElement("div");
        const text = document.createElement("span");
        text.textContent = item.text;
        // Apply the selected color to both the row and its text node wrapper.
        // Some editor themes set WebKit text fill independently of color.
        for (const element of [line, text]) {
          element.style.setProperty("color", color, "important");
          element.style.setProperty("-webkit-text-fill-color", color, "important");
        }
        line.setAttribute("data-gandishell-color", String(item.color || "white").toLowerCase());
        line.appendChild(text);
        this.outputElement.appendChild(line);
      }
      this.outputElement.scrollTop = this.outputElement.scrollHeight;
    }

    async execute(input) {
      const raw = String(input == null ? "" : input).trim();
      if (!raw) return "";

      this.history.push(raw);
      if (this.history.length > 100) this.history.shift();

      const parts = this.tokenize(raw);
      if (parts === null) return "Syntax error: unmatched quotation mark.";
      const command = (parts.shift() || "").toLowerCase();
      const args = parts;
      this.lastCommandArguments = args.slice();

      switch (command) {
        case "help": {
          const descriptions = {
            help: "Show commands or help for one command",
            plugin: "Manage packages: plugin install|purge|upgrade|update",
            echo: "Print text",
            clear: "Clear the terminal screen (alias: cls)",
            cls: "Clear the terminal screen",
            version: "Show GandiShell version",
            time: "Show the current local time",
            date: "Show the current local date",
            history: "Show recent commands; optionally limit the count",
            set: "Store a shell variable: set <name> <value>",
            get: "Read a shell variable: get <name>",
            vars: "List shell variables",
            unset: "Delete a variable: unset <name>",
            clearvars: "Delete all shell variables",
            calc: "Calculate arithmetic: calc <expression>",
            upper: "Convert text to uppercase",
            lower: "Convert text to lowercase",
            reverse: "Reverse text",
            length: "Count characters in text",
            random: "Generate a random integer: random [min] [max]",
            whoami: "Show the simulated shell user",
            uptime: "Show time since this shell instance started",
            pwd: "Show the simulated working directory",
            colors: "List supported terminal text colors"
          };
          const requested = args[0] ? args[0].toLowerCase() : "";
          if (requested) {
            if (descriptions[requested]) return requested + " — " + descriptions[requested];
            if (Object.prototype.hasOwnProperty.call(this.customCommands, requested)) return requested + " — " + this.customCommands[requested];
            if (Object.prototype.hasOwnProperty.call(this.pluginCommands, requested)) return requested + " — " + (this.pluginCommands[requested].description || "Plugin command");
            return "No help found for: " + requested;
          }
          const builtins = Object.keys(descriptions).map((name) => name.padEnd(12, " ") + descriptions[name]);
          const custom = Object.keys(this.customCommands).sort().map((name) => name.padEnd(12, " ") + this.customCommands[name]);
          const plugins = Object.keys(this.pluginCommands).sort().map((name) => name.padEnd(12, " ") + (this.pluginCommands[name].description || "Plugin command") + " [" + this.pluginCommands[name].packageId + "]");
          return ["GandiShell " + VERSION + " — available commands", ...builtins,
            ...(custom.length ? ["", "Custom commands:", ...custom] : []),
            ...(plugins.length ? ["", "Plugin commands:", ...plugins] : []),
            "", "Use help <command> for details."].join("\n");
        }

        case "echo":
          return args.join(" ");

        case "clear":
        case "cls":
          this.clearOutput();
          return "";

        case "version":
          return "GandiShell " + VERSION;

        case "time":
          return new Date().toLocaleTimeString();

        case "date":
          return new Date().toLocaleDateString();

        case "history": {
          const requestedCount = args[0] === undefined ? this.history.length : Math.floor(Number(args[0]));
          if (args[0] !== undefined && (!Number.isFinite(requestedCount) || requestedCount < 1)) return "Usage: history [positive-count]";
          const entries = this.history.slice(-Math.min(requestedCount, 100));
          const firstIndex = this.history.length - entries.length;
          return entries.map((item, index) => (firstIndex + index + 1) + "  " + item).join("\n") || "No commands in history.";
        }

        case "unset": {
          const name = args[0];
          if (!name) return "Usage: unset <name>";
          if (!Object.prototype.hasOwnProperty.call(this.variables, name)) return "Variable not found: " + name;
          delete this.variables[name];
          return "Deleted variable: " + name;
        }

        case "clearvars":
          this.variables = Object.create(null);
          return "All shell variables cleared.";

        case "calc":
          return this.calculate(args.join(" "));

        case "plugin":
          return await this.handlePluginCommand(args);

        case "upper":
          return args.join(" ").toUpperCase();

        case "lower":
          return args.join(" ").toLowerCase();

        case "reverse":
          return Array.from(args.join(" ")).reverse().join("");

        case "length":
          return String(Array.from(args.join(" ")).length);

        case "random": {
          if (args.length > 2) return "Usage: random [minimum] [maximum]";
          const min = args.length === 0 ? 0 : Number(args[0]);
          const max = args.length < 2 ? (args.length === 0 ? 100 : min) : Number(args[1]);
          if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max || max - min > 1000000000) return "Use whole-number bounds with minimum <= maximum (range limit: 1 billion).";
          return String(Math.floor(Math.random() * (max - min + 1)) + min);
        }

        case "whoami":
          return "gandishell-user";

        case "uptime":
          return this.formatDuration(Date.now() - this.startedAt);

        case "pwd":
          return "/gandishell";

        case "colors":
          return "Supported colors: white, cyan, magenta, blue, red, yellow, green.";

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
          if (Object.prototype.hasOwnProperty.call(this.pluginCommands, command)) {
            try {
              const item = this.pluginCommands[command];
              const result = await item.handler(args.slice(), this.createPluginAPI(item.packageId));
              return result == null ? "" : String(result);
            } catch (error) { return "Plugin command error: " + error.message; }
          }
          if (Object.prototype.hasOwnProperty.call(this.customCommands, command)) {
            this.currentCustomCommand = command;
            this.currentCustomArguments = args.join(" ");
            const runtime = Scratch.vm && Scratch.vm.runtime;
            if (runtime && typeof runtime.startHats === "function") {
              runtime.startHats("gandiShell_whenCustomCommand");
            }
            return "Running custom command: " + command;
          }
          return "Command not found: " + command + "\nType help to see available commands.";
      }
    }

    runRegisteredPluginBlock(args, util, opcode) {
      const item = this.pluginBlocks[opcode];
      if (!item || typeof item.handler !== "function") return "";
      try {
        return item.handler(args || {}, util, this.createPluginAPI(item.packageId));
      } catch (error) {
        this.writeOutput("Plugin block error: " + error.message, "red");
        return "";
      }
    }

    refreshPluginBlocks() {
      const runtime = Scratch.runtime || (Scratch.vm && Scratch.vm.runtime);
      if (runtime && typeof runtime.requestToolboxExtensionsUpdate === "function") {
        runtime.requestToolboxExtensionsUpdate();
      } else if (Scratch.vm && Scratch.vm.extensionManager && typeof Scratch.vm.extensionManager.refreshBlocks === "function") {
        Scratch.vm.extensionManager.refreshBlocks("gandiShell");
      }
    }

    getBuiltinPackageRegistry(id) {
      return new URL("packages/" + encodeURIComponent(id) + "/registry.json", "https://cubehub-studio.github.io/gandishell/").href;
    }

    saveInstalledPlugins() {
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(this.pluginStorageKey, JSON.stringify(this.installedPlugins));
      } catch (_) { this.writeOutput("Warning: installed package list could not be saved."); }
    }

    restoreInstalledPlugins() {
      try {
        if (typeof localStorage === "undefined") return;
        const saved = JSON.parse(localStorage.getItem(this.pluginStorageKey) || "{}");
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;
        this.installedPlugins = saved;
        for (const id of Object.keys(saved)) {
          const entry = saved[id];
          if (entry && typeof entry.registryURL === "string") {
            this.installPackageFromRegistry(entry.registryURL, new Set(), true).catch((error) => this.writeOutput("Could not restore " + id + ": " + error.message));
          }
        }
      } catch (_) { this.writeOutput("Warning: saved plugin data could not be loaded."); }
    }

    createPluginAPI(packageId, staging, blockStaging) {
      const shell = this;
      const commands = staging || this.pluginCommands;
      const blocks = blockStaging || this.pluginBlocks;
      const reserved = ["help","echo","clear","cls","version","time","date","history","set","get","vars","unset","clearvars","calc","upper","lower","reverse","length","random","whoami","uptime","pwd","colors","plugin"];
      return Object.freeze({
        package: packageId,
        version: VERSION,
        registerCommand(name, description, handler) {
          const key = String(name || "").trim().toLowerCase();
          if (!/^[a-z0-9_-]+$/.test(key)) throw new Error("Invalid command name.");
          if (reserved.includes(key) || Object.prototype.hasOwnProperty.call(shell.customCommands, key)) throw new Error("Command name is reserved or already in use: " + key);
          if (typeof handler !== "function") throw new Error("Command handler must be a function.");
          if (commands[key] && commands[key].packageId !== packageId) throw new Error("Command is already registered: " + key);
          commands[key] = { description: String(description || ""), handler, packageId };
        },
        unregisterCommand(name) {
          const key = String(name || "").trim().toLowerCase();
          if (commands[key] && commands[key].packageId === packageId) delete commands[key];
        },
        registerBlock(opcode, definition, handler) {
          const key = String(opcode || "").trim().toLowerCase();
          if (!/^[a-z0-9_-]+$/.test(key)) throw new Error("Invalid block opcode.");
          if (!definition || typeof definition !== "object" || Array.isArray(definition)) throw new Error("Block definition must be an object.");
          if (typeof handler !== "function") throw new Error("Block handler must be a function.");
          const type = String(definition.blockType || "").toLowerCase();
          if (!["command", "reporter", "boolean"].includes(type)) throw new Error("blockType must be command, reporter, or boolean.");
          if (typeof definition.text !== "string" || !definition.text.trim()) throw new Error("Block text is required.");
          const fullOpcode = "plugin_" + packageId.replace(/[^a-z0-9_]/g, "_") + "_" + key;
          const blockTypes = { command: BlockType.COMMAND, reporter: BlockType.REPORTER, boolean: BlockType.BOOLEAN };
          const publicDefinition = Object.assign({}, definition, { opcode: fullOpcode, blockType: blockTypes[type] });
          delete publicDefinition.handler;
          blocks[fullOpcode] = { packageId, definition: publicDefinition, handler };
        },
        unregisterBlock(opcode) {
          const key = "plugin_" + packageId.replace(/[^a-z0-9_]/g, "_") + "_" + String(opcode || "").trim().toLowerCase();
          if (blocks[key] && blocks[key].packageId === packageId) delete blocks[key];
        },
        print(value, color) { shell.writeOutput(String(value == null ? "" : value), color || "white"); },
        get(name) { return Object.prototype.hasOwnProperty.call(shell.variables, name) ? shell.variables[name] : undefined; },
        set(name, value) { shell.variables[String(name)] = String(value); }
      });
    }

    async handlePluginCommand(args) {
      const action = String(args[0] || "").toLowerCase();
      if (action === "install") {
        let url = "";
        if (args[1] === "-e") url = args.slice(2).join(" ");
        else if (args[args.length - 1] === "-e") url = args.slice(1, -1).join(" ");
        else {
          const id = String(args[1] || "").toLowerCase();
          if (!/^[a-z0-9_-]+$/.test(id)) return "Usage: plugin install <package-id> OR plugin install -e <registry.json URL>";
          url = this.getBuiltinPackageRegistry(id);
        }
        if (!url) return "Usage: plugin install -e <registry.json URL>";
        try {
          const manifest = await this.installPackageFromRegistry(url, new Set(), false);
          return "Installed package: " + manifest.id + " (" + manifest.name + ")";
        } catch (error) { return "Plugin install failed: " + error.message; }
      }
      if (action === "purge") {
        const id = String(args[1] || "").toLowerCase();
        if (!id) return "Usage: plugin purge <package-id>";
        if (!this.installedPlugins[id]) return "Package is not installed: " + id;
        delete this.installedPlugins[id];
        for (const key of Object.keys(this.pluginCommands)) if (this.pluginCommands[key].packageId === id) delete this.pluginCommands[key];
        for (const key of Object.keys(this.pluginBlocks)) if (this.pluginBlocks[key].packageId === id) delete this.pluginBlocks[key];
        this.saveInstalledPlugins();
        this.refreshPluginBlocks();
        return "Purged package: " + id;
      }
      if (action === "upgrade") {
        const id = String(args[1] || "").toLowerCase();
        const entry = this.installedPlugins[id];
        if (!entry) return "Package is not installed: " + (id || "(missing ID)");
        try {
          const manifest = await this.installPackageFromRegistry(entry.registryURL, new Set(), true);
          return "Upgraded package: " + manifest.id + " (" + manifest.name + ")";
        } catch (error) { return "Plugin upgrade failed: " + error.message; }
      }
      if (action === "update") {
        if (args.length > 1) return "Usage: plugin update";
        const ids = Object.keys(this.installedPlugins);
        if (!ids.length) return "No installed packages to update.";
        const lines = [];
        for (const id of ids) {
          try {
            const manifest = await this.installPackageFromRegistry(this.installedPlugins[id].registryURL, new Set(), true);
            lines.push("Updated " + id + " (" + manifest.name + ")");
          } catch (error) { lines.push("Failed " + id + ": " + error.message); }
        }
        return lines.join("\n");
      }
      return "Usage: plugin <install|purge|upgrade|update> [package-id] [-e registry-url]";
    }

    async installPackageFromRegistry(registryURL, visited, force) {
      let parsed;
      try { parsed = new URL(registryURL); } catch (_) { throw new Error("Invalid registry URL."); }
      if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("Only HTTP(S) registry URLs are supported.");
      const manifestURL = parsed.href;
      const response = await fetch(manifestURL);
      if (!response.ok) throw new Error("registry.json request failed with HTTP " + response.status + ".");
      let manifest;
      try { manifest = await response.json(); } catch (_) { throw new Error("registry.json is not valid JSON."); }
      if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) throw new Error("Registry must be a JSON object.");
      const id = String(manifest.id || "").trim().toLowerCase();
      if (!/^[a-z0-9_-]+$/.test(id)) throw new Error("Registry has an invalid package ID.");
      if (visited.has(id)) return manifest;
      if (visited.size >= 25) throw new Error("Dependency limit exceeded (25 packages).");
      visited.add(id);
      if (typeof manifest.name !== "string" || !manifest.name.trim()) throw new Error("Registry is missing name.");
      if (typeof manifest.main !== "string" || !manifest.main.trim()) throw new Error("Registry is missing main.");
      const deps = manifest.dependencies === undefined ? [] : manifest.dependencies;
      const urlDeps = manifest.urldependencies === undefined ? [] : manifest.urldependencies;
      if (!Array.isArray(deps) || !deps.every((x) => typeof x === "string")) throw new Error("dependencies must be a JSON list of package IDs.");
      if (!Array.isArray(urlDeps) || !urlDeps.every((x) => typeof x === "string")) throw new Error("urldependencies must be a JSON list of registry URLs.");
      for (const dep of deps) {
        const depId = dep.trim().toLowerCase();
        if (!/^[a-z0-9_-]+$/.test(depId)) throw new Error("Invalid dependency ID: " + dep);
        if (!this.installedPlugins[depId] || force) await this.installPackageFromRegistry(this.getBuiltinPackageRegistry(depId), visited, force);
      }
      for (const depURL of urlDeps) await this.installPackageFromRegistry(new URL(depURL, manifestURL).href, visited, force);
      const mainURLObject = new URL(manifest.main, manifestURL);
      if (!["https:", "http:"].includes(mainURLObject.protocol)) throw new Error("The package main file must use HTTP(S).");
      const mainURL = mainURLObject.href;
      const mainResponse = await fetch(mainURL);
      if (!mainResponse.ok) throw new Error("main.js request failed with HTTP " + mainResponse.status + ".");
      const source = await mainResponse.text();
      const staged = Object.create(null);
      const stagedBlocks = Object.create(null);
      try {
        const run = new Function("api", '"use strict";\n' + source + "\n//# sourceURL=" + mainURL);
        await run(this.createPluginAPI(id, staged, stagedBlocks));
      } catch (error) { throw new Error("main.js failed: " + error.message); }
      for (const key of Object.keys(staged)) if (this.pluginCommands[key] && this.pluginCommands[key].packageId !== id) throw new Error("Command already supplied by another plugin: " + key);
      for (const key of Object.keys(this.pluginCommands)) if (this.pluginCommands[key].packageId === id) delete this.pluginCommands[key];
      for (const key of Object.keys(this.pluginBlocks)) if (this.pluginBlocks[key].packageId === id) delete this.pluginBlocks[key];
      Object.assign(this.pluginCommands, staged);
      Object.assign(this.pluginBlocks, stagedBlocks);
      for (const opcode of Object.keys(stagedBlocks)) this[opcode] = (args, util) => this.runRegisteredPluginBlock(args, util, opcode);
      this.installedPlugins[id] = { id, name: manifest.name, desc: String(manifest.desc || ""), version: String(manifest.version || "unversioned"), registryURL: manifestURL, installedAt: Date.now() };
      this.saveInstalledPlugins();
      this.refreshPluginBlocks();
      return manifest;
    }

    tokenize(input) {
      const tokens = [];
      let token = "";
      let quote = null;
      let active = false;
      for (let i = 0; i < input.length; i++) {
        const char = input[i];
        if (quote) {
          if (char === quote) quote = null;
          else if (char === "\\" && i + 1 < input.length && (input[i + 1] === quote || input[i + 1] === "\\")) token += input[++i];
          else token += char;
          active = true;
        } else if (char === "\"" || char === "'") {
          quote = char;
          active = true;
        } else if (/\s/.test(char)) {
          if (active) { tokens.push(token); token = ""; active = false; }
        } else {
          token += char;
          active = true;
        }
      }
      if (quote) return null;
      if (active) tokens.push(token);
      return tokens;
    }

    calculate(expression) {
      if (!expression.trim()) return "Usage: calc <arithmetic-expression>";
      const tokens = [];
      const pattern = /\s*([0-9]+(?:\.[0-9]*)?|\.[0-9]+|[()+\-*/%^])/y;
      let position = 0;
      while (position < expression.length) {
        pattern.lastIndex = position;
        const match = pattern.exec(expression);
        if (!match) return "Invalid calculation expression.";
        tokens.push(match[1]);
        position = pattern.lastIndex;
      }
      let index = 0;
      const peek = () => tokens[index];
      const take = () => tokens[index++];
      const primary = () => {
        const token = take();
        if (token === "+" || token === "-") {
          const value = primary();
          return token === "-" ? -value : value;
        }
        if (token === "(") {
          const value = addSub();
          if (take() !== ")") throw new Error("Missing closing parenthesis.");
          return value;
        }
        if (token === undefined || !/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(token)) throw new Error("Expected a number.");
        return Number(token);
      };
      const power = () => {
        const value = primary();
        return peek() === "^" ? (take(), Math.pow(value, power())) : value;
      };
      const multiply = () => {
        let value = power();
        while (["*", "/", "%"].includes(peek())) {
          const op = take();
          const right = power();
          if ((op === "/" || op === "%") && right === 0) throw new Error("Division by zero is not allowed.");
          value = op === "*" ? value * right : op === "/" ? value / right : value % right;
        }
        return value;
      };
      const addSub = () => {
        let value = multiply();
        while (peek() === "+" || peek() === "-") {
          const op = take();
          const right = multiply();
          value = op === "+" ? value + right : value - right;
        }
        return value;
      };
      try {
        const result = addSub();
        if (index !== tokens.length) return "Invalid calculation expression.";
        if (!Number.isFinite(result)) return "Result is outside the supported numeric range.";
        return String(Number(result.toPrecision(12)));
      } catch (error) {
        return "Calculation error: " + error.message;
      }
    }

    formatDuration(milliseconds) {
      const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      return (days ? days + "d " : "") + hours + "h " + minutes + "m " + seconds + "s";
    }
  }

  extensions.register(new GandiShell());
})(Scratch);
