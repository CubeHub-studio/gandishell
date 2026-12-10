api.registerCommand("bool","Convert common text values to true or false",a=>{const s=a.join(" ").trim().toLowerCase();if(["true","yes","1","on"].includes(s))return "true";if(["false","no","0","off"].includes(s))return "false";return "Unrecognized boolean value.";});
api.registerCommand("equal","Compare values: equal <left> | <right>",a=>{const s=a.join(" "),i=s.indexOf("|");return i<0?"Usage: equal <left> | <right>":String(s.slice(0,i).trim()===s.slice(i+1).trim());});
api.registerCommand("notempty","Check whether text is non-empty",a=>String(Boolean(a.join(" ").trim())));
