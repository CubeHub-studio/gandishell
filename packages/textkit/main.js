api.registerCommand("trim", "Remove leading and trailing whitespace", args => args.join(" ").trim());
api.registerCommand("words", "Count words in text", args => {
  const s = args.join(" ").trim();
  return s ? String(s.split(/\\s+/).length) : "0";
});
api.registerCommand("contains", "Check whether text contains a phrase: contains <text> <phrase>", args => {
  const s = args.join(" ");
  const split = s.indexOf("|");
  if (split < 0) return "Usage: contains <text> | <phrase>";
  return s.slice(0, split).includes(s.slice(split + 1).trim()) ? "true" : "false";
});
