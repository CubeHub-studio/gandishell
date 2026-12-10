api.registerCommand("timestamp", "Show the current Unix timestamp in seconds", () => String(Math.floor(Date.now()/1000)));
api.registerCommand("iso", "Show the current date and time in ISO format", () => new Date().toISOString());
api.registerCommand("weekday", "Show the current weekday", () => new Intl.DateTimeFormat(undefined,{weekday:"long"}).format(new Date()));
api.registerCommand("monthname", "Show the current month name", () => new Intl.DateTimeFormat(undefined,{month:"long"}).format(new Date()));
