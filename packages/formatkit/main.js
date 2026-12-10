api.registerCommand("repeattext", "Repeat text: repeattext <count> | <text>", a => {
  const s=a.join(" "), i=s.indexOf("|"); if(i<0) return "Usage: repeattext <count> | <text>";
  const count=Math.max(0,Math.min(100,Math.floor(Number(s.slice(0,i).trim()))));
  return Number.isFinite(count) ? s.slice(i+1).trim().repeat(count) : "Invalid count.";
});
api.registerCommand("padleft", "Pad text on the left: padleft <width> | <text>", a => {
  const s=a.join(" "), i=s.indexOf("|"); if(i<0) return "Usage: padleft <width> | <text>";
  const w=Math.max(0,Math.min(500,Math.floor(Number(s.slice(0,i).trim()))));
  return Number.isFinite(w) ? s.slice(i+1).trim().padStart(w) : "Invalid width.";
});
api.registerCommand("padright", "Pad text on the right: padright <width> | <text>", a => {
  const s=a.join(" "), i=s.indexOf("|"); if(i<0) return "Usage: padright <width> | <text>";
  const w=Math.max(0,Math.min(500,Math.floor(Number(s.slice(0,i).trim()))));
  return Number.isFinite(w) ? s.slice(i+1).trim().padEnd(w) : "Invalid width.";
});
