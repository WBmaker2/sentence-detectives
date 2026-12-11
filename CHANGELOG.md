# Changelog

## 1.2.0 — 2026-12-11

- Added a walkable 2D RPG town layered over `phase === 'map'`: Hana moves with arrows/WASD/D-pad, the camera follows, and buildings, paths, trees, pond, rain and a night library are drawn in canvas.
- NPC encounters at the fish shop, stationery, schoolyard, library, newsroom, stationery front and post office; active locations show `!` and an off-screen arrow, solved locations keep `✓`.
- Dialogue panel with typewriter text and a case-open action; accessible HUD `사건 열기` button keeps the `enter-case` harness path.
- Town is view-only: `game/rules.js`, saves, rules and the agent environment are unchanged. Chapter 1 and chapter 2 towns have separate maps; case 5 reuses the library at night.
- Added `game/overworld.js`, town i18n keys, responsive town layout, footstep/bell audio, reduced-motion alternatives and the update-log history (1.0.0 → 1.2.0).
- Automated evidence: `ga validate` 8/8, rules 33/33, Korean 10/10, save 11/11, hints 9/9, agent 5/5, `i18n` PASS, `env` PASS, axe 0 violations across 10 screens, overworld smoke PASS.
- Human evidence unchanged and still pending. Deployed to GitHub Pages and re-verified the overworld smoke, axe (10 screens) and PWA offline cache `sd-v7` on the public URL.

## 1.1.0 — 2026-12-11

- Save v2: non-destructive migration from v1, progress preservation across builds, future/corrupt-save backups, gallery persistence and session-only hints.
- Case JSON pipeline: `design/cases/*.json`, `design/cases/case.schema.json`, `tools/build-cases.mjs`, generated `game/rules.js` block and CI staleness check.
- Learning: K6 notebook lesson between cases 4 and 5; case 5 stays a test. Three-step hint ladder with no answer-card exposure and a wrong-replay puppet theatre (max 3 per case).
- Chapter 2: newsroom (case 6), stationery front (case 7) and post office (case 8), with a chapter-2 map, eight-district restoration and the final letter ending.
- Localization and access: English frame gloss, card guide, read-aloud with captions, modal focus trap, background inert, 200% layout and high-contrast styles.
- Agent environment: per-case tasks and difficulty tiers, showcase full-chapter, deterministic rewards, K6 lesson support, headless/browser parity and 96-task env PASS.
- Release scaffolding: PWA manifest + service worker, CI workflow, `docs/TEACHER_GUIDE.md`, `docs/DEPLOY.md`, QA evidence files and `production/` checkpoints.
- Automated evidence: `ga validate` 8/8; rule checks 33/33; save 11/11; hint 9/9; agent 5/5; `i18n` PASS; `env` PASS; informed full chapter 3/3.
- Human evidence remains pending: teacher review, child playtest, independent art review, requirements review, ground-truth learning evidence and the full difficulty/dominance sweep.
- Deployed to GitHub Pages: https://wbmaker2.github.io/sentence-detectives/ (Korean and English links in README).
- Added the human verification kit, Korean noun-final checks, axe-core audit (0 violations), distinct chapter-2 characters, SFX variants and the `game/stage-view.js` split.
- Prepared independent review and art-review session tickets, ran the difficulty sweep (FAIL: rho −0.66, first-beat survival 89%) and recorded it in `qa/playtest-report.md`. The dominance mono sweep completed only 3/40 episodes in about 24 minutes and is recorded as NOT_RUN (partial) in `qa/playtest-dominance.json`.
- Added the real-user playtest kit, blind pack and expert heuristic walkthrough; fixed the sign prompt and compact-layout sign buttons found in the walkthrough.

## 1.0.0 — 2026-12-11

- Implemented the full `문장 탐정단` chapter: five cases, scene inspection, sentence assembly, paper-theatre rehearsal, wrong-role scenes, verdicts, retractions, results, town map and final ending. Normal play has no game over; three failed verdicts reset the case and keep the clues.
- Added the sentence notebook, five-district colour restoration, versioned local save/continue, pause menu, settings and update-log modal.
- Added `ko-KR` default play and `en` UI switching. Korean particle cards stay Korean with English annotations.
- Added keyboard navigation, screen-reader live announcements, 48px touch targets, high-contrast support and reduced-motion alternatives.
- Added the Game-Anything package: kernel, deterministic rules, headless environment, informed baseline, knowledge map, levels, requirements and agent evidence card.
- Automated evidence: `ga validate` 8/8 PASS; `node qa/rule-checks.mjs` 20/20 PASS; `ga verify --only i18n` PASS; informed baseline 3/3 on held-out seeds.
- Harness learning-environment gates (env training window, difficulty, dominance) are documented as not green where they do not fit this narrative puzzle; see `qa/README.md`.
- Human evidence is pending: child blind playtest, Korean teacher review, independent art review and requirements review.
