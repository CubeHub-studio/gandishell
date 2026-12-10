api.registerCommand("urlencode", "URL-encode text", a => encodeURIComponent(a.join(" ")));
api.registerCommand("urldecode", "Decode URL-encoded text", a => { try { return decodeURIComponent(a.join(" ")); } catch(e) { return "Invalid encoded text."; } });
api.registerCommand("b64encode", "Base64-encode UTF-8 text", a => {
  const bytes = new TextEncoder().encode(a.join(" "));
  let binary = ""; bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary);
});
api.registerCommand("b64decode", "Decode Base64 UTF-8 text", a => {
  try { const binary = atob(a.join(" ")); const bytes = Uint8Array.from(binary, c => c.charCodeAt(0)); return new TextDecoder().decode(bytes); }
  catch(e) { return "Invalid Base64 or UTF-8 data."; }
});
