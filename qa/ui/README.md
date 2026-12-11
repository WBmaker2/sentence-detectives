# UI smoke evidence

`node qa/ui-smoke.cjs` was run on 2026-12-11 against a local static server and passed:

- wrong replay adds one gallery entry
- hint ladder opens to 2/3 and shows role + another-case example
- gallery modal shows the wrong replay with a caption
- save v2 exists and the title offers “이어서” after reload
- K6 lesson unlocks after case 4 and finishes
- map switches to chapter 2 after case 5
- cases 6–8 solve and the ending is reached
- no page errors

Screenshots:

- `notebook-hint.png`
- `gallery.png`
- `lesson.png`
- `map-chapter2.png`
- `ending.png`

Run it yourself:

```sh
python3 -m http.server 8765
PLAYWRIGHT_PATH=/path/to/playwright \
SD_URL=http://127.0.0.1:8765/game/index.html \
node qa/ui-smoke.cjs
```

This is an automated smoke, not a human usability test. Child and teacher observation stays NOT_RUN.

Responsive captures (same run, 2026-12-11):

- `view-1024x768.png` — 280px case file + compact HTML sentence board, 48px cards
- `view-768x1024.png` — portrait 55/45 stage and board
- `view-640x400-zoom.png` — high-zoom layout uses the portrait board
- `view-1920x1080.png` — wide desktop

Overworld smoke (ego-browser, 2026-12-11):

- town layer opens at `phase === 'map'` in chapter 1
- arrow-key movement changes the player position; NPC dialogue opens and closes
- HUD case button enters case 2
- case 5 lesson gate shows `수첩 수업 열기`, finishes the lesson, then enters case 5
- chapter 2 town opens and the active NPC dialogue enters case 6
- English switch shows English town HUD, D-pad labels and canvas label
- no page errors

Town screenshots:

- `town-chapter1.png` — chapter 1 town
- `town-chapter2.png` — chapter 2 town
- `town-dialogue.png` — solved-place dialogue
- `town-active-dialogue.png` — active NPC dialogue with the case action
- `town-chapter2-en.png` — English town
- `town-portrait.png` — 768×1024 portrait
- `town-mobile.png` — 390×844 phone layout
- `updates-1.2.0.png` — update log from 1.0.0 to 1.2.0
