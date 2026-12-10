api.registerCommand("hello", "Print a greeting", (args) => {
  const name = args.join(" ").trim() || "world";
  return "Hello, " + name + "!";
});
