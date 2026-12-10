const num = x => Number(x);
api.registerCommand("abs", "Absolute value: abs <number>", a => Number.isFinite(num(a[0])) ? String(Math.abs(num(a[0]))) : "Expected a number.");
api.registerCommand("sqrt", "Square root: sqrt <number>", a => Number.isFinite(num(a[0])) && num(a[0]) >= 0 ? String(Math.sqrt(num(a[0]))) : "Expected a non-negative number.");
api.registerCommand("round", "Round a number to decimal places: round <number> <places>", a => {
  const n = num(a[0]), p = Math.max(0, Math.min(12, Math.floor(num(a[1] || 0))));
  return Number.isFinite(n) ? String(Number(n.toFixed(p))) : "Expected a number.";
});
api.registerCommand("clamp", "Clamp a value: clamp <value> <min> <max>", a => {
  const [v, lo, hi] = a.slice(0,3).map(num);
  return [v,lo,hi].every(Number.isFinite) && lo <= hi ? String(Math.min(hi, Math.max(lo,v))) : "Usage: clamp <value> <min> <max>";
});
