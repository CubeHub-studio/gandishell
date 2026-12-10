api.registerCommand("chars","Count characters in text",a=>String(a.join(" ").length));
api.registerCommand("lines","Count lines separated by |",a=>String(a.join(" ").split("|").length));
api.registerCommand("vowels","Count vowels in text",a=>String((a.join(" ").match(/[aeiou]/gi)||[]).length));
api.registerCommand("consonants","Count English consonant letters",a=>String((a.join(" ").match(/[bcdfghjklmnpqrstvwxyz]/gi)||[]).length));
