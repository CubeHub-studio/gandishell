const key="pkg.counter.value";
const read=()=>{ const n=Number(api.get(key)); return Number.isFinite(n)?n:0; };
api.registerCommand("count", "Show the saved counter", () => String(read()));
api.registerCommand("countup", "Increase the saved counter by one", () => { const n=read()+1; api.set(key,n); return String(n); });
api.registerCommand("countdown", "Decrease the saved counter by one", () => { const n=read()-1; api.set(key,n); return String(n); });
api.registerCommand("countreset", "Reset the saved counter to zero", () => { api.set(key,0); return "Counter reset to 0"; });
