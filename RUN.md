# RUN — 문장 탐정단

## Public build

- https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR
- https://wbmaker2.github.io/sentence-detectives/game/?lang=en

## Start

From the project folder:

```sh
ga serve .
```

Then open the printed loopback URL and choose `game/index.html` (or open the URL directly). The game is static; any static HTTP server works.

```sh
python3 -m http.server 8765
# http://127.0.0.1:8765/game/index.html
```

Do not open `game/index.html` with `file://`: the locale tables are fetched over HTTP.

## Controls

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Walk in town | On-screen direction buttons | Arrow keys / WASD |
| Talk / interact in town | `말 걸기` / `Interact` | Enter, Space or E |
| Open the active case or lesson from town | HUD `사건 열기` / `수첩 수업 열기`, or the dialogue action | Enter, Space or E near the active NPC/door |
| Inspect a clue | Tap the magnifier on a scene object | Tab to the magnifier, Enter |
| Ask a witness | Tap the `?` speech bubble | Tab, Enter |
| Choose a sentence blank | Tap a dashed blank | Tab, Enter |
| Place a particle card | Tap a card after choosing a blank, or drag a card into a blank | Tab to a card, Enter |
| Remove a card | Tap the filled blank | Tab, Enter |
| Rehearse | `연출` / `Rehearse` | Tab, Enter |
| Verdict | `판결` / `Verdict`, then choose a suspect | Tab, Enter |
| Notebook + hints | Top bar notebook button, then `도움말` | Tab, Enter |
| Card guide | Notebook → “조사 카드 안내” | Tab, Enter |
| Puppet theatre | Top bar `극장` / result or map button | Tab, Enter |
| Read aloud | Speaker button (after enabling in Settings) | Tab, Enter |
| Pause / resume | Pause button | Esc |
| Restart from a paused run | `처음부터` / `Start over` | R while paused |
| Restart after an ending | `다시 플레이하기` / `Play again` | R while ended |

The game is turn-based. There is no timer and no text input. Normal play has no game over: three failed verdicts reset the case and keep the clues. The harness-only `?fast=1` mode skips animation; `?eval=1` adds evaluation losses. Normal play never enables idle or retraction loss.

## Chapter flow

1. Sign the shop, then walk the chapter-1 town to cases 1–4. The active place is marked `!`; solved places keep `✓`.
2. Talk to the neighbour at the active place, or press the HUD `사건 열기` button, to enter the case.
3. After case 4, the town button becomes **`수첩 수업 열기`**. Finish the short 은/는 contrast lesson to unlock case 5.
4. Case 5 is a test with no new concepts, set in the library at night.
5. After case 5, the town switches to **chapter 2**: cases 6–8 (newsroom, stationery front, post office).
6. Finish case 8 for the ending.

## Languages

- Korean: `game/index.html?lang=ko-KR`
- English UI: `game/index.html?lang=en`
- Without a parameter the default is `ko-KR`.
- Switching language keeps the saved run; the title screen then offers “이어서 하기 / Continue”.

The Korean sentence puzzle stays in Korean in both locales. English mode adds English UI, clue translations, frame gloss, card annotations and notebook tips; the sentence cards keep the Korean particles because the subject is Korean grammar.

## Save

- One local slot in `localStorage` (`sentence-detectives:save:v2`).
- Older v1 saves are migrated, not discarded.
- A changed build keeps the run. A future or corrupt save is preserved as a backup before a new game.
- Settings live in `sentence-detectives:settings:v1`.
- Erase from the pause menu or Settings → Erase save.
- No account, cloud, analytics or personal data.

## Development checks

```sh
node tools/build-cases.mjs --check
node qa/rule-checks.mjs
node qa/save-checks.mjs
node qa/hint-checks.mjs
node qa/agent-checks.mjs
ga spec-check . --lint
ga validate .
ga verify . --only i18n
ga verify . --only env
ga arena . --policies agents/informed.mjs --n 3 --split heldout
```

`ga validate` covers launch, render, input, determinism, restart, readability, onboarding and world. The expected local result is 8/8 PASS.

## Human checks still required

The following are not automated and were not fabricated:

- Grade 3–4 children play without coaching; record the first purposeful action, the reaction to the swapped replay, and whether they want the next case.
- A current elementary Korean teacher reviews all eight cases' sentences, clues and accepted answers, plus the K6 lesson.
- An independent art review compares the build with the paper-theatre reference board.
- A separate requirements review compares the build with `requirements.json`.

Record the actual evidence in `qa/` before calling those gates passed.
