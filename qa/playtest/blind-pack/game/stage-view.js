// SVG stage, sentence board and paper-theatre markup.
// The orchestrator (main.js) supplies the language, rules and data through configure().
(() => {
  const D = {};
  function configure(deps) { Object.assign(D, deps); }
  function slotLabel(slot) { return D.t(slot.labelKey); }

  function focusRing(w, h, r = 10) {
    return `<rect class="focus-ring" x="-5" y="-5" width="${w + 10}" height="${h + 10}" rx="${r}"/>`;
  }

  function shapeSvg(fn, x, y, size) {
    const fill = 'rgba(56,45,49,.18)';
    const stroke = 'rgba(56,45,49,.75)';
    if (fn === 'object') return `<rect x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    if (fn === 'recipient') return `<path d="M${x} ${y - size / 2} L${x + size / 2} ${y + size / 2} L${x - size / 2} ${y + size / 2} Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    if (fn === 'topic') return `<circle cx="${x}" cy="${y}" r="${size / 2}" fill="none" stroke="${stroke}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${size / 4}" fill="${fill}"/>`;
    if (fn === 'contrast' || fn === 'cause' || fn === 'intent') return `<path d="M${x - size / 2} ${y} Q${x} ${y - size / 2} ${x + size / 2} ${y} Q${x} ${y + size / 2} ${x - size / 2} ${y} Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    if (fn === 'past' || fn === 'present' || fn === 'future') return `<g fill="none" stroke="${stroke}" stroke-width="2"><circle cx="${x}" cy="${y}" r="${size / 2}" fill="${fill}"/><path d="M${x} ${y} L${x} ${y - size / 3} M${x} ${y} L${x + size / 3} ${y}"/></g>`;
    if (fn === 'additive') return `<path d="M${x - size / 2} ${y} L${x + size / 2} ${y} M${x} ${y - size / 2} L${x} ${y + size / 2}" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>`;
    return `<circle cx="${x}" cy="${y}" r="${size / 2}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  }

  function cardVisual(cardId, w, h) {
    const card = D.CARDS[cardId];
    if (!card) return '';
    const text = D.t('card.' + cardId + '.text');
    const sub = D.lang() === 'en' ? D.fnLabel(card.fn) : '';
    return `<rect class="card-bg" width="${w}" height="${h}" rx="8"/>
      ${shapeSvg(card.fn, 18, h / 2, 16)}
      <text class="card-text" x="${w / 2 + 6}" y="${h / 2 + (sub ? 2 : 9)}" text-anchor="middle" font-size="${w > 100 ? 30 : 26}" aria-hidden="true">${D.esc(text)}</text>
      ${sub ? `<text class="card-sub" x="${w / 2 + 6}" y="${h - 8}" text-anchor="middle" font-size="16" aria-hidden="true">${D.esc(sub)}</text>` : ''}`;
  }

  function svgCard(cardId, x, y, w, h, action, opts = {}) {
    const card = D.CARDS[cardId];
    if (!card) return '';
    const text = D.t('card.' + cardId + '.text');
    const aria = D.t('card.' + cardId + '.aria');
    return `<g class="card fn-${card.fn}${action ? '' : ' static'}${opts.placed ? ' placed' : ''}" ${action ? `data-ga-action="${D.esc(action)}" role="button" tabindex="0"` : ''} ${opts.tray ? `data-card="${cardId}" data-card-label="${D.esc(text)}"` : ''} aria-label="${D.esc(aria)}" transform="translate(${x} ${y})">
      ${cardVisual(cardId, w, h)}
      ${focusRing(w, h, 9)}
    </g>`;
  }

  function slotGroup(S, slot, x, y, w, h, legal) {
    const filled = S.case.slots[slot.id];
    const selected = S.case.selectedSlot === slot.id;
    const canSelect = legal.has('select-' + slot.id);
    const canRemove = legal.has('remove-' + slot.id);
    const canDeselect = selected && legal.has('deselect');
    const action = filled ? (canRemove ? 'remove-' + slot.id : null) : (selected ? (canDeselect ? 'deselect' : null) : (canSelect ? 'select-' + slot.id : null));
    const label = slotLabel(slot);
    const aria = filled ? D.t('aria.remove', { label }) : D.t('aria.slot', { label });
    return `<g class="slot${selected ? ' selected' : ''}${filled ? ' filled' : ''}" ${action ? `data-ga-action="${D.esc(action)}" role="button" tabindex="0"` : ''} data-slot="${D.esc(slot.id)}" aria-label="${D.esc(aria)}" transform="translate(${x} ${y})">
      <rect class="slot-bg" width="${w}" height="${h}" rx="8"/>
      ${filled ? cardVisual(filled, w, h) : `<text x="${w / 2}" y="${h <= 52 ? 16 : 22}" text-anchor="middle" font-size="${h <= 52 ? 12 : 16}" font-weight="700" fill="${D.art.colors.ink2}" aria-hidden="true">${D.esc(label)}</text><text x="${w - 9}" y="${h - 8}" text-anchor="end" font-size="${h <= 52 ? 18 : 28}" fill="rgba(56,45,49,.45)" aria-hidden="true">＋</text>`}
      ${focusRing(w, h, 9)}
    </g>`;
  }

  function paperAction(label, action, x, y, w, h, kind, opts = {}) {
    const disabled = !action;
    return `<g class="paper-action ${kind}${disabled ? ' disabled' : ''}${opts.pulse ? ' svg-pulse' : ''}" ${action ? `data-ga-action="${D.esc(action)}" role="button" tabindex="0"` : ''} aria-label="${D.esc(opts.aria || label)}" transform="translate(${x} ${y})">
      <rect class="btn-bg" width="${w}" height="${h}" rx="10"/>
      <text class="btn-text" x="${w / 2}" y="${h / 2 + 9}" text-anchor="middle" aria-hidden="true">${D.esc(label)}</text>
      ${focusRing(w, h, 11)}
    </g>`;
  }

  function sentenceStripSvg(S, c) {
    const legal = D.legalIds();
    const many = c.frames.length >= 3;
    const two = c.frames.length > 1;
    const font = many ? 24 : two ? 30 : 36;
    const slotW = many ? 76 : two ? 88 : 104;
    const slotH = many ? 38 : two ? 48 : 64;
    const rowGap = many ? 40 : two ? 48 : 0;
    const baseY = many ? 735 : two ? 790 : 824;
    const trayY = many ? 890 : 884;
    const cardW = many ? 82 : 106;
    const cardH = many ? 56 : 70;
    const cardGap = many ? 6 : 8;
    const panelY = many ? 640 : 700;
    const panelH = many ? 350 : 290;
    const titleY = many ? 676 : 740;
    const actionH = many ? 56 : 68;
    const used = new Set(Object.values(S.case.slots));
    const order = S.case.order || c.cards;
    const canReplay = legal.has('replay');
    const canVerdict = legal.has('open-verdict');
    const stripHint = S.case.selectedSlot ? D.t('stage.selected') : canVerdict ? D.t('stage.complete') : canReplay ? D.t('stage.needReplay') : D.t('stage.verdictLocked');
    let out = `<g class="sentence-strip" role="group" aria-label="${D.esc(D.t('aria.sentence') + ': ' + D.sentenceText(S, c))}">
      <rect x="150" y="${panelY}" width="1300" height="${panelH}" rx="10" fill="${D.art.colors.paper4}" stroke="${D.art.colors.ink}" stroke-width="4"/>
      <rect x="164" y="${panelY + 14}" width="1272" height="${panelH - 28}" rx="6" fill="none" stroke="${D.art.colors.ink}" stroke-width="1.2" opacity=".25"/>
      <text x="190" y="${titleY}" font-size="22" font-weight="900" fill="${D.art.colors.ink}" aria-hidden="true">${D.esc(D.t('stage.sentence'))}</text>
      <text x="1410" y="${titleY}" font-size="18" text-anchor="end" fill="${D.art.colors.ink2}" aria-hidden="true">${D.esc(stripHint)}</text>`;
    c.frames.forEach((frame, fi) => {
      const y = baseY + fi * rowGap;
      let x = 190;
      for (const token of frame.tokens) {
        if (token.type === 'noun') {
          const text = c.nouns[token.noun].ko;
          const gap = token.gap || '';
          if (gap) x += font * 0.45;
          out += `<text x="${x}" y="${y}" font-size="${font}" font-weight="900" fill="${D.art.colors.ink}" aria-hidden="true">${D.esc(text)}</text>`;
          x += text.length * font * 0.96 + 8;
        } else if (token.type === 'text') {
          out += `<text x="${x}" y="${y}" font-size="${font}" font-weight="700" fill="${D.art.colors.ink}" aria-hidden="true">${D.esc(token.text)}</text>`;
          x += token.text.length * font * 0.9;
        } else if (token.type === 'slot') {
          const slot = c.slots.find((s) => s.id === token.slot);
          out += slotGroup(S, slot, x, y - slotH + 6, slotW, slotH, legal);
          x += slotW + 10;
        }
      }
    });
    out += `<text x="190" y="${trayY - 14}" font-size="20" font-weight="900" fill="${D.art.colors.teal}" aria-hidden="true">${D.esc(D.t('stage.tray'))}</text>`;
    let cx = 190;
    for (const cardId of order) {
      if (used.has(cardId)) continue;
      const action = S.case.selectedSlot && legal.has('place-' + S.case.selectedSlot + '-' + cardId)
        ? 'place-' + S.case.selectedSlot + '-' + cardId
        : null;
      out += svgCard(cardId, cx, trayY, cardW, cardH, action, { tray: true });
      cx += cardW + cardGap;
    }
    out += paperAction(D.t('stage.replay'), canReplay ? 'replay' : null, 1100, trayY - 4, 140, actionH, 'replay', { aria: D.t('aria.replay') });
    out += paperAction(D.t('stage.verdict'), canVerdict ? 'open-verdict' : null, 1270, trayY - 4, 150, actionH, 'verdict', { aria: D.t('aria.verdict') });
    out += `</g>`;
    return out;
  }

  function signActions() {
    const mk = (id, label, x, aria) => `<g class="paper-action start" data-ga-action="${D.esc(id)}" role="button" tabindex="0" aria-label="${D.esc(aria)}" transform="translate(${x} 590)">
      <rect class="btn-bg" width="140" height="84" rx="10" fill="${D.art.colors.paper4}"/>
      <text class="btn-text" x="70" y="52" text-anchor="middle" font-size="40" fill="${D.art.colors.ink}" aria-hidden="true">${D.esc(label)}</text>
      ${focusRing(140, 84, 10)}
    </g>`;
    return mk('sign-ga', D.t('sign.ga'), 600, D.t('sign.gaAria')) + mk('sign-eun', D.t('sign.eun'), 800, D.t('sign.eunAria'));
  }

  function introOverlay(S, c) {
    const max = c.introKeys.length - 1;
    const step = Math.max(0, Math.min(max, D.getIntroStep()));
    const panels = c.introKeys.map((key, i) => {
      const px = -370 + i * 370;
      return `<g transform="translate(${px} 0)">
        <rect x="-150" y="-110" width="300" height="220" rx="8" fill="${D.art.colors.paper4}" stroke="${i === step ? D.art.colors.mustard : D.art.colors.ink}" stroke-width="${i === step ? 6 : 3}"/>
        <text x="-128" y="-82" font-size="18" font-weight="900" fill="${D.art.colors.red}" aria-hidden="true">${i + 1}</text>
        <g transform="translate(0 -10)" aria-hidden="true">${D.art.introPanelArt(c.id, i)}</g>
      </g>`;
    }).join('');
    const lines = D.wrapText(D.t(c.introKeys[step]), 32);
    return `<g class="intro-overlay" transform="translate(800 390)">
      <rect x="-570" y="-310" width="1140" height="620" rx="12" fill="${D.art.colors.paper2}" stroke="${D.art.colors.ink}" stroke-width="5"/>
      <rect x="-546" y="-286" width="1092" height="572" rx="6" fill="${D.art.colors.paper}" stroke="${D.art.colors.ink}" stroke-width="2"/>
      <text x="0" y="-250" text-anchor="middle" font-size="22" fill="${D.art.colors.teal}" font-weight="800" aria-hidden="true">${D.esc(D.t('stage.intro'))}</text>
      <text x="0" y="-214" text-anchor="middle" font-size="34" font-weight="900" fill="${D.art.colors.ink}" font-family="serif">${D.esc(D.t(c.titleKey))}</text>
      <g transform="translate(0 -30)">${panels}</g>
      ${lines.map((line, i) => `<text x="0" y="${105 + i * 34}" text-anchor="middle" font-size="27" font-weight="700" fill="${D.art.colors.ink}">${D.esc(line)}</text>`).join('')}
      <text x="0" y="214" text-anchor="middle" font-size="18" fill="${D.art.colors.ink2}" aria-hidden="true">${D.esc(D.t('intro.step', { n: step + 1 }))}</text>
      <g class="paper-action replay" data-intro-next="1" role="button" tabindex="0" aria-label="${D.esc(D.t('intro.next'))}" transform="translate(-250 250)">
        <rect class="btn-bg" width="210" height="62" rx="10"/>
        <text class="btn-text" x="105" y="40" text-anchor="middle" font-size="24" aria-hidden="true">${D.esc(step >= max ? D.t('intro.next') : D.t('intro.next'))}</text>
        ${focusRing(210, 62, 10)}
      </g>
      <g class="paper-action start svg-pulse" data-ga-action="start-case" role="button" tabindex="0" aria-label="${D.esc(D.t('aria.start'))}" transform="translate(40 250)">
        <rect class="btn-bg" width="250" height="62" rx="10"/>
        <text class="btn-text" x="125" y="40" text-anchor="middle" font-size="24" aria-hidden="true">${D.esc(D.t('intro.start'))}</text>
        ${focusRing(250, 62, 10)}
      </g>
    </g>`;
  }

  function lessonSlotSvg(S, slot, x, y, w, h) {
    const lesson = S.lesson || {};
    const filled = (lesson.slots || {})[slot.id];
    const selected = lesson.selectedSlot === slot.id;
    const legal = D.legalIds();
    const action = filled ? null : selected ? (legal.has('lesson-deselect') ? 'lesson-deselect' : null) : (legal.has('lesson-select-' + slot.id) ? 'lesson-select-' + slot.id : null);
    const label = D.t(slot.labelKey);
    return `<g class="slot${selected ? ' selected' : ''}${filled ? ' filled' : ''}" ${action ? `data-ga-action="${D.esc(action)}" role="button" tabindex="0"` : ''} aria-label="${D.esc(label)}" transform="translate(${x} ${y})">
      <rect class="slot-bg" width="${w}" height="${h}" rx="8"/>
      ${filled ? cardVisual(filled, w, h) : `<text x="${w / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="${D.art.colors.ink2}" aria-hidden="true">${D.esc(label)}</text><text x="${w - 9}" y="${h - 8}" text-anchor="end" font-size="20" fill="rgba(56,45,49,.45)" aria-hidden="true">＋</text>`}
      ${focusRing(w, h, 9)}
    </g>`;
  }

  function lessonOverlay(S) {
    const lesson = S.lesson || { slots: {}, attempts: 0, done: false };
    const legal = D.legalIds();
    const l = D.K.def.lesson;
    const cols = D.art.colors;
    const done = Boolean(lesson.done);
    const selected = lesson.selectedSlot;
    const slots = l.slots || [];
    const catSlot = slots.find((slot) => slot.id === 'cat');
    const magpieSlot = slots.find((slot) => slot.id === 'magpie');
    const used = new Set(Object.values(lesson.slots || {}));
    const step = !lesson.slots.cat ? 'cat' : !lesson.slots.magpie ? 'magpie' : '';
    const hint = done ? D.t('lesson.done') : S.hintLevel > 0 ? D.t('lesson.hint') : D.t('lesson.goal');
    let out = `<g class="intro-overlay lesson-overlay" transform="translate(800 500)">
      <rect x="-620" y="-440" width="1240" height="880" rx="14" fill="${cols.paper2}" stroke="${cols.ink}" stroke-width="5"/>
      <rect x="-594" y="-414" width="1188" height="828" rx="8" fill="${cols.paper}" stroke="${cols.ink}" stroke-width="2"/>
      <text x="0" y="-356" text-anchor="middle" font-size="22" fill="${cols.teal}" font-weight="800" aria-hidden="true">${D.esc(D.t('hud.lesson'))}</text>
      <text x="0" y="-312" text-anchor="middle" font-size="36" font-weight="900" fill="${cols.ink}" font-family="serif">${D.esc(D.t('lesson.title'))}</text>
      <text x="0" y="-272" text-anchor="middle" font-size="21" fill="${cols.ink2}">${D.esc(D.t('lesson.goal'))}</text>
      <g transform="translate(0 -190)">
        <text x="-540" y="0" font-size="32" font-weight="900" fill="${cols.ink}" aria-hidden="true">${D.esc(l.nouns.cat.ko)}</text>
        ${lessonSlotSvg(S, catSlot, -430, -46, 120, 58)}
        <text x="-290" y="0" font-size="31" font-weight="700" fill="${cols.ink}" aria-hidden="true">창가에 앉았다.</text>
        <text x="-540" y="96" font-size="32" font-weight="900" fill="${cols.ink}" aria-hidden="true">${D.esc(l.nouns.magpie.ko)}</text>
        ${lessonSlotSvg(S, magpieSlot, -430, 50, 120, 58)}
        <text x="-290" y="96" font-size="31" font-weight="700" fill="${cols.ink}" aria-hidden="true">책장에 앉았다.</text>
      </g>
      <g transform="translate(0 -20)">
        <rect x="-560" y="-20" width="1120" height="130" rx="10" fill="${cols.paper4}" stroke="${cols.ink}" stroke-width="3"/>
        <text x="0" y="22" text-anchor="middle" font-size="23" font-weight="700" fill="${cols.ink}">${D.esc(done ? D.t('lesson.contrast') : D.t('lesson.prompt'))}</text>
        <text x="0" y="62" text-anchor="middle" font-size="20" fill="${done ? cols.teal : cols.ink2}">${D.esc(hint)}</text>
        ${lesson.attempts > 0 && !done ? `<text x="0" y="94" text-anchor="middle" font-size="18" fill="${cols.red}">${D.esc(D.t('lesson.attempts', { n: lesson.attempts }))}</text>` : ''}
      </g>
      <g transform="translate(0 180)">
        <text x="-560" y="-32" font-size="20" font-weight="900" fill="${cols.teal}" aria-hidden="true">${D.esc(D.t('stage.tray'))}</text>`;
    if (done) {
      out += `<text x="0" y="34" text-anchor="middle" font-size="26" font-weight="800" fill="${cols.moss}">${D.esc(D.t('lesson.finished'))}</text>`;
    } else {
      let cx = -540;
      for (const cardId of l.cards) {
        const action = selected && !used.has(cardId) && legal.has('lesson-place-' + selected + '-' + cardId)
          ? 'lesson-place-' + selected + '-' + cardId : null;
        out += svgCard(cardId, cx, -8, 112, 74, action, { tray: true });
        cx += 124;
      }
      out += `<text x="-560" y="108" font-size="18" fill="${cols.ink2}">${D.esc(selected ? D.t('stage.selected') : step === 'cat' ? D.t('lesson.tapCat') : D.t('lesson.tapMagpie'))}</text>`;
    }
    out += `</g>`;
    if (done) {
      out += `<g class="paper-action start svg-pulse" data-ga-action="finish-lesson" role="button" tabindex="0" aria-label="${D.esc(D.t('lesson.finish'))}" transform="translate(-160 290)">
        <rect class="btn-bg" width="320" height="68" rx="10"/>
        <text class="btn-text" x="160" y="44" text-anchor="middle" font-size="24" aria-hidden="true">${D.esc(D.t('lesson.finish'))}</text>
        ${focusRing(320, 68, 10)}
      </g>`;
    }
    out += `</g>`;
    return out;
  }

  function lessonPin() {
    return `<g class="map-action lesson-pin" data-ga-action="enter-lesson" role="button" tabindex="0" aria-label="${D.esc(D.t('map.lesson'))}" transform="translate(800 800)">
      <rect x="-160" y="-52" width="320" height="104" rx="14" fill="${D.art.colors.paper4}" stroke="${D.art.colors.ink}" stroke-width="4"/>
      <text x="0" y="-14" text-anchor="middle" font-size="20" font-weight="900" fill="${D.art.colors.teal}" aria-hidden="true">${D.esc(D.t('hud.lesson'))}</text>
      <text x="0" y="20" text-anchor="middle" font-size="26" font-weight="900" fill="${D.art.colors.ink}" aria-hidden="true">${D.esc(D.t('map.lesson'))}</text>
      ${focusRing(320, 104, 14)}
    </g>`;
  }

  function resultAction(S, c) {
    const last = S.caseIndex >= D.CASES.length - 1;
    const id = last ? 'finish' : 'to-map';
    const label = last ? D.t('result.finish') : D.t('result.next');
    return `<g class="paper-action start" data-ga-action="${id}" role="button" tabindex="0" aria-label="${D.esc(label)}" transform="translate(660 586)">
      <rect class="btn-bg" width="280" height="70" rx="35" fill="${D.art.colors.mustard}"/>
      <text class="btn-text" x="140" y="45" text-anchor="middle" font-size="24" fill="${D.art.colors.ink}" aria-hidden="true">${D.esc(label)}</text>
      ${focusRing(280, 70, 35)}
    </g>`;
  }

  function galleryUiAction(x, y) {
    const label = D.t('gallery.open');
    return `<g class="paper-action replay" data-open-gallery="1" role="button" tabindex="0" aria-label="${D.esc(label)}" transform="translate(${x} ${y})">
      <rect class="btn-bg" width="190" height="60" rx="10"/>
      <text class="btn-text" x="95" y="39" text-anchor="middle" font-size="21" aria-hidden="true">${D.esc(D.t('gallery.short'))}</text>
      ${focusRing(190, 60, 10)}
    </g>`;
  }

  function resultStamp() {
    return `<g transform="translate(800 340)" aria-hidden="true">
      <circle cx="0" cy="0" r="160" fill="${D.art.colors.mustard}" opacity=".25"/>
      <circle cx="0" cy="0" r="120" fill="none" stroke="${D.art.colors.red}" stroke-width="10" stroke-dasharray="8 8" transform="rotate(-10)"/>
      <text x="0" y="20" text-anchor="middle" font-size="54" fill="${D.art.colors.red}" font-weight="900" transform="rotate(-8)">${D.esc(D.t('result.solved'))}</text>
    </g>`;
  }

  window.SDStageView = {
    configure,
    focusRing,
    sentenceStripSvg,
    signActions,
    introOverlay,
    lessonOverlay,
    lessonPin,
    resultAction,
    galleryUiAction,
    resultStamp
  };
})();
