# Swarm scripts

What the second swarm ([report](../../docs/playtest-2.md)) ran on. They are not part of the game.

- `personas.json`: the 60 players. The 30 with `"review": true` also reviewed the game.
- `play-flow.js`, `check-flow.js`: workflow scripts for the players and the checkers. Replace `__DIR__` with a scratch folder and `__REPO__` with the checkout. The players take `personas.json`, the checkers a list of findings.
- `words.mjs`: counts the words on each screen of a served build. `look.mjs`: takes screenshots.

Build the text version first with `bash playtest/build.sh <scratch folder>`, from the root of the repository. The saves for `words.mjs`:

```bash
P="node <scratch>/play.mjs <scratch>/sv/a.json"
$P new 700
$P "edit sh2 status=running trips=8" "do propose|halt|h-daya" "day 40" "do propose|halt|h-alam" "do bus|s186|0|20" "day 95" "do accept|night"
node <scratch>/play.mjs <scratch>/sv/g.json new 700 act4
node <scratch>/play.mjs <scratch>/sv/g.json "do propose|renew|lower" "day 120"
```
