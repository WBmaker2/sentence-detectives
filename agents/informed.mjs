// Informed baseline: read the public evidence tags, then choose particles that
// match the slot's grammatical role and the noun's final sound.
export function act({ observation, legal }) {
  const has = (id) => legal.some((a) => a.id === id);
  const first = (prefix) => legal.find((a) => a.id.startsWith(prefix))?.id;
  if (observation.phase === 'sign') return has('sign-ga') ? 'sign-ga' : first('sign-');
  if (observation.phase === 'intro') return has('start-case') ? 'start-case' : first('start-');
  if (observation.phase === 'result') return has('to-map') ? 'to-map' : has('finish') ? 'finish' : first('to-');
  if (observation.phase === 'map') {
    if (has('enter-lesson')) return 'enter-lesson';
    return has('enter-case') ? 'enter-case' : first('enter-');
  }
  if (observation.phase === 'lesson') {
    const lesson = observation.lesson;
    if (!lesson) return first('lesson-') || first('enter-');
    if (lesson.done) return has('finish-lesson') ? 'finish-lesson' : first('finish-');
    if (lesson.selectedSlot) {
      const slot = lesson.slots.find((entry) => entry.id === lesson.selectedSlot);
      const fn = slot && slot.id === 'cat' ? 'topic' : 'subject';
      const card = (lesson.cards || []).find((entry) => !entry.used && entry.fn === fn &&
        (!slot || !slot.final || !entry.allomorph || entry.allomorph === 'any' || entry.allomorph === slot.final));
      if (card && has('lesson-place-' + lesson.selectedSlot + '-' + card.id)) return 'lesson-place-' + lesson.selectedSlot + '-' + card.id;
      if (has('lesson-deselect')) return 'lesson-deselect';
    }
    const empty = (lesson.slots || []).find((entry) => !entry.card);
    if (empty && has('lesson-select-' + empty.id)) return 'lesson-select-' + empty.id;
    return first('lesson-');
  }

  const found = (observation.clues || []).filter((clue) => clue.found);
  if (observation.verdictOpen) {
    const suspect = chooseSuspect(observation, found);
    return has('verdict-' + suspect) ? 'verdict-' + suspect : first('verdict-');
  }

  if (observation.phase === 'investigate') {
    for (const clue of observation.clues || []) {
      if (!clue.found && has('inspect-' + clue.id)) return 'inspect-' + clue.id;
    }
    if (observation.askAvailable) {
      const ask = legal.find((a) => a.id.startsWith('ask-'))?.id;
      if (ask) return ask;
    }

    const slots = observation.slots || [];
    const cards = observation.cards || [];
    if (observation.selectedSlot) {
      const slot = slots.find((s) => s.id === observation.selectedSlot);
      const card = chooseCard(slot, cards, observation, found);
      if (card && has('place-' + slot.id + '-' + card.id)) return 'place-' + slot.id + '-' + card.id;
      if (has('deselect')) return 'deselect';
    }

    const empty = slots.filter((slot) => !slot.card);
    for (const slot of empty) {
      const card = chooseCard(slot, cards, observation, found);
      if (card && has('select-' + slot.id)) return 'select-' + slot.id;
    }
    if (empty.length && has('select-' + empty[0].id)) return 'select-' + empty[0].id;
    if (has('open-verdict')) return 'open-verdict';
    if (has('replay')) return 'replay';
    if (empty.length && has('select-' + empty[0].id)) return 'select-' + empty[0].id;
  }

  return legal.find((a) => !a.idle)?.id || legal.find((a) => a.idle)?.id;
}

function evidenceValue(found, key) {
  for (const clue of found) {
    if (!clue.evidence) continue;
    for (const part of String(clue.evidence).split(';')) {
      const at = part.indexOf(':');
      if (at < 0) continue;
      if (part.slice(0, at) === key) return part.slice(at + 1);
    }
  }
  return undefined;
}

function chooseCard(slot, cards, observation, found) {
  if (!slot) return null;
  const role = slot.role;
  let fn = role;
  if (role === 'subject') fn = 'subject';
  else if (role === 'object') fn = 'object';
  else if (role === 'recipient') fn = 'recipient';
  else if (role === 'topic') fn = 'topic';
  else if (role === 'relation') fn = evidenceValue(found, 'relation') || 'contrast';
  else if (role === 'tense') fn = evidenceValue(found, 'tense') || 'past';
  const available = cards.filter((card) => !card.used);
  const exact = available.find((card) => card.fn === fn && (!slot.final || !card.allomorph || card.allomorph === 'any' || card.allomorph === slot.final));
  if (exact) return exact;
  return available.find((card) => card.fn === fn) || null;
}

function chooseSuspect(observation, found) {
  const suspects = observation.suspects || [];
  const agent = evidenceValue(found, 'agent');
  const relation = evidenceValue(found, 'relation');
  const tense = evidenceValue(found, 'tense');
  const wanted = agent || relation || tense;
  if (wanted && suspects.some((s) => s.id === wanted)) return wanted;
  const defended = evidenceValue(found, 'defended');
  if (defended && suspects.some((s) => s.id === defended)) return defended;
  return suspects[0]?.id;
}
