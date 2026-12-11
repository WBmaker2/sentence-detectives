# Agent environment card

## Capability

**Evidence-to-particle:** read the clues in a paper-theatre case, choose the Korean particle or ending that keeps the performed sentence consistent with every clue, and commit to the culprit or cause.

The browser and headless environment use the same `game/rules.js`, the same eight cases and the same action ids. A task is either one case or the full chapter (showcase).

## Observation

Only public evidence is exposed. The observation includes:

- current case id, index, chapter, phase, case kind, rules, scenario/task window
- found clue ids and their evidence tags (unfound clues have no evidence)
- sentence slots with role, noun, rule, final sound and the placed card
- tray cards with grammar function, allomorph and used flag
- current sentence, selected slot, rehearsal result, remaining verdicts
- witness and ask availability, suspects, solved cases, progress, lesson state, hint level, reward
- the saved wrong-replay gallery

It never exposes `groundTruth`, the correct card id, or an answer key.

## Actions

```text
sign-ga, sign-eun
start-case
inspect-<clue>
ask-<witness>
select-<slot>
place-<slot>-<card>
remove-<slot>
replay
open-verdict
verdict-<suspect>
to-map, enter-case, finish
enter-lesson, lesson-select-<cat|magpie>, lesson-place-<slot>-<card>, lesson-deselect, finish-lesson
hint
note   (the one idle action)
```

The kernel enforces one idle action. The same action list is shown in the browser as `[data-ga-action]` elements.

## Tasks and difficulty

`env.tasks.scenarios`:

```text
case-01-fish, case-02-umbrella, case-03-picnic, case-04-promise,
case-05-library, case-06-newspaper, case-07-call, case-08-letter
```

`full-chapter` is a **showcase scenario** (`env.tasks.showcaseScenarios`). Omit `--scenario` in `ga arena` to run it. It is not part of the training-window measurement.

| Difficulty | Verdict attempts | Ask witness | Main change |
|---|---|---|---|
| 1 | 3 | yes | guided tier: distractor cards and optional actions are removed from the legal list |
| 2 | 2 | yes | guided tier, fewer attempts |
| 3 | 1 | no | full card tray, commit under pressure |

`env.task({difficulty, scenario})` returns:

```json
{
  "difficulty": 1,
  "scenario": "case-01-fish",
  "startCase": 0,
  "endCase": 0,
  "attempts": 3,
  "ask": true,
  "maxSteps": 160
}
```

`maxSteps` is 160 for one case and 400 for the full chapter.

`env.setup` switches the episode to strict evaluation: a case task ends when its target verdict is correct; the full chapter ends on `finish` or the step budget. Normal browser play is forgiving and has no game over.

## Rewards

The reward ledger is deterministic:

| Event | Reward | Once? |
|---|---|---|
| New clue | +0.1 | once per clue |
| Correct rehearsal | +0.3 | once per case |
| Contradiction rehearsal | −0.2 | once per clue set |
| Correct verdict | +0.6 | once per case |
| Wrong verdict | −0.4 | every time |

A perfect one-case task returns 1.2. Rewards are exposed as a per-step delta by `env.reward`; the tracker lives outside the serialized state so browser and headless snapshots stay identical.

## Seeds

- Train: 100000–199999
- Held-out: 400000–499999
- Showcase: 600000–699999

The seed shuffles clue order, card order and suspect order. The truth and evidence do not depend on the seed.

## Verification

`env.verify(S)` reports:

```json
{ "success": true, "outcome": "won", "score": 1, "attemptsLeft": 3, "scenario": "case-01-fish" }
```

A case task succeeds when its target case is solved. The full chapter succeeds only when all eight cases are solved and the story is finished.

## Baselines

| Policy | File | Behaviour |
|---|---|---|
| informed | `agents/informed.mjs` | inspects every clue, reads evidence tags, chooses the matching particle/allomorph, rehearses, then accuses the evidence-backed suspect; handles the K6 lesson |
| random | harness | picks legal actions uniformly |
| idle | harness | uses the notebook action |
| misconception | harness | follows tagged `K1:violate` … `K6:violate` moves; the strict run ends with wrong verdicts |

## Commands

```sh
ga env .
ga arena . --policies agents/informed.mjs --n 3 --split heldout
ga arena . --policies agents/informed.mjs --n 1 --split heldout --scenario case-08-letter
ga runcard .
ga verify . --only env
```

## Known limits

- The game is a Korean-language content game. English is a UI/clue translation layer; the sentence puzzle stays Korean.
- Human learning evidence has not been collected. Do not claim measured learning gains until a child/teacher record exists.
- The informed baseline is a rule-following policy, not a learned model.
- `ga playtest` difficulty/dominance was not finished in this pass; see `qa/README.md`.
