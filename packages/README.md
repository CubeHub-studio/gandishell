# Built-in GandiShell packages

Install a package with `plugin install <package-id>`. Each package contains a `registry.json` manifest and a `main.js` entry point.

## Package catalogue

| Package ID | Package | What it adds |
| --- | --- | --- |
| `textkit` | Text Toolkit | `trim`, `words`, `contains` |
| `mathkit` | Math Toolkit | `abs`, `sqrt`, `round`, `clamp` |
| `jsonkit` | JSON Toolkit | `jsonvalid`, `jsonpretty`, `jsonmin` |
| `randomizer` | Randomizer | `coinflip`, `dice`, `pick` |
| `timekit` | Time Toolkit | `timestamp`, `iso`, `weekday`, `monthname` |
| `encoding` | Encoding Tools | `urlencode`, `urldecode`, `b64encode`, `b64decode` |
| `convert` | Unit Converter | `ctof`, `ftoc`, `kmmi`, `mft` |
| `listkit` | List Toolkit | `sortlist`, `reverselist`, `unique`, `listcount` |
| `formatkit` | Formatting Toolkit | `repeattext`, `padleft`, `padright` |
| `counter` | Persistent Counter | `count`, `countup`, `countdown`, `countreset` |
| `hashkit` | Hash Toolkit | `texthash` |
| `logicpack` | Logic Toolkit | `bool`, `equal`, `notempty` |
| `colorbox` | Color Tools | `hexrgb`, `rgbhex` |
| `stats` | Text Statistics | `chars`, `lines`, `vowels`, `consonants` |
| `snippets` | Snippet Toolkit | `lorem`, `bulletlist`, `numberlist` |

## Quick start

```text
plugin install textkit
plugin install mathkit
plugin install jsonkit
plugin install randomizer
```

After installation, use `help` to see the registered commands. Packages are independent and can be installed or removed individually.

## Notes

- Packages use built-in JavaScript and browser APIs; they have no paid services or external dependencies.
- Package commands run in the Gandi IDE page context.
- Package JavaScript is not sandboxed. Only install packages you trust.
- The counter package stores its value using GandiShell's package storage API.
