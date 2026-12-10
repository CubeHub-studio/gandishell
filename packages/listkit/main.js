const items = a => a.join(" ").split("|").map(s=>s.trim()).filter(Boolean);
api.registerCommand("sortlist", "Sort items separated by |", a => items(a).sort((x,y)=>x.localeCompare(y)).join(" | "));
api.registerCommand("reverselist", "Reverse items separated by |", a => items(a).reverse().join(" | "));
api.registerCommand("unique", "Remove duplicate items separated by |", a => [...new Set(items(a))].join(" | "));
api.registerCommand("listcount", "Count items separated by |", a => String(items(a).length));
