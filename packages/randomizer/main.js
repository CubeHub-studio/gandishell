api.registerCommand("coinflip", "Flip a coin", () => Math.random() < 0.5 ? "Heads" : "Tails");
api.registerCommand("dice", "Roll dice: dice [sides] [count]", a => {
  const sides = Math.floor(Number(a[0] || 6)), count = Math.max(1, Math.min(50, Math.floor(Number(a[1] || 1))));
  if (!Number.isFinite(sides) || sides < 2 || sides > 1000000) return "Sides must be between 2 and 1000000.";
  return Array.from({length:count}, () => 1 + Math.floor(Math.random()*sides)).join(", ");
});
api.registerCommand("pick", "Pick one item separated by |: pick red | blue | green", a => {
  const items = a.join(" ").split("|").map(x=>x.trim()).filter(Boolean);
  return items.length ? items[Math.floor(Math.random()*items.length)] : "Provide items separated by |.";
});
