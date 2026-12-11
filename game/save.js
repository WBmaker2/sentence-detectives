// Save v2 with non-destructive migration.
// Keeps older builds and unknown future saves instead of throwing progress away.
(() => {
  const KEY = 'sentence-detectives:save:v2';
  const LEGACY_V1 = 'sentence-detectives:save:v1';
  const BACKUP_PREFIX = 'sentence-detectives:save:backup:';
  const SCHEMA_VERSION = 2;
  const KNOWN_RULES = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'];

  function storage() {
    try {
      const probe = '__sd_storage_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return localStorage;
    } catch {
      return null;
    }
  }

  function readRaw() {
    const store = storage();
    if (!store) return { store: null, key: null, raw: null };
    let key = KEY;
    let raw = store.getItem(KEY);
    if (!raw) {
      raw = store.getItem(LEGACY_V1);
      if (raw) key = LEGACY_V1;
    }
    return { store, key, raw };
  }

  function parse(raw) {
    try {
      return { ok: true, value: JSON.parse(raw) };
    } catch (error) {
      return { ok: false, error };
    }
  }

  function clampIndex(value, max) {
    const n = Number.isInteger(value) ? value : 0;
    return Math.max(0, Math.min(max, n));
  }

  function caseIds(cases) {
    return new Set((cases || []).map((entry) => entry.id));
  }

  function normalizeSnapshot(snapshot, cases, notes) {
    if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return null;
    const max = Math.max(0, (cases || []).length - 1);
    const ids = caseIds(cases);
    const known = (id) => !id || ids.has(id);

    const next = { ...snapshot };
    next.caseIndex = clampIndex(next.caseIndex, max);
    next.mapChapter = [1, 2].includes(next.mapChapter) ? next.mapChapter : ((cases[next.caseIndex] || {}).chapter || 1);

    // A case that no longer exists is remapped to the nearest surviving case.
    if (next.case && next.case.id && !ids.has(next.case.id)) {
      const oldNumber = Number(next.case.number);
      let target = next.caseIndex;
      if (Number.isInteger(oldNumber)) {
        const byNumber = (cases || []).find((entry) => entry.number === oldNumber);
        if (byNumber) target = (cases || []).indexOf(byNumber);
      }
      target = clampIndex(target, max);
      next.caseIndex = target;
      next.case = {
        ...next.case,
        id: cases[target] ? cases[target].id : next.case.id
      };
      if (cases[target] && (!Number.isInteger(oldNumber) || cases[target].number !== oldNumber)) {
        notes.push({ kind: 'case-remapped', from: oldNumber, to: cases[target].number });
      }
    }

    next.solved = Array.isArray(next.solved) ? next.solved.filter((id) => ids.has(id)) : [];
    next.notebook = Array.isArray(next.notebook) ? next.notebook.filter((rule) => KNOWN_RULES.includes(rule)) : [];
    next.notebookExamples = next.notebookExamples && typeof next.notebookExamples === 'object' ? next.notebookExamples : {};
    next.gallery = normalizeGallery(next.gallery, ids);
    next.strict = Boolean(next.strict);
    next.harness = Boolean(next.harness);
    next.finished = Boolean(next.finished);
    next.failed = Boolean(next.failed);
    next.retractions = Number.isInteger(next.retractions) ? next.retractions : 0;
    next.noteViews = Number.isInteger(next.noteViews) ? next.noteViews : 0;
    // Hints are session-only by design, so a restored save starts at 0.
    next.hintLevel = 0;
    next.lessonDone = Boolean(next.lessonDone);
    next.chapterDone = next.chapterDone && typeof next.chapterDone === 'object' ? next.chapterDone : {};
    if (next.phase === 'lesson') {
      next.lesson = next.lesson && typeof next.lesson === 'object' ? next.lesson : { step: 0, slots: {}, done: false };
    }
    if (!next.case) {
      const base = (cases || [])[next.caseIndex];
      if (!base) return null;
      next.case = {
        id: base.id,
        clues: [],
        askUsed: false,
        slots: {},
        selectedSlot: null,
        verdictOpen: false,
        attempts: 3,
        replays: 0,
        lastReplay: null,
        wrongVerdicts: 0,
        order: base.cards.slice(),
        clueOrder: base.clues.map((clue) => clue.id),
        suspectOrder: base.suspects.map((suspect) => suspect.id)
      };
      notes.push({ kind: 'case-rebuilt' });
    }
    if (!known(next.case.id)) return null;
    next.events = [];
    return next;
  }

  function normalizeGallery(value, ids) {
    if (!Array.isArray(value)) return [];
    const out = [];
    const seen = new Set();
    for (const entry of value) {
      if (!entry || typeof entry !== 'object') continue;
      if (!ids.has(entry.caseId)) continue;
      const sentence = String(entry.sentence || '').slice(0, 160);
      const kind = String(entry.kind || 'wrong').slice(0, 32);
      if (!sentence) continue;
      const key = entry.caseId + '|' + kind + '|' + sentence;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ caseId: entry.caseId, kind, sentence });
      if (out.length >= 24) break;
    }
    return out;
  }

  function fromV1(data, cases, notes) {
    const snapshot = normalizeSnapshot(data.snapshot, cases, notes);
    if (!snapshot) return null;
    notes.push({ kind: 'migrated-v1' });
    return {
      schemaVersion: SCHEMA_VERSION,
      build: String(data.build || 'unknown'),
      savedAt: Number(data.savedAt) || Date.now(),
      snapshot,
      settings: data.settings || null
    };
  }

  function load({ build, cases }) {
    const { store, key, raw } = readRaw();
    if (!store) return { ok: false, reason: 'unavailable' };
    if (!raw) return { ok: false, reason: 'empty' };

    const parsed = parse(raw);
    if (!parsed.ok) {
      if (quarantine(store, raw)) store.removeItem(key);
      return { ok: false, reason: 'corrupt' };
    }
    const data = parsed.value;
    if (!data || typeof data !== 'object') {
      if (quarantine(store, raw)) store.removeItem(key);
      return { ok: false, reason: 'corrupt' };
    }

    const version = data.schemaVersion || data.version || 0;
    if (version > SCHEMA_VERSION) {
      // Keep the future save untouched. Starting over quarantines it first.
      return { ok: false, reason: 'future', raw };
    }

    const notes = [];
    let record;
    if (version === 1) {
      record = fromV1(data, cases, notes);
    } else if (version === SCHEMA_VERSION && data.snapshot) {
      const snapshot = normalizeSnapshot(data.snapshot, cases, notes);
      if (snapshot) {
        record = {
          schemaVersion: SCHEMA_VERSION,
          build: String(data.build || 'unknown'),
          savedAt: Number(data.savedAt) || Date.now(),
          snapshot,
          settings: data.settings || null
        };
      }
    } else {
      // Unknown shape. Try a snapshot field before giving up.
      const snapshot = normalizeSnapshot(data.snapshot, cases, notes);
      if (snapshot) record = { schemaVersion: SCHEMA_VERSION, build: 'unknown', savedAt: Date.now(), snapshot, settings: null };
    }

    if (!record) {
      if (quarantine(store, raw)) store.removeItem(key);
      return { ok: false, reason: 'corrupt' };
    }
    if (record.build && build && record.build !== build) notes.push({ kind: 'build-changed', from: record.build, to: build });
    if (key === LEGACY_V1) store.removeItem(LEGACY_V1);
    return { ok: true, record, notes, migrated: key === LEGACY_V1 };
  }

  function save({ build, snapshot, settings }) {
    const store = storage();
    if (!store || !snapshot) return { ok: false, reason: store ? 'empty' : 'unavailable' };
    try {
      store.setItem(KEY, JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        build,
        savedAt: Date.now(),
        snapshot,
        settings: settings || null
      }));
      store.removeItem(LEGACY_V1);
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: error && error.name === 'QuotaExceededError' ? 'quota' : 'unavailable' };
    }
  }

  function clear({ quarantineFirst = false } = {}) {
    const store = storage();
    if (!store) return;
    if (quarantineFirst) {
      const raw = store.getItem(KEY) || store.getItem(LEGACY_V1);
      if (raw && !quarantine(store, raw)) return;
    }
    store.removeItem(KEY);
    store.removeItem(LEGACY_V1);
  }

  function quarantine(store, raw) {
    if (!store || !raw) return false;
    try {
      store.setItem(BACKUP_PREFIX + Date.now(), raw);
      return true;
    } catch {
      // If the backup cannot be written, keep the original key untouched.
      return false;
    }
  }

  function backups() {
    const store = storage();
    if (!store) return [];
    const out = [];
    try {
      for (const key of Object.keys(store)) {
        if (key.startsWith(BACKUP_PREFIX)) out.push(key);
      }
    } catch { /* ignore */ }
    return out.sort();
  }

  window.SDSave = {
    KEY,
    LEGACY_V1,
    SCHEMA_VERSION,
    available: () => Boolean(storage()),
    load,
    save,
    clear,
    backups,
    normalizeSnapshot
  };
})();
