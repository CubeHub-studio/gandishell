const n = a => Number(a[0]);
api.registerCommand("ctof", "Convert Celsius to Fahrenheit", a => Number.isFinite(n(a)) ? String(n(a)*9/5+32) : "Usage: ctof <celsius>");
api.registerCommand("ftoc", "Convert Fahrenheit to Celsius", a => Number.isFinite(n(a)) ? String((n(a)-32)*5/9) : "Usage: ftoc <fahrenheit>");
api.registerCommand("kmmi", "Convert kilometres to miles", a => Number.isFinite(n(a)) ? String(n(a)*0.6213711922) : "Usage: kmmi <kilometres>");
api.registerCommand("mft", "Convert metres to feet", a => Number.isFinite(n(a)) ? String(n(a)*3.280839895) : "Usage: mft <metres>");
