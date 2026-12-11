// View for Sentence Detectives. The world is an SVG paper theatre; the rules stay in rules.js.
(async function () {
  const t = await window.GAI18n;
  const K = window.GAKernel(window.GAME_RULES);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const EVAL = params.has('eval'); // ?fast=1 skips animation; ?eval=1 enables harness-only losses.
  const BUILD = '2026-12-12.1';
  const SETTINGS_KEY = 'sentence-detectives:settings:v1';
  const AUTO_KEY = 'sentence-detectives:auto-play';
  const CASES = K.def.cases;
  const CARDS = K.def.cards;

  const refs = {
    titleScreen: document.getElementById('title-screen'),
    titleArt: document.getElementById('title-art'),
    startBtn: document.getElementById('start-btn'),
    titleSaveNote: document.getElementById('title-save-note'),
    titleLang: document.getElementById('title-lang'),
    titleSound: document.getElementById('title-sound'),
    titleUpdates: document.getElementById('title-updates'),
    app: document.getElementById('app'),
    caseNumber: document.getElementById('case-number'),
    caseTitle: document.getElementById('case-title'),
    clueCounter: document.getElementById('clue-counter'),
    chapterDots: document.getElementById('chapter-dots'),
    notebookBtn: document.getElementById('notebook-btn'),
    galleryBtn: document.getElementById('gallery-btn'),
    soundBtn: document.getElementById('sound-btn'),
    readBtn: document.getElementById('read-btn'),
    langBtn: document.getElementById('lang-btn'),
    settingsBtn: document.getElementById('settings-btn'),
    pause: document.getElementById('pause'),
    main: document.getElementById('main'),
    world: document.getElementById('world'),
    stage: document.getElementById('stage'),
    casefile: document.getElementById('casefile'),
    fileClose: document.getElementById('file-close'),
    filePlace: document.getElementById('file-place'),
    fileGoal: document.getElementById('file-goal'),
    fileClues: document.getElementById('file-clues'),
    fileWitness: document.getElementById('file-witness'),
    fileReplay: document.getElementById('file-replay'),
    fileProgress: document.getElementById('file-progress'),
    portraitBoard: document.getElementById('portrait-board'),
    pauseMenu: document.getElementById('pause-menu'),
    pauseSettings: document.getElementById('pause-settings'),
    verdictModal: document.getElementById('verdict-modal'),
    verdictAttempts: document.getElementById('verdict-attempts'),
    verdictSuspects: document.getElementById('verdict-suspects'),
    notebookModal: document.getElementById('notebook-modal'),
    notebookPages: document.getElementById('notebook-pages'),
    notebookHint: document.getElementById('notebook-hint'),
    cardGuideList: document.getElementById('card-guide-list'),
    notebookClose: document.getElementById('notebook-close'),
    galleryModal: document.getElementById('gallery-modal'),
    galleryPages: document.getElementById('gallery-pages'),
    galleryClose: document.getElementById('gallery-close'),
    settingsModal: document.getElementById('settings-modal'),
    settingsClose: document.getElementById('settings-close'),
    settingsUpdates: document.getElementById('settings-updates'),
    updatesModal: document.getElementById('updates-modal'),
    updatesClose: document.getElementById('updates-close'),
    updatesPages: document.getElementById('updates-pages'),
    settingSound: document.getElementById('setting-sound'),
    settingMotion: document.getElementById('setting-motion'),
    settingRead: document.getElementById('setting-read'),
    settingReadRow: document.getElementById('setting-read-row'),
    settingLangKo: document.getElementById('setting-lang-ko'),
    settingLangEn: document.getElementById('setting-lang-en'),
    settingReset: document.getElementById('setting-reset'),
    confirmModal: document.getElementById('confirm-modal'),
    confirmYes: document.getElementById('confirm-yes'),
    confirmNo: document.getElementById('confirm-no'),
    endActions: document.getElementById('end-actions'),
    restartBtn: document.getElementById('restart-btn'),
    live: document.getElementById('live'),
    toast: document.getElementById('toast')
  };
  refs.stage.setAttribute('tabindex', '-1');

  let state = 'ready';
  let saveAvailable = false;
  let saveStatus = 'empty';
  let saveNotes = [];
  let quarantineOnStart = false;
  let notebookOpen = false;
  let galleryOpen = false;
  let galleryRule = null;
  let settingsOpen = false;
  let confirmOpen = false;
  let updatesOpen = false;
  let introStep = 0;
  let replayVisible = false;
  let replayTimer = 0;
  let toastTimer = 0;
  let announceTimer = 0;
  let lastTurn = -1;
  let booting = true;
  let verdictWasOpen = false;
  let suppressClick = false;
  let drag = null;
  let pendingConfirm = null;
  let lastFocusBeforeModal = null;
  let settings = loadSettings();
  let seed = Number(params.get('seed')) || 1;

  function lang() { return t.lang === 'en' ? 'en' : 'ko-KR'; }
  function reducedMotion() {
    // ?fast=1 is animation-only. Evaluation losses live behind ?eval=1.
    if (FAST) return true;
    if (settings.motion === 'reduce') return true;
    if (settings.motion === 'auto' && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  }
  function isPortrait() {
    if (window.innerWidth <= 700) return true;
    return Boolean(window.matchMedia && matchMedia('(orientation: portrait) and (max-width: 900px)').matches);
  }
  function isCompactBoard() {
    return !isPortrait() && window.innerWidth > 700 && window.innerWidth <= 1120;
  }
  function usesBoard() {
    return isPortrait() || isCompactBoard();
  }
  function isDrawer() {
    if (isPortrait()) return true;
    return Boolean(window.matchMedia && matchMedia('(orientation: landscape) and (max-width: 900px)').matches);
  }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { sound: true, motion: 'auto', read: false };
      const data = JSON.parse(raw);
      return {
        sound: data.sound !== false,
        motion: data.motion === 'reduce' ? 'reduce' : 'auto',
        read: data.read === true
      };
    } catch {
      return { sound: true, motion: 'auto', read: false };
    }
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* storage unavailable */ }
  }
  function applyReducedMotion() {
    document.documentElement.dataset.reducedMotion = reducedMotion() ? 'true' : 'false';
  }
  function caseOf(S) { return CASES[S.caseIndex] || CASES[0]; }
  function needsLesson(S) {
    const index = CASES.findIndex((entry) => entry.id === 'case-05-library');
    return !S.lessonDone && S.caseIndex === (index > 0 ? index - 1 : CASES.length - 2);
  }
  function mapChapterOf(S) { return S.mapChapter || caseOf(S).chapter || 1; }
  function casesOfChapter(chapter) { return CASES.filter((entry) => (entry.chapter || 1) === chapter); }
  function solvedText(S) { return t('hud.solved', { solved: S.solved.length, total: CASES.length }); }
  function legalIds() { return new Set(K.api.legalActions().map((a) => a.id)); }
  function sentenceText(S, c) {
    let out = '';
    c.frames.forEach((frame, fi) => {
      if (fi > 0) out += ' ';
      for (const token of frame.tokens) {
        if (token.type === 'noun') out += (token.gap || '') + c.nouns[token.noun].ko;
        else if (token.type === 'slot') {
          const card = S.case.slots[token.slot];
          out += card && CARDS[card] ? CARDS[card].text : '□';
        } else out += token.text;
      }
    });
    return out;
  }
  function fnLabel(fn) { return t('fn.' + fn); }
  function shapeChar(fn) {
    return ({ subject: '●', object: '■', recipient: '▲', topic: '◎', contrast: '◆', cause: '◆', past: '◔', present: '◔', future: '◔', additive: '＋' })[fn] || '●';
  }
  function wrapText(text, maxChars) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      if (!line) { line = word; continue; }
      if ((line + ' ' + word).length <= maxChars) line += ' ' + word;
      else { lines.push(line); line = word; }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  }

  function showToast(text) {
    if (!text) return;
    refs.toast.textContent = text;
    refs.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { refs.toast.hidden = true; }, 2800);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    refs.toast.hidden = true;
  }
  function announce(text) {
    if (!text) return;
    clearTimeout(announceTimer);
    refs.live.textContent = '';
    announceTimer = setTimeout(() => { refs.live.textContent = text; }, 30);
  }

  function persist() {
    try {
      if (K.api.status() !== 'playing' || state === 'ready') {
        window.SDSave.clear();
        return;
      }
      const snapshot = K.api.snapshot();
      window.SDSave.save({ build: BUILD, snapshot, settings });
    } catch { /* storage unavailable */ }
  }
  function restoreSave() {
    try {
      const loaded = window.SDSave.load({ build: BUILD, cases: CASES });
      saveNotes = loaded.notes || [];
      if (!loaded.ok) {
        saveStatus = loaded.reason || 'empty';
        quarantineOnStart = loaded.reason === 'future';
        saveAvailable = false;
        return false;
      }
      K.api.restore(loaded.record.snapshot);
      if (K.api.status() !== 'playing') {
        window.SDSave.clear();
        saveStatus = 'empty';
        return false;
      }
      saveStatus = loaded.migrated ? 'migrated' : 'ok';
      saveAvailable = true;
      return true;
    } catch {
      saveStatus = 'corrupt';
      saveAvailable = false;
      return false;
    }
  }
  function clearSave() {
    try { window.SDSave.clear(); } catch { /* storage unavailable */ }
    saveAvailable = false;
    saveStatus = 'empty';
    quarantineOnStart = false;
  }

  function setState(next) {
    state = next;
    updateInert();
    document.documentElement.dataset.gaState = next;
    if (next === 'ended') closeUiModals();
    refs.titleScreen.hidden = next !== 'ready';
    refs.app.hidden = next === 'ready';
    refs.pause.hidden = next !== 'playing';
    refs.pauseMenu.hidden = next !== 'paused';
    refs.endActions.hidden = next !== 'ended';
    if (next === 'ended') {
      refs.restartBtn.textContent = K.api.status() === 'lost' ? t('lost.restart') : t('ending.restart');
    }
    if (next === 'ready') {
      setTimeout(() => refs.startBtn.focus({ preventScroll: true }), 30);
    } else if (next === 'paused') {
      setTimeout(() => {
        const resume = refs.pauseMenu.querySelector('[data-ga-ui="resume"]');
        if (resume) resume.focus({ preventScroll: true });
      }, 30);
    }
  }

  function renderTitle() {
    refs.titleArt.innerHTML = window.SD_ART.title({
      sign: t('sign.title'),
      signHint: t('sign.prompt')
    });
    refs.startBtn.textContent = saveAvailable ? t('ready.continue') : t('ready.start');
    const note = saveAvailable
      ? (saveStatus === 'migrated' ? t('save.migrated') : t('ready.saved'))
      : saveStatus === 'corrupt' ? t('save.corrupt')
        : saveStatus === 'future' ? t('save.future')
          : saveStatus === 'unavailable' ? t('save.unavailable')
            : '';
    refs.titleSaveNote.hidden = !note;
    refs.titleSaveNote.textContent = note;
    refs.titleLang.textContent = lang() === 'ko-KR' ? 'English' : '한국어';
    refs.titleLang.setAttribute('aria-label', t('aria.language') + ' · ' + refs.titleLang.textContent);
    refs.titleSound.textContent = '♪';
    refs.titleSound.classList.toggle('muted', !settings.sound);
    refs.titleSound.setAttribute('aria-pressed', String(settings.sound));
    refs.titleSound.setAttribute('aria-label', settings.sound ? t('audio.on') : t('audio.off'));
  }

  function startGame() {
    if (!saveAvailable && quarantineOnStart) {
      window.SDSave.clear({ quarantineFirst: true });
      quarantineOnStart = false;
    }
    closeUiModals();
    applyReducedMotion();
    setState('playing');
    window.SDAudio.init();
    if (settings.sound) window.SDAudio.rain(true);
    render();
    focusFirstAction();
    if (saveAvailable) announce(t('ready.continue'));
    if (saveNotes.length) {
      const note = saveNotes.find((entry) => entry.kind === 'migrated-v1') || saveNotes[0];
      if (note) setTimeout(() => showToast(t('save.note.' + note.kind)), 300);
    }
  }
  function pauseGame() {
    if (state !== 'playing') return;
    setState('paused');
    window.SDAudio.rain(false);
    render();
  }
  function resumeGame() {
    if (state !== 'paused') return;
    setState('playing');
    if (settings.sound) window.SDAudio.rain(true);
    render();
    focusFirstAction();
  }
  function resetToTitle() {
    clearSave();
    window.SDAudio.rain(false);
    closeUiModals();
    K.api.reset(seed);
    lastTurn = K.S.turn;
    introStep = 0;
    replayVisible = false;
    clearTimeout(replayTimer);
    setState('ready');
    renderTitle();
    render();
  }
  function restartGame() {
    clearSave();
    closeUiModals();
    K.api.reset(seed);
    lastTurn = K.S.turn;
    introStep = 0;
    replayVisible = false;
    clearTimeout(replayTimer);
    setState('playing');
    window.SDAudio.init();
    if (settings.sound) window.SDAudio.rain(true);
    render();
    focusFirstAction();
  }
  function switchLang(next) {
    if ((next === 'en' && lang() === 'en') || (next === 'ko-KR' && lang() === 'ko-KR')) return;
    persist();
    if (state === 'playing' || state === 'paused') {
      try { sessionStorage.setItem(AUTO_KEY, '1'); } catch { /* ignore */ }
    }
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    if (params.get('seed')) url.searchParams.set('seed', params.get('seed'));
    location.href = url.toString();
  }
  function toggleSound() {
    settings.sound = !settings.sound;
    saveSettings();
    window.SDAudio.setEnabled(settings.sound);
    if (settings.sound && state === 'playing') window.SDAudio.rain(true);
    else window.SDAudio.rain(false);
    updateSoundButtons();
    renderSettings();
  }
  function updateSoundButtons() {
    refs.soundBtn.textContent = '♪';
    refs.soundBtn.classList.toggle('muted', !settings.sound);
    refs.soundBtn.setAttribute('aria-pressed', String(settings.sound));
    refs.soundBtn.setAttribute('aria-label', settings.sound ? t('audio.on') : t('audio.off'));
    refs.titleSound.textContent = '♪';
    refs.titleSound.classList.toggle('muted', !settings.sound);
    refs.titleSound.setAttribute('aria-pressed', String(settings.sound));
  }
  function speechSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  }
  function readText() {
    const S = K.S;
    if (!S) return '';
    const c = caseOf(S);
    if (S.phase === 'intro') return t(c.introKeys[Math.max(0, Math.min(c.introKeys.length - 1, introStep))]);
    if (S.phase === 'lesson') return t('lesson.title') + '. ' + t('lesson.goal');
    if (S.phase === 'investigate') {
      const parts = [t(c.goalKey)];
      for (const clue of c.clues) if (S.case.clues.includes(clue.id)) parts.push(t(clue.key));
      if (S.case.lastReplay) parts.push(S.case.lastReplay.sentence, t('replay.' + S.case.lastReplay.kind));
      return parts.join(' ');
    }
    if (S.phase === 'result') return t(c.headlineKey) + '. ' + t(c.resultKey);
    if (S.phase === 'map') return t('map.title') + '. ' + t('map.progress', { solved: S.solved.length });
    if (S.phase === 'end') return K.api.status() === 'won' ? t('ending.title') + '. ' + t('ending.body') : t('lost.title') + '. ' + t('lost.body');
    return '';
  }
  function speakCurrent() {
    const text = readText();
    if (!text) return;
    showToast(text);
    announce(text);
    if (!speechSupported()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.92;
      utterance.pitch = 1.02;
      window.speechSynthesis.speak(utterance);
    } catch { /* voice unavailable: the caption is still shown */ }
  }
  function toggleRead() {
    if (!speechSupported()) return;
    settings.read = !settings.read;
    saveSettings();
    renderSettings();
  }
  function toggleMotion() {
    settings.motion = settings.motion === 'auto' ? 'reduce' : 'auto';
    saveSettings();
    applyReducedMotion();
    renderSettings();
    render();
  }

  function openNotebook() {
    rememberFocus();
    notebookOpen = true;
    galleryOpen = false;
    galleryRule = null;
    settingsOpen = false;
    confirmOpen = false;
    updatesOpen = false;
    refs.updatesModal.hidden = true;
    refs.galleryModal.hidden = true;
    hideToast();
    renderNotebook();
    renderSettings();
    renderConfirm();
    refs.notebookModal.hidden = false;
    updateInert();
    setTimeout(() => refs.notebookClose.focus({ preventScroll: true }), 30);
    announce(t('notebook.title'));
  }
  function modalRoot() {
    if (confirmOpen) return refs.confirmModal.querySelector('.modal');
    if (updatesOpen) return refs.updatesModal.querySelector('.modal');
    if (galleryOpen) return refs.galleryModal.querySelector('.modal');
    if (settingsOpen) return refs.settingsModal.querySelector('.modal');
    if (notebookOpen) return refs.notebookModal.querySelector('.modal');
    if (state === 'paused') return refs.pauseMenu.querySelector('.modal');
    if (K.S && K.S.case && K.S.case.verdictOpen) return refs.verdictModal.querySelector('.modal');
    return null;
  }
  function updateInert() {
    const any = Boolean(modalRoot()) && state !== 'ready';
    if (refs.app) refs.app.inert = any;
    if (refs.titleScreen) refs.titleScreen.inert = any;
  }
  function rememberFocus() {
    if (!modalRoot()) lastFocusBeforeModal = document.activeElement;
  }
  function focusAfterModal() {
    const target = lastFocusBeforeModal;
    lastFocusBeforeModal = null;
    updateInert();
    if (target && document.contains(target) && target.offsetParent !== null && !target.closest('[inert]')) {
      target.focus({ preventScroll: true });
      return;
    }
    if (state === 'ready') refs.startBtn.focus({ preventScroll: true });
    else if (state === 'paused') {
      const resume = refs.pauseMenu.querySelector('[data-ga-ui="resume"]');
      if (resume) resume.focus({ preventScroll: true });
    } else if (state === 'ended') refs.restartBtn.focus({ preventScroll: true });
    else focusFirstAction();
  }
  function closeNotebook() {
    notebookOpen = false;
    refs.notebookModal.hidden = true;
    focusAfterModal();
  }
  function openSettings() {
    rememberFocus();
    settingsOpen = true;
    galleryOpen = false;
    refs.galleryModal.hidden = true;
    confirmOpen = false;
    updatesOpen = false;
    refs.updatesModal.hidden = true;
    hideToast();
    renderSettings();
    renderConfirm();
    refs.settingsModal.hidden = false;
    updateInert();
    setTimeout(() => refs.settingsClose.focus({ preventScroll: true }), 30);
  }
  function closeSettings() {
    settingsOpen = false;
    refs.settingsModal.hidden = true;
    if (pendingConfirm) { pendingConfirm = null; }
    focusAfterModal();
  }
  function openConfirm(kind) {
    rememberFocus();
    pendingConfirm = kind;
    confirmOpen = true;
    galleryOpen = false;
    refs.galleryModal.hidden = true;
    settingsOpen = false;
    updatesOpen = false;
    refs.updatesModal.hidden = true;
    renderSettings();
    refs.confirmModal.hidden = false;
    updateInert();
    setTimeout(() => refs.confirmYes.focus({ preventScroll: true }), 30);
  }
  function closeConfirm(reopenSettings = false) {
    confirmOpen = false;
    refs.confirmModal.hidden = true;
    if (reopenSettings) {
      settingsOpen = true;
      renderSettings();
      refs.settingsModal.hidden = false;
    updateInert();
      setTimeout(() => refs.settingsClose.focus({ preventScroll: true }), 30);
    }
  }
  function closeUiModals() {
    notebookOpen = false;
    galleryOpen = false;
    galleryRule = null;
    settingsOpen = false;
    confirmOpen = false;
    updatesOpen = false;
    pendingConfirm = null;
    refs.notebookModal.hidden = true;
    refs.galleryModal.hidden = true;
    refs.settingsModal.hidden = true;
    refs.confirmModal.hidden = true;
    refs.updatesModal.hidden = true;
  }
  function anyUiModal() { return notebookOpen || galleryOpen || settingsOpen || confirmOpen || updatesOpen; }
  function openUpdates() {
    rememberFocus();
    updatesOpen = true;
    galleryOpen = false;
    settingsOpen = false;
    confirmOpen = false;
    notebookOpen = false;
    hideToast();
    refs.settingsModal.hidden = true;
    refs.confirmModal.hidden = true;
    refs.notebookModal.hidden = true;
    refs.galleryModal.hidden = true;
    renderUpdates();
    refs.updatesModal.hidden = false;
    updateInert();
    setTimeout(() => refs.updatesClose.focus({ preventScroll: true }), 30);
  }
  function closeUpdates() {
    updatesOpen = false;
    refs.updatesModal.hidden = true;
    focusAfterModal();
  }
  function renderUpdates() {
    refs.updatesPages.innerHTML = `<section class="update-entry">
      <h3>${esc(t('updates.date'))}</h3>
      <ul>
        <li>${esc(t('updates.design'))}</li>
        <li>${esc(t('updates.build'))}</li>
        <li>${esc(t('updates.checks'))}</li>
      </ul>
    </section>`;
  }

  function renderSettings() {
    refs.settingSound.textContent = settings.sound ? 'ON' : 'OFF';
    refs.settingSound.setAttribute('aria-pressed', String(settings.sound));
    refs.settingMotion.textContent = settings.motion === 'reduce' ? t('settings.motion') : t('settings.auto');
    refs.settingMotion.setAttribute('aria-pressed', String(settings.motion === 'reduce'));
    if (refs.settingRead) refs.settingRead.textContent = settings.read ? 'ON' : 'OFF';
    if (refs.settingRead) refs.settingRead.setAttribute('aria-pressed', String(settings.read));
    if (refs.readBtn) refs.readBtn.hidden = !(speechSupported() && settings.read);
    if (refs.settingReadRow) refs.settingReadRow.hidden = !speechSupported();
    refs.settingLangKo.setAttribute('aria-pressed', String(lang() === 'ko-KR'));
    refs.settingLangEn.setAttribute('aria-pressed', String(lang() === 'en'));
    updateSoundButtons();
  }
  function renderConfirm() {
    refs.confirmModal.hidden = !confirmOpen;
  }

  function renderTopbar(S, c) {
    const phase = S.phase;
    if (phase === 'map') {
      refs.caseNumber.textContent = t('map.chapter' + mapChapterOf(S));
      refs.caseTitle.textContent = t('map.title');
      refs.clueCounter.textContent = solvedText(S);
    } else if (phase === 'lesson') {
      refs.caseNumber.textContent = t('hud.lesson');
      refs.caseTitle.textContent = t('lesson.short');
      refs.clueCounter.textContent = solvedText(S);
    } else if (phase === 'end') {
      refs.caseNumber.textContent = t('map.chapter' + mapChapterOf(S));
      refs.caseTitle.textContent = K.api.status() === 'lost' ? t('lost.short') : t('ending.short');
      refs.clueCounter.textContent = solvedText(S);
    } else {
      refs.caseNumber.textContent = t('hud.case', { number: c.number });
      refs.caseTitle.textContent = t(c.titleKey);
      if (phase === 'investigate') {
        refs.clueCounter.textContent = t('hud.clues', { found: S.case.clues.length, total: c.clues.length });
      } else if (phase === 'result') {
        refs.clueCounter.textContent = solvedText(S);
      } else {
        refs.clueCounter.textContent = t('hud.clues', { found: S.case.clues.length, total: c.clues.length });
      }
    }
    refs.clueCounter.classList.toggle('full', S.phase === 'investigate' && S.case.clues.length === c.clues.length);
    const solved = new Set(S.solved);
    const nextIndex = S.phase === 'map' ? Math.min(S.caseIndex + 1, CASES.length - 1) : S.caseIndex;
    refs.chapterDots.innerHTML = CASES.map((entry, i) => {
      const done = solved.has(entry.id);
      const next = !done && i === nextIndex && S.phase !== 'end';
      return `<i class="${done ? 'done' : next ? 'next' : ''}" aria-hidden="true"></i>`;
    }).join('');
    refs.langBtn.textContent = lang() === 'ko-KR' ? 'EN' : '한';
    refs.langBtn.setAttribute('aria-label', t('aria.language') + ' · ' + refs.langBtn.textContent);
    updateSoundButtons();
  }

  function clueCardMarkup(clue, found, index) {
    if (found) {
      return `<button class="clue-card found" type="button" data-focus-clue="${esc(clue.id)}" aria-label="${esc(t('aria.clue', { text: t(clue.key) }))}">
        <span class="clue-icon" aria-hidden="true">✓</span>
        <span class="clue-text">${esc(t(clue.key))}</span>
      </button>`;
    }
    return `<div class="clue-card unfound">
      <span class="clue-icon" aria-hidden="true">?</span>
      <span class="clue-text">${esc(t('stage.clues'))} ${index + 1} · ${esc(t('stage.locked'))}</span>
    </div>`;
  }

  function frameGlossMarkup(c) {
    if (lang() !== 'en' || !c.frameGloss) return '';
    const parts = c.frameGloss.full || c.frameGloss.fixed || [];
    if (!parts.length) return '';
    return `<div class="frame-gloss"><strong>${esc(t('stage.frameMeaning'))}</strong><br>${parts.map((part) => esc(part)).join(' ')}</div>`;
  }

  function renderCaseFile(S, c) {
    const phase = S.phase;
    const solved = new Set(S.solved);
    refs.fileClues.innerHTML = '';
    refs.fileWitness.hidden = true;
    refs.fileReplay.hidden = true;
    refs.fileProgress.innerHTML = '';

    if (phase === 'investigate' || phase === 'sign' || phase === 'intro') {
      refs.filePlace.textContent = `${t('hud.case', { number: c.number })} · ${t(c.placeKey)}`;
      refs.fileGoal.innerHTML = esc(t(c.goalKey)) + frameGlossMarkup(c);
      if (phase === 'investigate') {
        const order = S.case.clueOrder || c.clues.map((x) => x.id);
        refs.fileClues.innerHTML = order.map((id, i) => {
          const clue = c.clues.find((x) => x.id === id);
          return clue ? clueCardMarkup(clue, S.case.clues.includes(id), i) : '';
        }).join('');
        refs.fileWitness.hidden = false;
        if (S.case.askUsed) {
          refs.fileWitness.innerHTML = `<strong>${esc(t('stage.witness'))} · ${esc(t(c.witnessKey))}</strong><details class="witness-answer"><summary>${esc(t('stage.answer'))}</summary><p>${esc(t(c.barkKey))}</p></details>`;
        } else {
          refs.fileWitness.innerHTML = `<strong>${esc(t('stage.witness'))} · ${esc(t(c.witnessKey))}</strong><br>${esc(t(c.askKey))}<br><span class="modal-hint">${esc(t('stage.ask'))}</span>`;
        }
      }
      if (phase === 'investigate' && S.case.lastReplay) {
        refs.fileReplay.hidden = false;
        const meaning = lang() === 'en' && S.case.lastReplay.matches
          ? `<br><span class="modal-hint">${esc(t('stage.meaning'))}: ${esc(t(c.glossKey))}</span>`
          : '';
        refs.fileReplay.innerHTML = `<strong>${esc(t('replay.title'))}</strong><br>${esc(t('replay.' + S.case.lastReplay.kind))}<br><span class="modal-hint">${esc(S.case.lastReplay.sentence)}</span>${meaning}`;
      }
    } else if (phase === 'result') {
      refs.filePlace.textContent = `${t('hud.case', { number: c.number })} · ${t(c.placeKey)}`;
      refs.fileGoal.innerHTML = esc(t(c.goalKey)) + frameGlossMarkup(c);
      refs.fileClues.innerHTML = `<div class="clue-card found"><span class="clue-icon" aria-hidden="true">★</span><span class="clue-text"><strong>${esc(t(c.headlineKey))}</strong><br>${esc(t(c.resultKey))}</span></div>
        <div class="clue-card found"><span class="clue-icon" aria-hidden="true">▤</span><span class="clue-text">${esc(t('result.notebook'))}</span></div>`;
      refs.fileReplay.hidden = false;
      refs.fileReplay.innerHTML = `<strong>${esc(t('replay.title'))}</strong><br>${esc(t(c.resultKey))}`;
    } else if (phase === 'lesson') {
      refs.filePlace.textContent = t('lesson.title');
      refs.fileGoal.textContent = t('lesson.goal');
      refs.fileClues.innerHTML = `<div class="clue-card found"><span class="clue-icon" aria-hidden="true">▤</span><span class="clue-text">${esc(t('lesson.frame.1'))}<br>${esc(t('lesson.frame.2'))}</span></div>
        <div class="clue-card unfound"><span class="clue-icon" aria-hidden="true">?</span><span class="clue-text">${esc(t('lesson.hint'))}</span></div>`;
      refs.fileWitness.hidden = true;
    } else if (phase === 'map') {
      const chapter = mapChapterOf(S);
      const list = casesOfChapter(chapter);
      const nextGlobal = CASES[Math.min(S.caseIndex + 1, CASES.length - 1)];
      const nextLocal = list.findIndex((entry) => entry.id === (nextGlobal && nextGlobal.id));
      const lessonGate = needsLesson(S);
      refs.filePlace.textContent = `${t('map.chapter' + chapter)} · ${t('map.title')}`;
      refs.fileGoal.textContent = t('map.progress', { solved: S.solved.length, total: CASES.length });
      refs.fileClues.innerHTML = list.map((entry, i) => {
        const done = solved.has(entry.id);
        const next = i === nextLocal && !lessonGate;
        const locked = i === nextLocal && lessonGate;
        return `<div class="clue-card ${done ? 'found' : 'unfound'}"><span class="clue-icon" aria-hidden="true">${done ? '✓' : next ? '→' : locked ? '▤' : '·'}</span><span class="clue-text"><strong>${esc(t(entry.titleKey))}</strong><br>${esc(done ? t('map.solved') : next ? t('map.next') : locked ? t('map.lessonLocked') : t('map.locked'))}</span></div>`;
      }).join('') + (lessonGate ? `<div class="clue-card found"><span class="clue-icon" aria-hidden="true">▤</span><span class="clue-text"><strong>${esc(t('lesson.title'))}</strong><br>${esc(t('map.lessonHint'))}</span></div>` : '');
    } else if (phase === 'end') {
      refs.filePlace.textContent = t('map.title');
      refs.fileGoal.textContent = solvedText(S);
      const title = K.api.status() === 'lost' ? t('lost.title') : t('ending.title');
      const body = K.api.status() === 'lost' ? t('lost.body') : t('ending.body');
      const extra = K.api.status() === 'lost' ? '' : t('ending.magpie');
      refs.fileClues.innerHTML = `<div class="clue-card found"><span class="clue-icon" aria-hidden="true">★</span><span class="clue-text"><strong>${esc(title)}</strong><br>${esc(body)}${extra ? '<br>' + esc(extra) : ''}</span></div>`;
    }
    refs.fileProgress.innerHTML = `${esc(t('stage.score', { solved: S.solved.length, total: CASES.length }))}<div class="mini-dots">${CASES.map((entry) => `<i class="${solved.has(entry.id) ? 'done' : ''}"></i>`).join('')}</div>`;
  }

  // ---------- SVG helpers ----------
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
    const card = CARDS[cardId];
    if (!card) return '';
    const text = t('card.' + cardId + '.text');
    const sub = lang() === 'en' ? fnLabel(card.fn) : '';
    return `<rect class="card-bg" width="${w}" height="${h}" rx="8"/>
      ${shapeSvg(card.fn, 18, h / 2, 16)}
      <text class="card-text" x="${w / 2 + 6}" y="${h / 2 + (sub ? 2 : 9)}" text-anchor="middle" font-size="${w > 100 ? 30 : 26}" aria-hidden="true">${esc(text)}</text>
      ${sub ? `<text class="card-sub" x="${w / 2 + 6}" y="${h - 8}" text-anchor="middle" font-size="16" aria-hidden="true">${esc(sub)}</text>` : ''}`;
  }
  function svgCard(cardId, x, y, w, h, action, opts = {}) {
    const card = CARDS[cardId];
    if (!card) return '';
    const text = t('card.' + cardId + '.text');
    const aria = t('card.' + cardId + '.aria');
    return `<g class="card fn-${card.fn}${action ? '' : ' static'}${opts.placed ? ' placed' : ''}" ${action ? `data-ga-action="${esc(action)}" role="button" tabindex="0"` : ''} ${opts.tray ? `data-card="${cardId}" data-card-label="${esc(text)}"` : ''} aria-label="${esc(aria)}" transform="translate(${x} ${y})">
      ${cardVisual(cardId, w, h)}
      ${focusRing(w, h, 9)}
    </g>`;
  }
  function slotLabel(slot) { return t(slot.labelKey); }
  function slotGroup(S, slot, x, y, w, h, legal) {
    const filled = S.case.slots[slot.id];
    const selected = S.case.selectedSlot === slot.id;
    const canSelect = legal.has('select-' + slot.id);
    const canRemove = legal.has('remove-' + slot.id);
    const canDeselect = selected && legal.has('deselect');
    const action = filled ? (canRemove ? 'remove-' + slot.id : null) : (selected ? (canDeselect ? 'deselect' : null) : (canSelect ? 'select-' + slot.id : null));
    const label = slotLabel(slot);
    const aria = filled ? t('aria.remove', { label }) : t('aria.slot', { label });
    return `<g class="slot${selected ? ' selected' : ''}${filled ? ' filled' : ''}" ${action ? `data-ga-action="${esc(action)}" role="button" tabindex="0"` : ''} data-slot="${esc(slot.id)}" aria-label="${esc(aria)}" transform="translate(${x} ${y})">
      <rect class="slot-bg" width="${w}" height="${h}" rx="8"/>
      ${filled ? cardVisual(filled, w, h) : `<text x="${w / 2}" y="${h <= 52 ? 16 : 22}" text-anchor="middle" font-size="${h <= 52 ? 12 : 16}" font-weight="700" fill="${window.SD_ART.colors.ink2}" aria-hidden="true">${esc(label)}</text><text x="${w - 9}" y="${h - 8}" text-anchor="end" font-size="${h <= 52 ? 18 : 28}" fill="rgba(56,45,49,.45)" aria-hidden="true">＋</text>`}
      ${focusRing(w, h, 9)}
    </g>`;
  }
  function paperAction(label, action, x, y, w, h, kind, opts = {}) {
    const disabled = !action;
    return `<g class="paper-action ${kind}${disabled ? ' disabled' : ''}${opts.pulse ? ' svg-pulse' : ''}" ${action ? `data-ga-action="${esc(action)}" role="button" tabindex="0"` : ''} aria-label="${esc(opts.aria || label)}" transform="translate(${x} ${y})">
      <rect class="btn-bg" width="${w}" height="${h}" rx="10"/>
      <text class="btn-text" x="${w / 2}" y="${h / 2 + 9}" text-anchor="middle" aria-hidden="true">${esc(label)}</text>
      ${focusRing(w, h, 11)}
    </g>`;
  }

  function hotspots(S, c) {
    const legal = legalIds();
    const spots = window.SD_ART.spots(c.scene) || {};
    const out = [];
    for (const action of K.api.legalActions()) {
      if (action.clue) {
        const clue = c.clues.find((x) => x.id === action.clue);
        const spot = clue && spots[clue.scene];
        if (!spot) continue;
        const target = t(clue.key);
        out.push(`<g class="hotspot" data-ga-action="${esc(action.id)}" data-spot="${esc(clue.id)}" role="button" tabindex="0" aria-label="${esc(t('aria.inspect', { target }))}" transform="translate(${spot.x} ${spot.y})">
          <circle class="ring" r="${spot.r}"/>
          <circle class="glass" r="${Math.max(18, spot.r * 0.42)}" fill="rgba(251,241,216,.88)" stroke="${window.SD_ART.colors.ink}" stroke-width="3"/>
          ${window.SD_ART ? `<g transform="translate(0 0) scale(.9)"><circle cx="0" cy="0" r="11" fill="none" stroke="${window.SD_ART.colors.mustard}" stroke-width="4"/><line x1="8" y1="8" x2="18" y2="18" stroke="${window.SD_ART.colors.ink}" stroke-width="5" stroke-linecap="round"/></g>` : ''}
          <text class="tag-label" x="0" y="${spot.r + 22}" text-anchor="middle" aria-hidden="true">${esc(t('stage.inspect'))}</text>
          ${focusRing(spot.r * 2, spot.r * 2, 999)}
        </g>`);
      } else if (action.ask) {
        const spot = spots[c.witness];
        if (!spot) continue;
        out.push(`<g class="hotspot" data-ga-action="${esc(action.id)}" data-spot="witness" role="button" tabindex="0" aria-label="${esc(t('aria.ask', { witness: t(c.witnessKey) }))}" transform="translate(${spot.x} ${spot.y - 30})">
          <circle class="ring" r="${Math.max(36, spot.r * 0.55)}"/>
          <rect x="-38" y="-32" width="76" height="58" rx="14" fill="${window.SD_ART.colors.paper4}" stroke="${window.SD_ART.colors.ink}" stroke-width="3"/>
          <path d="M-8 26 L0 40 L8 26" fill="${window.SD_ART.colors.paper4}" stroke="${window.SD_ART.colors.ink}" stroke-width="3"/>
          <text x="0" y="10" text-anchor="middle" font-size="34" font-weight="900" fill="${window.SD_ART.colors.red}" aria-hidden="true">?</text>
          ${focusRing(76, 58, 14)}
        </g>`);
      }
    }
    for (const clue of c.clues) {
      if (!S.case.clues.includes(clue.id)) continue;
      const spot = spots[clue.scene];
      if (!spot) continue;
      out.push(`<g class="tick" data-spot="${esc(clue.id)}" transform="translate(${spot.x + spot.r * 0.55} ${spot.y - spot.r * 0.55})" aria-hidden="true">
        <circle r="16" fill="${window.SD_ART.colors.moss}" stroke="${window.SD_ART.colors.ink}" stroke-width="3"/>
        <path d="M-7 0 L-1 7 L8 -7" fill="none" stroke="${window.SD_ART.colors.paper4}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`);
    }
    return out.join('');
  }

  function sentenceStripSvg(S, c) {
    const legal = legalIds();
    const two = c.frames.length > 1;
    const font = two ? 30 : 36;
    const slotW = two ? 88 : 104;
    const slotH = two ? 48 : 64;
    const rowGap = two ? 48 : 0;
    const baseY = two ? 790 : 824;
    const trayY = 884;
    const cardW = 106;
    const cardH = 70;
    const cardGap = 8;
    const used = new Set(Object.values(S.case.slots));
    const order = S.case.order || c.cards;
    const canReplay = legal.has('replay');
    const canVerdict = legal.has('open-verdict');
    const stripHint = S.case.selectedSlot ? t('stage.selected') : canVerdict ? t('stage.complete') : canReplay ? t('stage.needReplay') : t('stage.verdictLocked');
    let out = `<g class="sentence-strip" role="group" aria-label="${esc(t('aria.sentence') + ': ' + sentenceText(S, c))}">
      <rect x="150" y="700" width="1300" height="290" rx="10" fill="${window.SD_ART.colors.paper4}" stroke="${window.SD_ART.colors.ink}" stroke-width="4"/>
      <rect x="164" y="714" width="1272" height="262" rx="6" fill="none" stroke="${window.SD_ART.colors.ink}" stroke-width="1.2" opacity=".25"/>
      <text x="190" y="740" font-size="22" font-weight="900" fill="${window.SD_ART.colors.ink}" aria-hidden="true">${esc(t('stage.sentence'))}</text>
      <text x="1410" y="740" font-size="18" text-anchor="end" fill="${window.SD_ART.colors.ink2}" aria-hidden="true">${esc(stripHint)}</text>`;
    c.frames.forEach((frame, fi) => {
      const y = baseY + fi * rowGap;
      let x = 190;
      for (const token of frame.tokens) {
        if (token.type === 'noun') {
          const text = c.nouns[token.noun].ko;
          const gap = token.gap || '';
          if (gap) x += font * 0.45;
          out += `<text x="${x}" y="${y}" font-size="${font}" font-weight="900" fill="${window.SD_ART.colors.ink}" aria-hidden="true">${esc(text)}</text>`;
          x += text.length * font * 0.96 + 8;
        } else if (token.type === 'text') {
          out += `<text x="${x}" y="${y}" font-size="${font}" font-weight="700" fill="${window.SD_ART.colors.ink}" aria-hidden="true">${esc(token.text)}</text>`;
          x += token.text.length * font * 0.9;
        } else if (token.type === 'slot') {
          const slot = c.slots.find((s) => s.id === token.slot);
          out += slotGroup(S, slot, x, y - slotH + 6, slotW, slotH, legal);
          x += slotW + 10;
        }
      }
    });
    out += `<text x="190" y="${trayY - 14}" font-size="20" font-weight="900" fill="${window.SD_ART.colors.teal}" aria-hidden="true">${esc(t('stage.tray'))}</text>`;
    let cx = 190;
    for (const cardId of order) {
      if (used.has(cardId)) continue;
      const action = S.case.selectedSlot && legal.has('place-' + S.case.selectedSlot + '-' + cardId)
        ? 'place-' + S.case.selectedSlot + '-' + cardId
        : null;
      out += svgCard(cardId, cx, trayY, cardW, cardH, action, { tray: true });
      cx += cardW + cardGap;
    }
    out += paperAction(t('stage.replay'), canReplay ? 'replay' : null, 1100, trayY - 4, 140, 68, 'replay', { aria: t('aria.replay') });
    out += paperAction(t('stage.verdict'), canVerdict ? 'open-verdict' : null, 1270, trayY - 4, 150, 68, 'verdict', { aria: t('aria.verdict') });
    out += `</g>`;
    return out;
  }

  function signActions() {
    const mk = (id, label, x, aria) => `<g class="paper-action start" data-ga-action="${esc(id)}" role="button" tabindex="0" aria-label="${esc(aria)}" transform="translate(${x} 590)">
      <rect class="btn-bg" width="140" height="84" rx="10" fill="${window.SD_ART.colors.paper4}"/>
      <text class="btn-text" x="70" y="52" text-anchor="middle" font-size="40" fill="${window.SD_ART.colors.ink}" aria-hidden="true">${esc(label)}</text>
      ${focusRing(140, 84, 10)}
    </g>`;
    return mk('sign-ga', t('sign.ga'), 600, t('sign.gaAria')) + mk('sign-eun', t('sign.eun'), 800, t('sign.eunAria'));
  }

  function introOverlay(S, c) {
    const max = c.introKeys.length - 1;
    const step = Math.max(0, Math.min(max, introStep));
    const panels = c.introKeys.map((key, i) => {
      const px = -370 + i * 370;
      return `<g transform="translate(${px} 0)">
        <rect x="-150" y="-110" width="300" height="220" rx="8" fill="${window.SD_ART.colors.paper4}" stroke="${i === step ? window.SD_ART.colors.mustard : window.SD_ART.colors.ink}" stroke-width="${i === step ? 6 : 3}"/>
        <text x="-128" y="-82" font-size="18" font-weight="900" fill="${window.SD_ART.colors.red}" aria-hidden="true">${i + 1}</text>
        <g transform="translate(0 -10)" aria-hidden="true">${window.SD_ART.introPanelArt(c.id, i)}</g>
      </g>`;
    }).join('');
    const lines = wrapText(t(c.introKeys[step]), 32);
    return `<g class="intro-overlay" transform="translate(800 390)">
      <rect x="-570" y="-310" width="1140" height="620" rx="12" fill="${window.SD_ART.colors.paper2}" stroke="${window.SD_ART.colors.ink}" stroke-width="5"/>
      <rect x="-546" y="-286" width="1092" height="572" rx="6" fill="${window.SD_ART.colors.paper}" stroke="${window.SD_ART.colors.ink}" stroke-width="2"/>
      <text x="0" y="-250" text-anchor="middle" font-size="22" fill="${window.SD_ART.colors.teal}" font-weight="800" aria-hidden="true">${esc(t('stage.intro'))}</text>
      <text x="0" y="-214" text-anchor="middle" font-size="34" font-weight="900" fill="${window.SD_ART.colors.ink}" font-family="serif">${esc(t(c.titleKey))}</text>
      <g transform="translate(0 -30)">${panels}</g>
      ${lines.map((line, i) => `<text x="0" y="${105 + i * 34}" text-anchor="middle" font-size="27" font-weight="700" fill="${window.SD_ART.colors.ink}">${esc(line)}</text>`).join('')}
      <text x="0" y="214" text-anchor="middle" font-size="18" fill="${window.SD_ART.colors.ink2}" aria-hidden="true">${esc(t('intro.step', { n: step + 1 }))}</text>
      <g class="paper-action replay" data-intro-next="1" role="button" tabindex="0" aria-label="${esc(t('intro.next'))}" transform="translate(-250 250)">
        <rect class="btn-bg" width="210" height="62" rx="10"/>
        <text class="btn-text" x="105" y="40" text-anchor="middle" font-size="24" aria-hidden="true">${esc(step >= max ? t('intro.next') : t('intro.next'))}</text>
        ${focusRing(210, 62, 10)}
      </g>
      <g class="paper-action start svg-pulse" data-ga-action="start-case" role="button" tabindex="0" aria-label="${esc(t('aria.start'))}" transform="translate(40 250)">
        <rect class="btn-bg" width="250" height="62" rx="10"/>
        <text class="btn-text" x="125" y="40" text-anchor="middle" font-size="24" aria-hidden="true">${esc(t('intro.start'))}</text>
        ${focusRing(250, 62, 10)}
      </g>
    </g>`;
  }

  function lessonSlotSvg(S, slot, x, y, w, h) {
    const lesson = S.lesson || {};
    const filled = (lesson.slots || {})[slot.id];
    const selected = lesson.selectedSlot === slot.id;
    const legal = legalIds();
    const action = filled ? null : selected ? (legal.has('lesson-deselect') ? 'lesson-deselect' : null) : (legal.has('lesson-select-' + slot.id) ? 'lesson-select-' + slot.id : null);
    const label = t(slot.labelKey);
    return `<g class="slot${selected ? ' selected' : ''}${filled ? ' filled' : ''}" ${action ? `data-ga-action="${esc(action)}" role="button" tabindex="0"` : ''} aria-label="${esc(label)}" transform="translate(${x} ${y})">
      <rect class="slot-bg" width="${w}" height="${h}" rx="8"/>
      ${filled ? cardVisual(filled, w, h) : `<text x="${w / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="${window.SD_ART.colors.ink2}" aria-hidden="true">${esc(label)}</text><text x="${w - 9}" y="${h - 8}" text-anchor="end" font-size="20" fill="rgba(56,45,49,.45)" aria-hidden="true">＋</text>`}
      ${focusRing(w, h, 9)}
    </g>`;
  }

  function lessonOverlay(S) {
    const lesson = S.lesson || { slots: {}, attempts: 0, done: false };
    const legal = legalIds();
    const l = K.def.lesson;
    const cols = window.SD_ART.colors;
    const done = Boolean(lesson.done);
    const selected = lesson.selectedSlot;
    const slots = l.slots || [];
    const catSlot = slots.find((slot) => slot.id === 'cat');
    const magpieSlot = slots.find((slot) => slot.id === 'magpie');
    const used = new Set(Object.values(lesson.slots || {}));
    const step = !lesson.slots.cat ? 'cat' : !lesson.slots.magpie ? 'magpie' : '';
    const hint = done ? t('lesson.done') : S.hintLevel > 0 ? t('lesson.hint') : t('lesson.goal');
    let out = `<g class="intro-overlay lesson-overlay" transform="translate(800 500)">
      <rect x="-620" y="-440" width="1240" height="880" rx="14" fill="${cols.paper2}" stroke="${cols.ink}" stroke-width="5"/>
      <rect x="-594" y="-414" width="1188" height="828" rx="8" fill="${cols.paper}" stroke="${cols.ink}" stroke-width="2"/>
      <text x="0" y="-356" text-anchor="middle" font-size="22" fill="${cols.teal}" font-weight="800" aria-hidden="true">${esc(t('hud.lesson'))}</text>
      <text x="0" y="-312" text-anchor="middle" font-size="36" font-weight="900" fill="${cols.ink}" font-family="serif">${esc(t('lesson.title'))}</text>
      <text x="0" y="-272" text-anchor="middle" font-size="21" fill="${cols.ink2}">${esc(t('lesson.goal'))}</text>
      <g transform="translate(0 -190)">
        <text x="-540" y="0" font-size="32" font-weight="900" fill="${cols.ink}" aria-hidden="true">${esc(l.nouns.cat.ko)}</text>
        ${lessonSlotSvg(S, catSlot, -430, -46, 120, 58)}
        <text x="-290" y="0" font-size="31" font-weight="700" fill="${cols.ink}" aria-hidden="true">창가에 앉았다.</text>
        <text x="-540" y="96" font-size="32" font-weight="900" fill="${cols.ink}" aria-hidden="true">${esc(l.nouns.magpie.ko)}</text>
        ${lessonSlotSvg(S, magpieSlot, -430, 50, 120, 58)}
        <text x="-290" y="96" font-size="31" font-weight="700" fill="${cols.ink}" aria-hidden="true">책장에 앉았다.</text>
      </g>
      <g transform="translate(0 -20)">
        <rect x="-560" y="-20" width="1120" height="130" rx="10" fill="${cols.paper4}" stroke="${cols.ink}" stroke-width="3"/>
        <text x="0" y="22" text-anchor="middle" font-size="23" font-weight="700" fill="${cols.ink}">${esc(done ? t('lesson.contrast') : t('lesson.prompt'))}</text>
        <text x="0" y="62" text-anchor="middle" font-size="20" fill="${done ? cols.teal : cols.ink2}">${esc(hint)}</text>
        ${lesson.attempts > 0 && !done ? `<text x="0" y="94" text-anchor="middle" font-size="18" fill="${cols.red}">${esc(t('lesson.attempts', { n: lesson.attempts }))}</text>` : ''}
      </g>
      <g transform="translate(0 180)">
        <text x="-560" y="-32" font-size="20" font-weight="900" fill="${cols.teal}" aria-hidden="true">${esc(t('stage.tray'))}</text>`;
    if (done) {
      out += `<text x="0" y="34" text-anchor="middle" font-size="26" font-weight="800" fill="${cols.moss}">${esc(t('lesson.finished'))}</text>`;
    } else {
      let cx = -540;
      for (const cardId of l.cards) {
        const action = selected && !used.has(cardId) && legal.has('lesson-place-' + selected + '-' + cardId)
          ? 'lesson-place-' + selected + '-' + cardId : null;
        out += svgCard(cardId, cx, -8, 112, 74, action, { tray: true });
        cx += 124;
      }
      out += `<text x="-560" y="108" font-size="18" fill="${cols.ink2}">${esc(selected ? t('stage.selected') : step === 'cat' ? t('lesson.tapCat') : t('lesson.tapMagpie'))}</text>`;
    }
    out += `</g>`;
    if (done) {
      out += `<g class="paper-action start svg-pulse" data-ga-action="finish-lesson" role="button" tabindex="0" aria-label="${esc(t('lesson.finish'))}" transform="translate(-160 290)">
        <rect class="btn-bg" width="320" height="68" rx="10"/>
        <text class="btn-text" x="160" y="44" text-anchor="middle" font-size="24" aria-hidden="true">${esc(t('lesson.finish'))}</text>
        ${focusRing(320, 68, 10)}
      </g>`;
    }
    out += `</g>`;
    return out;
  }

  function lessonPin() {
    return `<g class="map-action lesson-pin" data-ga-action="enter-lesson" role="button" tabindex="0" aria-label="${esc(t('map.lesson'))}" transform="translate(800 800)">
      <rect x="-160" y="-52" width="320" height="104" rx="14" fill="${window.SD_ART.colors.paper4}" stroke="${window.SD_ART.colors.ink}" stroke-width="4"/>
      <text x="0" y="-14" text-anchor="middle" font-size="20" font-weight="900" fill="${window.SD_ART.colors.teal}" aria-hidden="true">${esc(t('hud.lesson'))}</text>
      <text x="0" y="20" text-anchor="middle" font-size="26" font-weight="900" fill="${window.SD_ART.colors.ink}" aria-hidden="true">${esc(t('map.lesson'))}</text>
      ${focusRing(320, 104, 14)}
    </g>`;
  }

  function resultAction(S, c) {
    const last = S.caseIndex >= CASES.length - 1;
    const id = last ? 'finish' : 'to-map';
    const label = last ? t('result.finish') : t('result.next');
    return `<g class="paper-action start" data-ga-action="${id}" role="button" tabindex="0" aria-label="${esc(label)}" transform="translate(660 586)">
      <rect class="btn-bg" width="280" height="70" rx="35" fill="${window.SD_ART.colors.mustard}"/>
      <text class="btn-text" x="140" y="45" text-anchor="middle" font-size="24" fill="${window.SD_ART.colors.ink}" aria-hidden="true">${esc(label)}</text>
      ${focusRing(280, 70, 35)}
    </g>`;
  }

  function galleryUiAction(x, y) {
    const label = t('gallery.open');
    return `<g class="paper-action replay" data-open-gallery="1" role="button" tabindex="0" aria-label="${esc(label)}" transform="translate(${x} ${y})">
      <rect class="btn-bg" width="190" height="60" rx="10"/>
      <text class="btn-text" x="95" y="39" text-anchor="middle" font-size="21" aria-hidden="true">${esc(t('gallery.short'))}</text>
      ${focusRing(190, 60, 10)}
    </g>`;
  }

  function resultStamp() {
    return `<g transform="translate(800 340)" aria-hidden="true">
      <circle cx="0" cy="0" r="160" fill="${window.SD_ART.colors.mustard}" opacity=".25"/>
      <circle cx="0" cy="0" r="120" fill="none" stroke="${window.SD_ART.colors.red}" stroke-width="10" stroke-dasharray="8 8" transform="rotate(-10)"/>
      <text x="0" y="20" text-anchor="middle" font-size="54" fill="${window.SD_ART.colors.red}" font-weight="900" transform="rotate(-8)">${esc(t('result.solved'))}</text>
    </g>`;
  }

  function renderStage(S, c) {
    const portrait = isPortrait();
    const active = document.activeElement;
    const activeId = active && active.getAttribute ? active.getAttribute('data-ga-action') : null;
    const wasInStage = !!active && refs.stage.contains(active);
    const wasInBoard = !!active && refs.portraitBoard.contains(active);
    const boardLayout = usesBoard();
    refs.stage.setAttribute('viewBox', boardLayout ? '0 0 1600 720' : (() => {
      const rect = refs.stage.getBoundingClientRect();
      const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1.3;
      const width = Math.min(1600, 1000 * aspect);
      const x = (1600 - width) / 2;
      return `${x.toFixed(1)} 0 ${width.toFixed(1)} 1000`;
    })());
    refs.stage.setAttribute('preserveAspectRatio', boardLayout ? 'xMidYMid slice' : 'xMidYMid meet');
    const muteSceneText = S.phase === 'intro' || S.phase === 'result' || (S.phase === 'investigate' && replayVisible);
    const scene = `<g class="art-scene${muteSceneText ? ' scene-muted' : ''}" aria-hidden="true">${window.SD_ART.scene(c.scene)}</g>`;
    let html = '';
    if (S.phase === 'sign') {
      html = `<g class="art-scene" aria-hidden="true">${window.SD_ART.sign(S.signChoice, {
        place: t('hud.chapter'), prompt: t('sign.prompt'), gaResult: t('sign.gaResult'), eunResult: t('sign.eunResult'), after: t('sign.next'), pick: '가 / 은'
      })}</g>`;
      if (!boardLayout && !S.signChoice) html += signActions();
    } else if (S.phase === 'intro') {
      html = scene;
      if (!boardLayout) html += introOverlay(S, c);
    } else if (S.phase === 'investigate') {
      html = scene + hotspots(S, c);
      if (!boardLayout) html += sentenceStripSvg(S, c);
      if (replayVisible && S.case.lastReplay) {
        html += window.SD_ART.replayInset(
          S.case.lastReplay.kind,
          S.case.lastReplay.sentence || sentenceText(S, c),
          t('replay.' + S.case.lastReplay.kind),
          reducedMotion()
        );
      }
    } else if (S.phase === 'lesson') {
      html = scene;
      if (!boardLayout) html += lessonOverlay(S);
    } else if (S.phase === 'result') {
      html = scene;
      if (!boardLayout) {
        html += `<g aria-hidden="true">${window.SD_ART.newspaper({
          title: t(c.headlineKey), body: t(c.resultKey), color: c.scene,
          solved: true, notebook: t('result.notebook'), button: t(S.caseIndex >= CASES.length - 1 ? 'result.finish' : 'result.next'),
          newspaper: t('result.newspaper')
        })}</g>` + resultAction(S, c) + galleryUiAction(1000, 592);
      } else {
        html += resultStamp() + galleryUiAction(620, 720);
      }
    } else if (S.phase === 'map') {
      const chapter = mapChapterOf(S);
      const list = casesOfChapter(chapter);
      const lessonGate = needsLesson(S);
      const nextGlobal = CASES[Math.min(S.caseIndex + 1, CASES.length - 1)];
      const nextLocal = list.findIndex((entry) => entry.id === (nextGlobal && nextGlobal.id));
      const nextIndex = lessonGate ? -1 : (nextLocal >= 0 ? nextLocal : 0);
      html = `<g class="art-scene" aria-hidden="true">${window.SD_ART.map(S.solved, nextIndex, {
        title: t('map.title'), chapterTitle: t('map.chapter' + chapter), next: t('map.next'), solved: t('map.solved'), locked: t('map.locked'),
        caseIds: list.map((entry) => entry.id),
        caseNames: list.map((entry) => t(entry.mapKey || entry.titleKey))
      }, chapter)}</g>`;
      if (!boardLayout) {
        if (lessonGate) {
          html += lessonPin();
        } else {
          const spot = window.SD_ART.mapSpots(chapter)[nextIndex];
          html += `<g class="map-action" data-ga-action="enter-case" role="button" tabindex="0" aria-label="${esc(t('aria.enter'))}" transform="translate(${spot.x} ${spot.y})">
            <rect x="${-spot.r}" y="${-spot.r}" width="${spot.r * 2}" height="${spot.r * 2}" fill="transparent"/>
            <circle class="map-ring" r="${spot.r}" stroke="${window.SD_ART.colors.mustard}" fill="none" stroke-width="7"/>
            ${focusRing(spot.r * 2, spot.r * 2, 999)}
          </g>`;
        }
      }
      html += galleryUiAction(120, 800);
    } else if (S.phase === 'end') {
      const won = K.api.status() === 'won';
      html = `<g class="art-scene" aria-hidden="true">${won ? window.SD_ART.ending({
        title: t('ending.title'), body: t('ending.body'), note: t('ending.magpie'), restart: t('ending.restart')
      }) : window.SD_ART.lost({
        newspaper: t('result.newspaper'), title: t('lost.title'), body: t('lost.body'), body2: '', restart: t('lost.restart')
      })}</g>`;
    }
    refs.stage.innerHTML = html;
    refs.stage.setAttribute('aria-label', t('aria.stage') + ' · ' + t(c.titleKey));
    if ((wasInStage || wasInBoard) && activeId) {
      const escaped = activeId.replace(/["\\]/g, '\\$&');
      const next = refs.stage.querySelector(`[data-ga-action="${escaped}"]`) || refs.portraitBoard.querySelector(`[data-ga-action="${escaped}"]`);
      if (next) next.focus({ preventScroll: true });
      else focusFirstAction();
    }
  }

  function pCard(cardId, action, opts = {}) {
    const card = CARDS[cardId];
    if (!card) return '';
    const text = t('card.' + cardId + '.text');
    const aria = t('card.' + cardId + '.aria');
    const content = `<span class="shape" aria-hidden="true">${shapeChar(card.fn)}</span><span>${esc(text)}</span>`;
    if (action) {
      return `<button class="p-card fn-${card.fn}" type="button" data-ga-action="${esc(action)}" data-card="${cardId}" data-card-label="${esc(text)}" aria-label="${esc(aria)}">${content}</button>`;
    }
    return `<button class="p-card fn-${card.fn}" type="button" data-card="${cardId}" data-card-label="${esc(text)}" aria-label="${esc(aria)}">${content}</button>`;
  }

  function renderPortraitBoard(S, c) {
    if (!usesBoard()) { refs.portraitBoard.innerHTML = ''; return; }
    const legal = legalIds();
    if (S.phase === 'investigate') {
      const used = new Set(Object.values(S.case.slots));
      const order = S.case.order || c.cards;
      let sentence = '';
      c.frames.forEach((frame, fi) => {
        if (fi > 0) sentence += '<span class="p-token"> </span>';
        for (const token of frame.tokens) {
          if (token.type === 'noun') sentence += `<span class="p-token">${esc(c.nouns[token.noun].ko)}</span>`;
          else if (token.type === 'text') sentence += `<span class="p-token">${esc(token.text)}</span>`;
          else if (token.type === 'slot') {
            const slot = c.slots.find((s) => s.id === token.slot);
            const filled = S.case.slots[slot.id];
            const selected = S.case.selectedSlot === slot.id;
            const canSelect = legal.has('select-' + slot.id);
            const canRemove = legal.has('remove-' + slot.id);
            const canDeselect = selected && legal.has('deselect');
            const action = filled ? (canRemove ? 'remove-' + slot.id : null) : (selected ? (canDeselect ? 'deselect' : null) : (canSelect ? 'select-' + slot.id : null));
            const label = slotLabel(slot);
            const aria = filled ? t('aria.remove', { label }) : t('aria.slot', { label });
            sentence += `<span class="p-slot-wrap"><span class="p-label">${esc(label)}</span>${action
              ? `<button class="p-slot${selected ? ' selected' : ''}${filled ? ' filled' : ''}" type="button" data-ga-action="${esc(action)}" aria-label="${esc(aria)}">${filled ? esc(t('card.' + filled + '.text')) : '＋'}</button>`
              : `<span class="p-slot${filled ? ' filled' : ''}" aria-hidden="true">${filled ? esc(t('card.' + filled + '.text')) : '＋'}</span>`}</span>`;
          }
        }
      });
      const tray = order.filter((id) => !used.has(id)).map((id) => {
        const action = S.case.selectedSlot && legal.has('place-' + S.case.selectedSlot + '-' + id) ? 'place-' + S.case.selectedSlot + '-' + id : null;
        return pCard(id, action, { tray: true });
      }).join('');
      const hint = S.case.selectedSlot ? t('stage.selected') : t('stage.tapSlot');
      refs.portraitBoard.innerHTML = `<div class="portrait-paper">
        <div class="p-board-head"><h2>${esc(t('stage.sentence'))}</h2><span class="p-board-hint">${esc(hint)}</span></div>
        <div class="p-sentence">${sentence}</div>
        <p class="p-tray-label">${esc(t('stage.tray'))}</p>
        <div class="p-tray">${tray}</div>
        <div class="p-actions">
          ${legal.has('replay') ? `<button class="paper-button" type="button" data-ga-action="replay" aria-label="${esc(t('aria.replay'))}">${esc(t('stage.replay'))}</button>` : `<button class="paper-button" type="button" disabled>${esc(t('stage.replay'))}</button>`}
          ${legal.has('open-verdict') ? `<button class="paper-button" type="button" data-ga-action="open-verdict" aria-label="${esc(t('aria.verdict'))}">${esc(t('stage.verdict'))}</button>` : `<button class="paper-button" type="button" disabled>${esc(t('stage.verdict'))}</button>`}
        </div>
        <p class="p-board-hint">${esc(legal.has('open-verdict') ? t('stage.complete') : legal.has('replay') ? t('stage.needReplay') : t('stage.verdictLocked'))}</p>
      </div>`;
    } else if (S.phase === 'lesson') {
      const lesson = S.lesson || { slots: {}, attempts: 0, done: false };
      const l = K.def.lesson;
      const done = Boolean(lesson.done);
      const used = new Set(Object.values(lesson.slots || {}));
      const slotButton = (slot) => {
        const filled = (lesson.slots || {})[slot.id];
        const selected = lesson.selectedSlot === slot.id;
        const action = filled ? null : selected ? (legal.has('lesson-deselect') ? 'lesson-deselect' : null) : (legal.has('lesson-select-' + slot.id) ? 'lesson-select-' + slot.id : null);
        return `<span class="p-slot-wrap"><span class="p-label">${esc(t(slot.labelKey))}</span>${action
          ? `<button class="p-slot${selected ? ' selected' : ''}${filled ? ' filled' : ''}" type="button" data-ga-action="${esc(action)}">${filled ? esc(t('card.' + filled + '.text')) : '＋'}</button>`
          : `<span class="p-slot${filled ? ' filled' : ''}">${filled ? esc(t('card.' + filled + '.text')) : '＋'}</span>`}</span>`;
      };
      const tray = done ? '' : l.cards.filter((id) => !used.has(id)).map((id) => {
        const action = lesson.selectedSlot && legal.has('lesson-place-' + lesson.selectedSlot + '-' + id) ? 'lesson-place-' + lesson.selectedSlot + '-' + id : null;
        return pCard(id, action, { tray: true });
      }).join('');
      refs.portraitBoard.innerHTML = `<div class="portrait-paper">
        <div class="p-board-head"><h2>${esc(t('lesson.title'))}</h2><span class="p-board-hint">${esc(t('hud.lesson'))}</span></div>
        <p class="p-board-hint">${esc(t('lesson.goal'))}</p>
        <div class="p-sentence"><span class="p-token">${esc(l.nouns.cat.ko)}</span>${slotButton(l.slots[0])}<span class="p-token">창가에 앉았다.</span></div>
        <div class="p-sentence"><span class="p-token">${esc(l.nouns.magpie.ko)}</span>${slotButton(l.slots[1])}<span class="p-token">책장에 앉았다.</span></div>
        ${done ? `<p class="p-board-hint">${esc(t('lesson.contrast'))}</p>` : `<p class="p-tray-label">${esc(t('stage.tray'))}</p><div class="p-tray">${tray}</div>`}
        <p class="p-board-hint">${esc(done ? t('lesson.done') : lesson.attempts > 0 ? t('lesson.hint') : t('lesson.prompt'))}</p>
        ${done ? `<div class="p-actions"><button class="paper-button pulse" type="button" data-ga-action="finish-lesson">${esc(t('lesson.finish'))}</button></div>` : ''}
      </div>`;
    } else if (S.phase === 'sign') {
      refs.portraitBoard.innerHTML = `<div class="portrait-paper">
        <h2>${esc(t('sign.title'))}</h2>
        <p class="p-board-hint">${esc(t('sign.prompt'))}</p>
        <div class="p-actions">
          <button class="paper-button" type="button" data-ga-action="sign-ga" aria-label="${esc(t('sign.gaAria'))}">${esc(t('sign.ga'))}</button>
          <button class="paper-button" type="button" data-ga-action="sign-eun" aria-label="${esc(t('sign.eunAria'))}">${esc(t('sign.eun'))}</button>
        </div>
      </div>`;
    } else if (S.phase === 'intro') {
      const step = Math.max(0, Math.min(c.introKeys.length - 1, introStep));
      refs.portraitBoard.innerHTML = `<div class="portrait-paper">
        <h2>${esc(t(c.titleKey))}</h2>
        <p class="p-board-hint">${esc(t(c.introKeys[step]))}</p>
        <p class="p-board-hint">${esc(t('intro.step', { n: step + 1 }))}</p>
        <div class="p-actions">
          <button class="paper-button ghost" type="button" data-intro-next="1">${esc(t('intro.next'))}</button>
          <button class="paper-button pulse" type="button" data-ga-action="start-case" aria-label="${esc(t('aria.start'))}">${esc(t('intro.start'))}</button>
        </div>
      </div>`;
    } else if (S.phase === 'result') {
      const last = S.caseIndex >= CASES.length - 1;
      refs.portraitBoard.innerHTML = `<div class="portrait-paper"><div class="p-summary">
        <h2>${esc(t('result.solved'))}</h2>
        <p><strong>${esc(t(c.headlineKey))}</strong></p>
        <p>${esc(t(c.resultKey))}</p>
        <p>${esc(t('result.notebook'))}</p>
        <div class="p-actions"><button class="paper-button" type="button" data-ga-action="${last ? 'finish' : 'to-map'}">${esc(last ? t('result.finish') : t('result.next'))}</button><button class="paper-button ghost" type="button" data-open-gallery="1">${esc(t('gallery.short'))}</button></div>
      </div></div>`;
    } else if (S.phase === 'map') {
      const chapter = mapChapterOf(S);
      const list = casesOfChapter(chapter);
      const lessonGate = needsLesson(S);
      const nextGlobal = CASES[Math.min(S.caseIndex + 1, CASES.length - 1)];
      const nextIndex = list.findIndex((entry) => entry.id === (nextGlobal && nextGlobal.id));
      const solved = new Set(S.solved);
      refs.portraitBoard.innerHTML = `<div class="portrait-paper"><div class="p-summary">
        <h2>${esc(t('map.chapter' + chapter))} · ${esc(t('map.title'))}</h2>
        <p>${esc(t('map.progress', { solved: S.solved.length, total: CASES.length }))}</p>
        ${list.map((entry, i) => {
          const done = solved.has(entry.id);
          const next = i === nextIndex && !lessonGate;
          const locked = i === nextIndex && lessonGate;
          return `<p><strong>${entry.number}. ${esc(t(entry.titleKey))}</strong> · ${esc(done ? t('map.solved') : next ? t('map.next') : locked ? t('map.lessonLocked') : t('map.locked'))}</p>`;
        }).join('')}
        <div class="p-actions"><button class="paper-button pulse" type="button" data-ga-action="${lessonGate ? 'enter-lesson' : 'enter-case'}" aria-label="${esc(lessonGate ? t('map.lesson') : t('aria.enter'))}">${esc(lessonGate ? t('map.lesson') : t('map.enter'))}</button><button class="paper-button ghost" type="button" data-open-gallery="1">${esc(t('gallery.short'))}</button></div>
      </div></div>`;
    } else if (S.phase === 'end') {
      const won = K.api.status() === 'won';
      refs.portraitBoard.innerHTML = `<div class="portrait-paper"><div class="p-summary">
        <h2>${esc(won ? t('ending.title') : t('lost.title'))}</h2>
        <p>${esc(won ? t('ending.body') : t('lost.body'))}</p>
        ${won ? `<p>${esc(t('ending.magpie'))}</p><p>${esc(t('story.magpieLetter'))}</p>` : ''}
      </div></div>`;
    } else {
      refs.portraitBoard.innerHTML = '';
    }
  }

  function renderVerdict(S, c) {
    const open = !!S.case.verdictOpen;
    const hadFocus = refs.verdictModal.contains(document.activeElement);
    refs.verdictModal.hidden = !open;
    if (!open) {
      verdictWasOpen = false;
      if (hadFocus) setTimeout(focusAfterModal, 30);
      return;
    }
    refs.verdictAttempts.textContent = t('verdict.attempts', { n: S.case.attempts });
    refs.verdictSuspects.innerHTML = (S.case.suspectOrder || c.suspects.map((x) => x.id)).map((id, i) => {
      const suspect = c.suspects.find((x) => x.id === id);
      if (!suspect) return '';
      const name = t(suspect.key);
      return `<button class="suspect-button" type="button" data-ga-action="verdict-${esc(suspect.id)}" aria-label="${esc(t('aria.suspect', { name }))}">
        <span class="suspect-stamp" aria-hidden="true">${i + 1}</span><span>${esc(name)}</span>
      </button>`;
    }).join('');
    if (!verdictWasOpen) {
      verdictWasOpen = true;
      setTimeout(() => {
        const first = refs.verdictSuspects.querySelector('button');
        if (first) first.focus({ preventScroll: true });
      }, 30);
    }
  }

  function renderNotebook() {
    refs.notebookModal.hidden = !notebookOpen;
    renderNotebookHint();
    if (!notebookOpen) return;
    const S = K.S;
    const rules = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'];
    const gallery = S.gallery || [];
    renderCardGuide();
    refs.notebookPages.innerHTML = rules.map((rule, i) => {
      const found = S.notebook.includes(rule);
      if (!found) {
        return `<article class="notebook-page locked"><span class="rule-tag">${esc(t('notebook.page', { number: i + 1 }))}</span><h3>${esc(t('notebook.locked'))}</h3><p>${esc(t('notebook.empty'))}</p></article>`;
      }
      const mine = S.notebookExamples && S.notebookExamples[rule];
      const related = CASES.filter((entry) => (entry.notebook || []).includes(rule)).map((entry) => entry.id);
      const hasGallery = gallery.some((entry) => related.includes(entry.caseId));
      return `<article class="notebook-page"><span class="rule-tag">${esc(t('notebook.page', { number: i + 1 }))} · ${esc(t('rule.' + rule + '.short'))}</span><h3>${esc(t('rule.' + rule + '.name'))}</h3>
        <p class="example">${esc(mine || t('rule.' + rule + '.example'))}</p>
        ${mine ? `<p class="modal-hint">${esc(t('notebook.mine'))}</p>` : ''}
        <p>${esc(t('rule.' + rule + '.tip'))}</p>
        <p class="modal-hint">${esc(t('notebook.' + rule + '.tip'))}</p>
        ${hasGallery ? `<button class="paper-button ghost notebook-gallery" type="button" data-gallery-rule="${esc(rule)}">${esc(t('gallery.openRule'))}</button>` : ''}
      </article>`;
    }).join('');
  }

  function renderCardGuide() {
    if (!refs.cardGuideList) return;
    const cards = Object.values(CARDS).sort((a, b) => a.rule.localeCompare(b.rule) || a.text.localeCompare(b.text));
    refs.cardGuideList.innerHTML = cards.map((card) => {
      const shape = t('shape.' + card.shape);
      const allomorph = t('cardGuide.allomorph.' + (card.allomorph || 'any'));
      return `<li><span class="guide-shape" aria-hidden="true">${shapeChar(card.fn)}</span><strong>${esc(t('card.' + card.id + '.text'))}</strong> · ${esc(fnLabel(card.fn))}<br><span class="modal-hint">${esc(shape)} · ${esc(allomorph)}</span></li>`;
    }).join('');
  }

  function renderNotebookHint() {
    if (!notebookOpen || !K.S) { refs.notebookHint.innerHTML = ''; return; }
    const S = K.S;
    if (S.phase !== 'investigate') { refs.notebookHint.innerHTML = ''; return; }
    const hint = K.def.hint ? K.def.hint(S) : null;
    if (!hint) { refs.notebookHint.innerHTML = ''; return; }
    refs.notebookHint.innerHTML = `<div class="hint-box">
      <div class="hint-head"><strong>${esc(t('hint.title'))}</strong><span>${esc(t('hint.level', { n: hint.level }))}</span></div>
      <p class="modal-hint">${esc(t('hint.intro'))}</p>
      ${hint.level >= 1 ? `<p><strong>1.</strong> ${esc(t(hint.roleKey))}</p>` : ''}
      ${hint.level >= 2 ? `<p><strong>2.</strong> ${esc(t('hint.example', { rule: t('rule.' + hint.rule + '.short'), text: hint.example }))}</p>` : ''}
      ${hint.level >= 3 ? `<p><strong>3.</strong> ${esc(hint.clueId ? t('hint.conflict', { text: t(hint.clueKey) }) : t('hint.conflict.none'))}</p>` : ''}
      <div class="hint-actions">
        ${hint.canAdvance
          ? `<button class="paper-button" type="button" data-hint-next="1">${esc(t('hint.button'))}</button>`
          : `<span class="modal-hint">${esc(t('hint.max'))}</span>`}
      </div>
    </div>`;
  }

  function galleryFor(rule) {
    const S = K.S;
    const entries = (S && S.gallery ? S.gallery : []).slice();
    if (!rule) return entries;
    const related = new Set(CASES.filter((entry) => (entry.notebook || []).includes(rule)).map((entry) => entry.id));
    return entries.filter((entry) => related.has(entry.caseId));
  }

  function openGallery(rule) {
    rememberFocus();
    galleryOpen = true;
    galleryRule = rule || null;
    notebookOpen = false;
    settingsOpen = false;
    confirmOpen = false;
    updatesOpen = false;
    refs.notebookModal.hidden = true;
    refs.settingsModal.hidden = true;
    refs.confirmModal.hidden = true;
    refs.updatesModal.hidden = true;
    hideToast();
    renderGallery();
    refs.galleryModal.hidden = false;
    updateInert();
    setTimeout(() => refs.galleryClose.focus({ preventScroll: true }), 30);
    announce(t('gallery.title'));
  }
  function closeGallery() {
    galleryOpen = false;
    galleryRule = null;
    refs.galleryModal.hidden = true;
    focusAfterModal();
  }
  function renderGallery() {
    const entries = galleryFor(galleryRule);
    if (!entries.length) {
      refs.galleryPages.innerHTML = `<p class="modal-hint">${esc(t('gallery.empty'))}</p>`;
      return;
    }
    refs.galleryPages.innerHTML = entries.map((entry, i) => {
      const c = CASES.find((row) => row.id === entry.caseId);
      const caption = t('replay.' + entry.kind);
      const sentence = entry.sentence;
      const aria = `${c ? t(c.titleKey) : entry.caseId} · ${caption} · ${sentence}`;
      return `<article class="gallery-card" data-gallery-index="${i}">
        <div class="gallery-head"><span class="rule-tag">${esc(c ? t(c.titleKey) : entry.caseId)}</span><span class="modal-hint">${esc(caption)}</span></div>
        <svg class="gallery-frame" viewBox="0 0 1600 720" role="img" aria-label="${esc(aria)}">${window.SD_ART.replayInset(entry.kind, sentence, caption, true)}</svg>
        <p class="gallery-caption">${esc(sentence)}</p>
        <button class="paper-button ghost gallery-play" type="button" data-gallery-play="${i}">${esc(t('gallery.play'))}</button>
      </article>`;
    }).join('');
  }

  function renderEnd(S) {
    if (state !== 'ended') { refs.endActions.hidden = true; return; }
    refs.endActions.hidden = false;
    refs.restartBtn.textContent = K.api.status() === 'lost' ? t('lost.restart') : t('ending.restart');
  }

  function render() {
    if (!K.S) return;
    const S = K.S;
    const c = caseOf(S);
    refs.world.setAttribute('aria-label', t('aria.stage'));
    refs.casefile.setAttribute('aria-label', t('aria.casefile'));
    refs.portraitBoard.setAttribute('aria-label', t('stage.sentence'));
    renderTopbar(S, c);
    renderCaseFile(S, c);
    renderStage(S, c);
    renderPortraitBoard(S, c);
    renderVerdict(S, c);
    renderNotebook();
    renderEnd(S);
    updateInert();
    refs.app.classList.toggle('compact', isCompactBoard());
    refs.casefile.classList.toggle('has-drawer', isDrawer());
    if (isDrawer()) {
      const open = refs.casefile.classList.contains('open');
      refs.casefile.inert = !open;
      if (open) refs.casefile.removeAttribute('aria-hidden');
      else refs.casefile.setAttribute('aria-hidden', 'true');
    } else {
      refs.casefile.inert = false;
      refs.casefile.removeAttribute('aria-hidden');
    }
  }

  function focusFirstAction() {
    const scope = usesBoard() ? refs.portraitBoard : refs.stage;
    const selectors = [
      '[data-ga-action^="lesson-select-"]',
      '[data-ga-action^="lesson-place-"]',
      '[data-ga-action="finish-lesson"]',
      '[data-ga-action="enter-lesson"]',
      '[data-ga-action^="select-"]',
      '[data-ga-action^="place-"]',
      '[data-ga-action="open-verdict"]',
      '[data-ga-action="replay"]',
      '[data-ga-action="start-case"]',
      '[data-ga-action$="-ga"]',
      '[data-ga-action$="-eun"]',
      '[data-ga-action="to-map"]',
      '[data-ga-action="enter-case"]',
      '[data-ga-action="finish"]'
    ];
    let el = null;
    for (const selector of selectors) {
      el = scope.querySelector(selector) || refs.stage.querySelector(selector);
      if (el) break;
    }
    if (!el) el = scope.querySelector('[data-ga-action]:not([data-ga-action="note"])') || refs.stage.querySelector('[data-ga-action]:not([data-ga-action="note"])');
    if (el && el.focus) el.focus({ preventScroll: true });
    else if (refs.stage.focus) refs.stage.focus({ preventScroll: true });
  }

  // ---------- events ----------
  function processEvents() {
    const S = K.S;
    const c = caseOf(S);
    for (const e of S.events || []) {
      if (e.kind === 'inspect') {
        const clue = c.clues.find((x) => x.id === e.clue);
        window.SDAudio.play('wood');
        if (clue) {
          showToast(t('stage.inspected') + ' · ' + t(clue.key));
          announce(t('aria.clue', { text: t(clue.key) }));
        }
      } else if (e.kind === 'ask') {
        window.SDAudio.play('wood');
        showToast(t(e.key));
        announce(t(e.key));
      } else if (e.kind === 'place') {
        window.SDAudio.play('place');
      } else if (e.kind === 'remove') {
        window.SDAudio.play('paper');
      } else if (e.kind === 'sign') {
        window.SDAudio.play('place');
        announce(e.choice === 'ga' ? t('sign.gaResult') : t('sign.eunResult'));
      } else if (e.kind === 'replay') {
        replayVisible = true;
        clearTimeout(replayTimer);
        const delay = reducedMotion() ? 4200 : 2800;
        replayTimer = setTimeout(() => { replayVisible = false; render(); }, delay);
        const kind = e.result && e.result.kind ? e.result.kind : 'wrong';
        window.SDAudio.play(kind === 'correct' ? 'chime' : kind === 'invalid' ? 'paper' : 'wrong');
        showToast(t('replay.' + kind));
        announce((e.result ? e.result.sentence : '') + ' ' + t('replay.' + kind));
      } else if (e.kind === 'solve') {
        replayVisible = false;
        window.SDAudio.play('stamp');
        window.SDAudio.play('success');
        showToast(t('result.solved'));
        announce(t(e.headline) + ' ' + t(e.result));
      } else if (e.kind === 'wrong-verdict') {
        window.SDAudio.play('stamp');
        window.SDAudio.play('wrong');
        const message = t(e.wrongHeadline) + ' · ' + (e.attempts > 0 ? t('verdict.wrong', { n: e.attempts }) : t('verdict.reset'));
        showToast(message);
        announce(message);
      } else if (e.kind === 'case-reset') {
        // The headline toast above already explains the retraction.
      } else if (e.kind === 'lost') {
        window.SDAudio.play('wrong');
        window.SDAudio.rain(false);
        hideToast();
        announce(t('lost.title'));
      } else if (e.kind === 'finish') {
        window.SDAudio.rain(false);
        window.SDAudio.play('success');
        hideToast();
        announce(t('ending.title'));
      } else if (e.kind === 'note') {
        window.SDAudio.play('page');
      } else if (e.kind === 'lesson-start') {
        window.SDAudio.play('page');
        announce(t('lesson.title'));
      } else if (e.kind === 'lesson-place') {
        window.SDAudio.play('place');
      } else if (e.kind === 'lesson-wrong') {
        window.SDAudio.play('wrong');
        showToast(t('lesson.tryagain'));
        announce(t('lesson.tryagain') + ' ' + t('lesson.hint'));
      } else if (e.kind === 'lesson-correct') {
        window.SDAudio.play('success');
        showToast(t('lesson.contrast'));
        announce(e.sentence + ' ' + t('lesson.contrast'));
      } else if (e.kind === 'lesson-finish') {
        window.SDAudio.play('chime');
        showToast(t('lesson.unlocked'));
      } else if (e.kind === 'new-case') {
        introStep = 0;
        replayVisible = false;
        hideToast();
      } else if (e.kind === 'start') {
        hideToast();
      } else if (e.kind === 'map') {
        hideToast();
      }
    }
  }

  K.on((ev) => {
    if (ev === 'reset' || ev === 'restore') {
      // ?fast=1 is the harness evaluation entry point for now. ?eval=1 is the
      // explicit long-term switch; normal play never enables idle or retraction loss.
      if (K.S && EVAL) K.S.harness = true;
      lastTurn = K.S.turn;
      if (ev === 'reset') {
        closeUiModals();
        introStep = 0;
        replayVisible = false;
        clearTimeout(replayTimer);
        if (!booting) {
          setState('playing');
          render();
        }
      }
      return;
    }
    if (ev !== 'step') return;
    if (K.S.turn === lastTurn) return;
    lastTurn = K.S.turn;
    if (state !== 'playing') return;
    processEvents();
    persist();
    if (K.api.status() !== 'playing') setState('ended');
    render();
  });

  // ---------- input ----------
  function stepAction(id) {
    if (state !== 'playing') return false;
    if (anyUiModal()) return false;
    return K.api.step(id);
  }

  function handleUi(name) {
    if (name === 'start') startGame();
    else if (name === 'pause') pauseGame();
    else if (name === 'resume') resumeGame();
    else if (name === 'reset') resetToTitle();
    else if (name === 'restart') restartGame();
  }

  document.addEventListener('pointerdown', (e) => {
    window.SDAudio.init();
    if (e.button !== undefined && e.button !== 0) return;
    const cardEl = e.target.closest && e.target.closest('[data-card]');
    if (!cardEl || state !== 'playing' || anyUiModal()) return;
    drag = { card: cardEl.getAttribute('data-card'), label: cardEl.getAttribute('data-card-label') || '', x: e.clientX, y: e.clientY, moved: false, ghost: null };
  });

  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 9) return;
    if (!drag.moved) {
      drag.moved = true;
      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.textContent = drag.label;
      document.body.append(ghost);
      drag.ghost = ghost;
      suppressClick = true;
    }
    if (drag.ghost) {
      drag.ghost.style.left = `${e.clientX}px`;
      drag.ghost.style.top = `${e.clientY}px`;
    }
  });

  document.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const current = drag;
    drag = null;
    if (current.ghost) current.ghost.remove();
    if (!current.moved) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    const slot = target && target.closest ? target.closest('[data-slot]') : null;
    if (slot) dropCard(current.card, slot.getAttribute('data-slot'));
    setTimeout(() => { suppressClick = false; }, 0);
  });

  function dropCard(cardId, slotId) {
    if (state !== 'playing') return;
    const has = (id) => K.api.legalActions().some((a) => a.id === id);
    if (!has('place-' + slotId + '-' + cardId)) {
      if (has('deselect')) K.api.step('deselect');
      if (has('select-' + slotId)) K.api.step('select-' + slotId);
    }
    if (K.api.legalActions().some((a) => a.id === 'place-' + slotId + '-' + cardId)) {
      K.api.step('place-' + slotId + '-' + cardId);
    }
  }

  document.addEventListener('click', (e) => {
    if (suppressClick) return;
    const ui = e.target.closest && e.target.closest('[data-ga-ui]');
    if (ui) {
      handleUi(ui.getAttribute('data-ga-ui'));
      return;
    }
    const openGalleryBtn = e.target.closest && e.target.closest('[data-open-gallery]');
    if (openGalleryBtn) {
      openGallery(null);
      return;
    }
    const introNext = e.target.closest && e.target.closest('[data-intro-next]');
    if (introNext) {
      const c = caseOf(K.S);
      introStep = Math.min(c.introKeys.length - 1, introStep + 1);
      render();
      const btn = refs.stage.querySelector('[data-intro-next]');
      if (btn) btn.focus({ preventScroll: true });
      return;
    }
    const clueFocus = e.target.closest && e.target.closest('[data-focus-clue]');
    if (clueFocus) {
      const id = clueFocus.getAttribute('data-focus-clue');
      const spot = refs.stage.querySelector(`[data-spot="${id}"]`);
      if (spot) {
        spot.classList.add('flash');
        setTimeout(() => spot.classList.remove('flash'), 1500);
      }
      return;
    }
    const actionEl = e.target.closest && e.target.closest('[data-ga-action]');
    if (!actionEl) return;
    const id = actionEl.getAttribute('data-ga-action');
    if (id === 'note') {
      if (state === 'playing') {
        if (anyUiModal()) return;
        K.api.step('note');
      }
      openNotebook();
      return;
    }
    if (state !== 'playing') return;
    if (anyUiModal() && !actionEl.closest('#verdict-modal')) return;
    K.api.step(id);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const root = modalRoot();
      if (root) {
        const items = Array.from(root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
        if (items.length) {
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); return; }
          if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); return; }
        }
      }
    }
    if (e.key === 'Escape') {
      if (confirmOpen) { closeConfirm(true); e.preventDefault(); return; }
      if (galleryOpen) { closeGallery(); e.preventDefault(); return; }
      if (updatesOpen) { closeUpdates(); e.preventDefault(); return; }
      if (settingsOpen) { closeSettings(); e.preventDefault(); return; }
      if (notebookOpen) { closeNotebook(); e.preventDefault(); return; }
      if (K.S && K.S.case.verdictOpen) {
        const close = K.api.legalActions().find((a) => a.id === 'close-verdict');
        if (close) K.api.step('close-verdict');
        e.preventDefault();
        return;
      }
      if (state === 'playing') { pauseGame(); e.preventDefault(); return; }
      if (state === 'paused') { resumeGame(); e.preventDefault(); return; }
    }
    if (state === 'ready' && (e.key === 'Enter' || e.key === ' ')) {
      startGame();
      e.preventDefault();
      return;
    }
    if (state === 'paused' && e.key.toLowerCase() === 'r') { resetToTitle(); e.preventDefault(); return; }
    if (state === 'ended' && e.key.toLowerCase() === 'r') { restartGame(); e.preventDefault(); return; }
    const active = document.activeElement;
    const svgAction = active && active.namespaceURI === 'http://www.w3.org/2000/svg' && active.getAttribute && active.getAttribute('data-ga-action');
    if (svgAction && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      active.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    }
  });

  refs.titleLang.addEventListener('click', () => switchLang(lang() === 'ko-KR' ? 'en' : 'ko-KR'));
  refs.titleSound.addEventListener('click', toggleSound);
  refs.titleUpdates.addEventListener('click', openUpdates);
  refs.soundBtn.addEventListener('click', toggleSound);
  refs.langBtn.addEventListener('click', () => switchLang(lang() === 'ko-KR' ? 'en' : 'ko-KR'));
  refs.settingsBtn.addEventListener('click', openSettings);
  refs.readBtn.addEventListener('click', speakCurrent);
  refs.settingRead.addEventListener('click', toggleRead);
  refs.pauseSettings.addEventListener('click', openSettings);
  refs.notebookClose.addEventListener('click', closeNotebook);
  refs.galleryBtn.addEventListener('click', () => openGallery(null));
  refs.galleryClose.addEventListener('click', closeGallery);
  refs.notebookHint.addEventListener('click', (e) => {
    if (!e.target.closest('[data-hint-next]')) return;
    if (state === 'playing' && !K.S.case.verdictOpen) K.api.step('hint');
  });
  refs.notebookPages.addEventListener('click', (e) => {
    const button = e.target.closest('[data-gallery-rule]');
    if (!button) return;
    openGallery(button.getAttribute('data-gallery-rule'));
  });
  refs.galleryPages.addEventListener('click', (e) => {
    const button = e.target.closest('[data-gallery-play]');
    if (!button) return;
    const index = Number(button.getAttribute('data-gallery-play'));
    const entries = galleryFor(galleryRule);
    const entry = entries[index];
    const card = button.closest('.gallery-card');
    const frame = card && card.querySelector('.gallery-frame');
    if (!entry || !frame) return;
    frame.innerHTML = window.SD_ART.replayInset(entry.kind, entry.sentence, t('replay.' + entry.kind), reducedMotion());
    card.classList.add('playing');
    button.disabled = true;
  });
  refs.settingsClose.addEventListener('click', closeSettings);
  refs.settingSound.addEventListener('click', toggleSound);
  refs.settingMotion.addEventListener('click', toggleMotion);
  refs.settingLangKo.addEventListener('click', () => switchLang('ko-KR'));
  refs.settingLangEn.addEventListener('click', () => switchLang('en'));
  refs.settingReset.addEventListener('click', () => openConfirm('reset'));
  refs.settingsUpdates.addEventListener('click', openUpdates);
  refs.updatesClose.addEventListener('click', closeUpdates);
  refs.confirmYes.addEventListener('click', () => {
    if (pendingConfirm === 'reset') {
      pendingConfirm = null;
      closeConfirm(false);
      closeSettings();
      resetToTitle();
    }
  });
  refs.confirmNo.addEventListener('click', () => closeConfirm(true));
  refs.fileClose.addEventListener('click', () => {
    refs.casefile.classList.remove('open');
    refs.casefile.inert = true;
    refs.casefile.setAttribute('aria-hidden', 'true');
    refs.clueCounter.focus({ preventScroll: true });
  });
  refs.clueCounter.addEventListener('click', () => {
    if (!isDrawer()) return;
    const open = refs.casefile.classList.toggle('open');
    refs.casefile.inert = !open;
    if (open) {
      refs.casefile.removeAttribute('aria-hidden');
      setTimeout(() => refs.fileClose.focus({ preventScroll: true }), 30);
    } else {
      refs.casefile.setAttribute('aria-hidden', 'true');
      refs.clueCounter.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', (e) => {
    if (isDrawer() && refs.casefile.classList.contains('open')) {
      if (!refs.casefile.contains(e.target) && !refs.clueCounter.contains(e.target)) {
        refs.casefile.classList.remove('open');
        refs.casefile.inert = true;
        refs.casefile.setAttribute('aria-hidden', 'true');
      }
    }
  });

  window.addEventListener('resize', () => {
    render();
  });
  window.matchMedia('(orientation: portrait) and (max-width: 900px)').addEventListener?.('change', () => render());
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => { applyReducedMotion(); render(); });

  // ---------- boot ----------
  applyReducedMotion();
  window.SDAudio.setEnabled(settings.sound);
  const restored = restoreSave();
  if (!restored) {
    K.api.reset(seed);
    lastTurn = K.S.turn;
  } else {
    lastTurn = K.S.turn;
  }
  booting = false;
  Object.defineProperty(window, '__GA__', { value: K.api, writable: true, configurable: true, enumerable: true });
  seed = K.S.seed || seed;
  renderTitle();
  renderSettings();
  setState('ready');
  render();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register(new URL('sw.js', location.href)).catch(() => { /* offline support is optional */ });
  }
  if (restored && sessionStorage.getItem(AUTO_KEY) === '1') {
    try { sessionStorage.removeItem(AUTO_KEY); } catch { /* ignore */ }
    startGame();
  }
})();
