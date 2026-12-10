const source = a => a.join(" ");
api.registerCommand("jsonvalid", "Validate JSON text", a => { try { JSON.parse(source(a)); return "Valid JSON"; } catch(e) { return "Invalid JSON: " + e.message; } });
api.registerCommand("jsonpretty", "Pretty-print JSON text", a => { try { return JSON.stringify(JSON.parse(source(a)), null, 2); } catch(e) { return "Invalid JSON: " + e.message; } });
api.registerCommand("jsonmin", "Compact JSON text", a => { try { return JSON.stringify(JSON.parse(source(a))); } catch(e) { return "Invalid JSON: " + e.message; } });
