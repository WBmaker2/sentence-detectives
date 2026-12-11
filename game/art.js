// Paper-cut theatre art. Every character, prop and backdrop is drawn as SVG.
(() => {
  const C = {
    paper: '#f7e6c3',
    paper2: '#efd9b4',
    paper3: '#e3c79a',
    paper4: '#fbf1d8',
    ink: '#382d31',
    ink2: '#57474b',
    teal: '#2f5d5a',
    teal2: '#5f8c83',
    teal3: '#84a9a1',
    mustard: '#d9a441',
    mustard2: '#efc46c',
    red: '#a1432f',
    moss: '#4f6555',
    night: '#26242e',
    night2: '#343242',
    rain: '#6d8790',
    rain2: '#a9bcc0',
    white: '#fff8e8',
    grey: '#9aa7a3',
    grey2: '#c7cfc9',
    brown: '#8a5a3b',
    skin: '#f1c9a5',
    skin2: '#e3ac82',
    blush: '#d9866f'
  };

  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  function wrapLines(text, maxChars) {
    const words = String(text || '').split(/\s+/);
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

  const shadow = (x, y, rx, ry, opacity = 0.18) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.teal}" opacity="${opacity}"/>`;

  const paper = (x, y, w, h, opts = {}) => {
    const { fill = C.paper, stroke = C.ink, sw = 3, rx = 7, rot = 0, opacity = 1, extra = '' } = opts;
    return `<g${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ''} opacity="${opacity}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>
    </g>`;
  };

  const tape = (x, y, w = 90, rot = -8) =>
    `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="2" fill="${C.mustard2}" opacity="0.72" stroke="${C.ink}" stroke-width="1" stroke-dasharray="4 6"/></g>`;

  const line = (x1, y1, x2, y2, opts = {}) => {
    const { stroke = C.ink, sw = 3, dash = '', opacity = 1 } = opts;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"/>`;
  };

  const txt = (x, y, text, opts = {}) => {
    const { size = 26, fill = C.ink, anchor = 'middle', weight = 700, rot = 0, opacity = 1, family = '' } = opts;
    return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ''} opacity="${opacity}" ${family ? `font-family="${family}"` : ''}>${esc(text)}</text>`;
  };

  function rain(x, y, w, h, count = 34, opacity = 0.5) {
    let out = `<g class="rain-lines" opacity="${opacity}" stroke="${C.rain}" stroke-width="2.2" stroke-linecap="round">`;
    for (let i = 0; i < count; i++) {
      const px = x + ((i * 137 + 41) % w);
      const py = y + ((i * 89 + 17) % h);
      out += `<line x1="${px}" y1="${py}" x2="${px - 8}" y2="${py + 26}"/>`;
    }
    out += '</g>';
    return out;
  }

  function cloud(x, y, s = 1, fill = C.white) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round">
      <path d="M-70 18 Q-92 18 -92 -2 Q-92 -22 -70 -24 Q-64 -48 -36 -48 Q-16 -48 -8 -32 Q14 -38 28 -20 Q52 -18 52 4 Q52 22 30 22 Z"/>
    </g>`;
  }

  function fishIcon(x, y, s = 1, color = C.mustard, rot = 0) {
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round">
      <path d="M-34 0 Q-8 -24 22 0 Q-8 24 -34 0 Z" fill="${color}"/>
      <path d="M-34 0 L-52 -15 L-52 15 Z" fill="${color}"/>
      <circle cx="10" cy="-4" r="2.8" fill="${C.ink}" stroke="none"/>
    </g>`;
  }

  function paw(x, y, s = 1, color = C.ink, opacity = 0.7) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}" opacity="${opacity}">
      <ellipse cx="0" cy="6" rx="12" ry="9"/>
      <circle cx="-14" cy="-8" r="4.5"/><circle cx="-4" cy="-13" r="4.5"/>
      <circle cx="7" cy="-12" r="4.5"/><circle cx="16" cy="-6" r="4.5"/>
    </g>`;
  }

  function bones(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M-26 8 L18 -6"/><path d="M-24 -4 L20 6" opacity="0.55"/>
      <path d="M-30 3 Q-38 -4 -33 -11 Q-27 -16 -22 -9"/>
      <path d="M22 -4 Q30 -11 36 -4 Q40 3 32 7"/>
    </g>`;
  }

  function magnifier(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.mustard}" stroke-width="4" fill="none" stroke-linecap="round">
      <circle cx="0" cy="0" r="14" fill="${C.paper4}" fill-opacity="0.9"/>
      <line x1="10" y1="10" x2="22" y2="22" stroke="${C.ink}" stroke-width="6"/>
    </g>`;
  }

  function envelope(x, y, s = 1, fill = C.paper4) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round">
      <rect x="-32" y="-22" width="64" height="44" rx="4" fill="${fill}"/>
      <path d="M-32 -20 L0 4 L32 -20" fill="none"/>
    </g>`;
  }

  function clockFace(x, y, s = 1, hands = [10, 2]) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="3" fill="${C.paper4}">
      <circle cx="0" cy="0" r="34"/>
      <circle cx="0" cy="0" r="27" fill="none" stroke-width="1.6" opacity="0.5"/>
      ${[12, 3, 6, 9].map((n, i) => {
        const a = (i * Math.PI) / 2 - Math.PI / 2;
        return `<circle cx="${Math.cos(a) * 21}" cy="${Math.sin(a) * 21}" r="2.5" fill="${C.ink}" stroke="none"/>`;
      }).join('')}
      <line x1="0" y1="0" x2="${Math.cos(hands[0] * Math.PI / 6 - Math.PI / 2) * 14}" y2="${Math.sin(hands[0] * Math.PI / 6 - Math.PI / 2) * 14}" stroke-width="4"/>
      <line x1="0" y1="0" x2="${Math.cos(hands[1] * Math.PI / 6 - Math.PI / 2) * 20}" y2="${Math.sin(hands[1] * Math.PI / 6 - Math.PI / 2) * 20}" stroke-width="2.5"/>
      <circle cx="0" cy="0" r="3.5" fill="${C.red}" stroke="none"/>
    </g>`;
  }

  function openBook(x, y, s = 1, fill = C.paper4) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round">
      <path d="M-48 18 Q-26 8 0 18 Q26 8 48 18 L44 -18 Q22 -28 0 -18 Q-22 -28 -44 -18 Z" fill="${fill}"/>
      <path d="M0 18 L0 -18" fill="none"/>
      <path d="M-38 -8 Q-20 -14 -6 -8 M-38 2 Q-20 -4 -6 2" fill="none" stroke-width="1.6" opacity="0.45"/>
      <path d="M6 -8 Q20 -14 38 -8 M6 2 Q20 -4 38 2" fill="none" stroke-width="1.6" opacity="0.45"/>
    </g>`;
  }

  function feather(x, y, s = 1, rot = 20) {
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})" stroke="${C.ink}" stroke-width="2.4" fill="${C.teal2}">
      <path d="M0 36 Q-18 0 0 -38 Q18 0 0 36 Z" fill="${C.paper4}"/>
      <path d="M0 32 L0 -34" fill="none"/>
      ${[-24, -14, -4, 6, 16].map((yy) => `<path d="M0 ${yy} L-13 ${yy - 8} M0 ${yy} L13 ${yy - 8}" fill="none" stroke-width="1.4" opacity="0.6"/>`).join('')}
      <path d="M0 36 L0 48" stroke="${C.ink}" stroke-width="2"/>
    </g>`;
  }

  function inkBottle(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round">
      <path d="M-18 14 L18 14 L22 -8 L12 -8 L12 -20 L-12 -20 L-12 -8 L-22 -8 Z" fill="${C.teal}"/>
      <rect x="-14" y="-28" width="28" height="9" rx="3" fill="${C.ink}"/>
      <circle cx="26" cy="18" r="5" fill="${C.ink}" opacity="0.7"/>
      <circle cx="34" cy="10" r="3.4" fill="${C.ink}" opacity="0.5"/>
    </g>`;
  }

  function stampIcon(x, y, s = 1, color = C.red) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round">
      <rect x="-34" y="-20" width="68" height="40" rx="8" fill="${color}"/>
      <rect x="-22" y="-8" width="44" height="16" rx="4" fill="${C.paper4}" opacity="0.4" stroke="none"/>
    </g>`;
  }

  function yarn(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.red}" stroke-width="2.4" fill="none">
      <circle cx="0" cy="0" r="16" fill="${C.paper4}"/>
      <path d="M-14 -6 Q0 12 14 -6 M-10 10 Q2 -8 10 12 M-16 0 Q0 -14 16 0"/>
      <path d="M14 8 Q34 14 42 2" stroke="${C.ink}"/>
    </g>`;
  }

  // ---------- characters ----------
  function hana(x, y, opts = {}) {
    const { scale = 1, pose = 'idle', flip = false } = opts;
    const sad = pose === 'sad';
    return `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})">
      ${shadow(0, 4, 40, 9, 0.22)}
      <g class="${pose === 'idle' ? 'bob' : ''}">
        <path d="M-26 -42 L-30 0 Q-30 8 -22 8 L-12 8 L-12 -38 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M14 -42 L18 0 Q18 8 10 8 L0 8 L0 -38 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-34 -108 Q-44 -60 -36 -20 Q-18 -6 0 -6 Q18 -6 36 -20 Q44 -60 34 -108 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-34 -100 Q-52 -86 -54 -66" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
        <path d="M34 -100 Q50 -88 54 -70" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="0" cy="-132" r="30" fill="${C.skin}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-28 -136 Q-34 -160 -10 -164 Q12 -168 28 -146 Q34 -136 30 -128 Q12 -146 -6 -146 Q-22 -146 -28 -136 Z" fill="${C.ink}"/>
        <circle cx="-9" cy="-132" r="3" fill="${C.ink}"/>
        <circle cx="11" cy="-132" r="3" fill="${C.ink}"/>
        ${sad
          ? `<path d="M-14 -120 Q0 -128 14 -120" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`
          : `<path d="M-8 -118 Q0 -110 8 -118" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`}
        <circle cx="-20" cy="-122" r="4" fill="${C.blush}" opacity="0.6"/>
        <circle cx="20" cy="-122" r="4" fill="${C.blush}" opacity="0.6"/>
        <ellipse cx="0" cy="-160" rx="48" ry="12" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-28 -160 Q-24 -184 0 -184 Q24 -184 28 -160 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-27 -164 Q0 -154 27 -164" fill="none" stroke="${C.teal}" stroke-width="6"/>
        <circle cx="-34" cy="-72" r="13" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <line x1="-42" y1="-62" x2="-48" y2="-54" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  function cat(x, y, opts = {}) {
    const { scale = 1, pose = 'sit', flip = false } = opts;
    const sad = pose === 'sad';
    const run = pose === 'run';
    return `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})">
      ${shadow(0, 4, 38, 8, 0.2)}
      <g class="${pose === 'sit' ? 'bob-slow' : ''}">
        <path d="M-32 -24 Q-48 -36 -44 -52 Q-40 -60 -32 -54" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="0" cy="-28" rx="34" ry="30" fill="${C.grey2}" stroke="${C.ink}" stroke-width="3"/>
        <circle cx="0" cy="-66" r="27" fill="${C.grey2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-24 -84 L-30 -108 L-8 -92 Z" fill="${C.grey2}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M24 -84 L30 -108 L8 -92 Z" fill="${C.grey2}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-25 -82 L-28 -96 L-14 -88 Z" fill="${C.blush}" opacity="0.55" stroke="none"/>
        <path d="M25 -82 L28 -96 L14 -88 Z" fill="${C.blush}" opacity="0.55" stroke="none"/>
        ${sad
          ? `<path d="M-14 -68 Q-8 -62 -3 -68 M3 -68 Q8 -62 14 -68" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/>`
          : `<circle cx="-9" cy="-70" r="3" fill="${C.ink}"/><circle cx="9" cy="-70" r="3" fill="${C.ink}"/>`}
        <path d="M-3 -61 Q0 -58 3 -61" fill="none" stroke="${C.ink}" stroke-width="2"/>
        <path d="M-20 -48 Q-26 -44 -22 -38 M20 -48 Q26 -44 22 -38" fill="none" stroke="${C.ink}" stroke-width="1.8" opacity="0.6"/>
        ${run ? `<path d="M-28 -16 Q-42 -8 -34 2" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` : ''}
      </g>
    </g>`;
  }

  function magpie(x, y, opts = {}) {
    const { scale = 1, pose = 'perch', flip = false } = opts;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})">
      ${shadow(0, 4, 26, 6, 0.16)}
      <g class="${pose === 'perch' ? 'bob-slow' : ''}">
        <path d="M-18 -18 Q-52 -2 -58 34" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
        <path d="M-58 34 L-44 28 L-50 20 Z" fill="${C.ink}"/>
        <ellipse cx="0" cy="-28" rx="25" ry="30" fill="${C.night2}" stroke="${C.ink}" stroke-width="3"/>
        <ellipse cx="6" cy="-24" rx="13" ry="20" fill="${C.paper4}" stroke="none" opacity="0.92"/>
        <circle cx="0" cy="-64" r="20" fill="${C.night2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-18 -78 Q-24 -96 -6 -88 Z" fill="${C.night2}" stroke="${C.ink}" stroke-width="2.4"/>
        <path d="M16 -78 Q22 -96 4 -88 Z" fill="${C.night2}" stroke="${C.ink}" stroke-width="2.4"/>
        <circle cx="-7" cy="-66" r="2.6" fill="${C.paper4}"/>
        <circle cx="7" cy="-66" r="2.6" fill="${C.paper4}"/>
        <path d="M20 -60 L36 -56 L20 -52 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M-25 -30 Q-38 -20 -34 -6" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
        <g transform="translate(-22 -2)">
          <rect x="-10" y="-4" width="20" height="18" rx="3" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
          <path d="M-10 0 L0 7 L10 0" fill="none" stroke="${C.ink}" stroke-width="1.6"/>
        </g>
      </g>
    </g>`;
  }

  function shopkeeper(x, y, opts = {}) {
    const { scale = 1, pose = 'idle' } = opts;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${shadow(0, 4, 44, 10, 0.22)}
      <g class="${pose === 'idle' ? 'bob' : ''}">
        <path d="M-28 -38 L-24 4 Q-24 12 -16 12 L16 12 Q24 12 24 4 L28 -38 Z" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-30 -104 Q-44 -68 -36 -24 Q0 -12 36 -24 Q44 -68 30 -104 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-20 -98 L-24 -24 M20 -98 L24 -24" stroke="${C.ink}" stroke-width="1.6" opacity="0.3"/>
        <circle cx="0" cy="-132" r="34" fill="${C.skin}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-30 -144 Q-30 -168 0 -168 Q30 -168 30 -144 Q18 -152 0 -152 Q-18 -152 -30 -144 Z" fill="${C.ink}"/>
        <path d="M-22 -128 Q-12 -136 0 -128 Q12 -136 22 -128" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="-12" cy="-140" r="3" fill="${C.ink}"/>
        <circle cx="12" cy="-140" r="3" fill="${C.ink}"/>
        <path d="M-16 -118 Q0 -108 16 -118" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
        <g transform="translate(0 -188)">
          <path d="M-42 18 Q-38 -6 0 -6 Q38 -6 42 18 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
          <path d="M-22 14 L-30 30 L-4 18 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.4"/>
          <circle cx="-30" cy="26" r="3" fill="${C.ink}"/>
          <path d="M22 14 L44 26 L16 20 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.4"/>
        </g>
      </g>
    </g>`;
  }

  function minjun(x, y, opts = {}) {
    const { scale = 1, pose = 'idle' } = opts;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${shadow(0, 4, 34, 8, 0.2)}
      <g class="${pose === 'idle' ? 'bob' : ''}">
        <path d="M-22 -34 L-24 4 L-8 4 L-6 -34 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M6 -34 L4 4 L20 4 L22 -34 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M-28 -98 Q-36 -58 -30 -26 Q0 -14 30 -26 Q36 -58 28 -98 Z" fill="${C.teal2}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M-26 -94 Q-44 -82 -46 -62" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="0" cy="-120" r="26" fill="${C.skin}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M-24 -126 Q-22 -148 0 -148 Q22 -148 24 -126 Q8 -136 -6 -134 Q-18 -132 -24 -126 Z" fill="${C.ink}"/>
        <circle cx="-8" cy="-120" r="2.8" fill="${C.ink}"/>
        <circle cx="8" cy="-120" r="2.8" fill="${C.ink}"/>
        <path d="M-7 -108 Q0 -102 7 -108" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  function seoyeon(x, y, opts = {}) {
    const { scale = 1, pose = 'idle', umbrella = false } = opts;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${shadow(0, 4, 34, 8, 0.2)}
      <g class="${pose === 'idle' ? 'bob' : ''}">
        <path d="M-22 -34 L-24 4 L-8 4 L-6 -34 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M6 -34 L4 4 L20 4 L22 -34 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M-28 -98 Q-36 -58 -30 -26 Q0 -14 30 -26 Q36 -58 28 -98 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.8"/>
        <circle cx="0" cy="-120" r="26" fill="${C.skin}" stroke="${C.ink}" stroke-width="2.8"/>
        <path d="M-26 -122 Q-28 -150 0 -150 Q28 -150 26 -122 Q14 -138 -2 -134 Q-16 -132 -26 -122 Z" fill="${C.ink}"/>
        <path d="M-28 -126 Q-38 -140 -28 -152" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="-8" cy="-120" r="2.8" fill="${C.ink}"/>
        <circle cx="8" cy="-120" r="2.8" fill="${C.ink}"/>
        <path d="M-7 -108 Q0 -102 7 -108" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
        ${umbrella ? `<g transform="translate(-34 -152) rotate(-12)">
          <path d="M-58 0 Q0 -62 58 0 Q36 -12 18 0 Q0 -14 -18 0 Q-36 -12 -58 0 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2.8"/>
          <line x1="0" y1="0" x2="0" y2="44" stroke="${C.ink}" stroke-width="3"/>
          <path d="M0 44 Q0 56 12 54" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
        </g>` : ''}
      </g>
    </g>`;
  }

  function teacher(x, y, opts = {}) {
    const { scale = 1 } = opts;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${shadow(0, 4, 44, 9, 0.2)}
      <g class="bob-slow">
        <path d="M-28 -40 L-26 6 L26 6 L28 -40 Z" fill="${C.moss}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-34 -112 Q-46 -70 -38 -26 Q0 -12 38 -26 Q46 -70 34 -112 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-12 -108 L-12 -30 M12 -108 L12 -30" stroke="${C.ink}" stroke-width="1.4" opacity="0.25"/>
        <circle cx="0" cy="-142" r="31" fill="${C.skin}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-30 -150 Q-30 -174 0 -174 Q30 -174 30 -150 Q16 -158 0 -158 Q-16 -158 -30 -150 Z" fill="${C.ink}"/>
        <circle cx="-11" cy="-146" r="8" fill="none" stroke="${C.ink}" stroke-width="2.2"/>
        <circle cx="11" cy="-146" r="8" fill="none" stroke="${C.ink}" stroke-width="2.2"/>
        <line x1="-3" y1="-146" x2="3" y2="-146" stroke="${C.ink}" stroke-width="2"/>
        <path d="M-9 -128 Q0 -122 9 -128" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  function librarian(x, y, opts = {}) {
    const { scale = 1, pose = 'idle' } = opts;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${shadow(0, 4, 42, 9, 0.2)}
      <g class="${pose === 'idle' ? 'bob-slow' : ''}">
        <path d="M-28 -38 L-26 6 L26 6 L28 -38 Z" fill="${C.night2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-34 -108 Q-46 -68 -38 -24 Q0 -12 38 -24 Q46 -68 34 -108 Z" fill="${C.teal2}" stroke="${C.ink}" stroke-width="3"/>
        <circle cx="0" cy="-138" r="30" fill="${C.skin}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-26 -150 Q-30 -174 0 -174 Q30 -174 26 -150 Q12 -160 0 -158 Q-12 -160 -26 -150 Z" fill="${C.ink}"/>
        <path d="M-32 -148 Q-38 -158 -32 -168" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="-10" cy="-142" r="2.8" fill="${C.ink}"/>
        <circle cx="10" cy="-142" r="2.8" fill="${C.ink}"/>
        <path d="M-8 -128 Q0 -122 8 -128" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
        <g transform="translate(-30 -78) scale(0.55)">
          <path d="M-48 18 Q-26 8 0 18 Q26 8 48 18 L44 -18 Q22 -28 0 -18 Q-22 -28 -44 -18 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M0 18 L0 -18" fill="none" stroke="${C.ink}" stroke-width="2.6"/>
        </g>
      </g>
    </g>`;
  }

  function editor(x, y, opts = {}) {
    const scale = opts.scale || 1;
    return shopkeeper(x, y, opts) + `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M19 -160 L35 -190" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 -184 L39 -194 L43 -187 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2"/>
      <path d="M-18 -66 Q-8 -70 2 -64 Q12 -58 4 -50 Q-6 -44 -16 -50 Z" fill="${C.ink}" opacity="0.35"/>
      <rect x="-24" y="-58" width="16" height="10" rx="2" fill="${C.paper4}" stroke="${C.ink}" stroke-width="1.6"/>
    </g>`;
  }

  function postman(x, y, opts = {}) {
    const scale = opts.scale || 1;
    return shopkeeper(x, y, opts) + `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-34 -176 Q-32 -206 0 -206 Q32 -206 34 -176 Q18 -184 0 -184 Q-18 -184 -34 -176 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M-42 -178 L42 -178" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
      <rect x="26" y="-54" width="40" height="34" rx="5" fill="${C.teal2}" stroke="${C.ink}" stroke-width="2.6"/>
      <path d="M34 -42 L58 -42 M34 -32 L54 -32" stroke="${C.ink}" stroke-width="1.6" opacity="0.5"/>
    </g>`;
  }

  function witness(x, y, opts = {}) {
    const scale = opts.scale || 1;
    return teacher(x, y, opts) + `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M32 -18 Q48 -10 52 12 Q40 26 24 18 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2.6"/>
      <path d="M38 0 Q44 8 40 18" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.5"/>
    </g>`;
  }

  function oldTree(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round">
      ${shadow(0, 2, 70, 12, 0.2)}
      <path d="M-26 0 L-16 -150 Q0 -170 16 -150 L26 0 Z" fill="${C.brown}"/>
      <path d="M-16 -120 Q-52 -150 -48 -186 Q-20 -176 -8 -150 M16 -120 Q52 -150 48 -186 Q20 -176 8 -150" fill="${C.moss}"/>
      <circle cx="0" cy="-190" r="46" fill="${C.moss}"/>
      <circle cx="-34" cy="-164" r="30" fill="${C.teal2}"/>
      <circle cx="36" cy="-168" r="28" fill="${C.teal2}"/>
      <path d="M-14 -190 Q-8 -198 0 -190 Q8 -182 14 -190" fill="none" stroke="${C.paper4}" stroke-width="3"/>
      <path d="M-8 -176 Q0 -168 8 -176" fill="none" stroke="${C.paper4}" stroke-width="2"/>
    </g>`;
  }

  function umbrella(x, y, s = 1, color = C.red, rot = 0) {
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round">
      <path d="M-52 0 Q0 -56 52 0 Q32 -10 16 0 Q0 -12 -16 0 Q-32 -10 -52 0 Z" fill="${color}"/>
      <line x1="0" y1="0" x2="0" y2="44" stroke-width="3"/>
      <path d="M0 44 Q0 56 12 54" fill="none" stroke-width="3" stroke-linecap="round"/>
    </g>`;
  }

  // ---------- backdrops ----------
  function arch() {
    return `<g>
      <rect x="26" y="20" width="1548" height="700" rx="14" fill="${C.paper2}" stroke="${C.ink}" stroke-width="5"/>
      <rect x="58" y="54" width="1484" height="630" rx="6" fill="${C.paper}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M26 44 Q180 84 334 44 Q488 84 642 44 Q796 84 950 44 Q1104 84 1258 44 Q1412 84 1574 44 L1574 92 Q1412 132 1258 92 Q1104 132 950 92 Q796 132 642 92 Q488 132 334 92 Q180 132 26 92 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="4"/>
      <path d="M52 118 L52 690 L112 690 L100 118 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M1548 118 L1548 690 L1488 690 L1500 118 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
      ${[120, 340, 560, 780, 1000, 1220, 1440].map((x) => `<circle cx="${x}" cy="704" r="7" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>`).join('')}
      <rect x="52" y="684" width="1496" height="14" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
    </g>`;
  }

  function skyRain() {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${C.rain2}" opacity="0.45"/>
      ${cloud(260, 160, 1.1)}${cloud(1080, 126, 1.25)}${cloud(760, 110, 0.8)}
      ${rain(80, 88, 1440, 520, 70, 0.35)}
    </g>`;
  }

  function fishshop() {
    return `<g>
      ${skyRain()}
      <rect x="60" y="470" width="1480" height="212" fill="${C.paper3}"/>
      <path d="M60 470 Q300 430 560 470 Q820 510 1080 470 Q1340 430 1540 470 L1540 520 L60 520 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="130" y="300" width="520" height="180" rx="6" fill="${C.paper2}" stroke="${C.ink}" stroke-width="4"/>
      <rect x="156" y="326" width="468" height="128" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
      <path d="M156 326 L390 388 L624 326" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.35"/>
      ${txt(390, 300, '붕어빵', { size: 44, fill: C.ink, family: 'serif' })}
      ${txt(390, 414, '따뜻한 붕어빵', { size: 22, fill: C.ink2 })}
      <rect x="170" y="480" width="400" height="22" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="200" y="410" width="60" height="70" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M200 410 L260 440 L200 470 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2"/>
      <rect x="450" y="420" width="80" height="54" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      ${txt(490, 454, '영업중', { size: 20, fill: C.red })}
      <rect x="760" y="380" width="340" height="250" rx="8" fill="${C.paper2}" stroke="${C.ink}" stroke-width="4"/>
      <rect x="790" y="410" width="280" height="180" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
      <path d="M790 410 L930 480 L1070 410" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.3"/>
      <rect x="1090" y="430" width="270" height="110" rx="6" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="1110" y="446" width="230" height="16" rx="4" fill="${C.paper3}" opacity="0.6"/>
      <rect x="1110" y="472" width="170" height="12" rx="4" fill="${C.paper3}" opacity="0.5"/>
      <rect x="1110" y="492" width="200" height="12" rx="4" fill="${C.paper3}" opacity="0.5"/>
      <path d="M1120 420 Q1160 360 1220 410" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.5"/>
      ${fishIcon(550, 570, 0.8, C.mustard, -12)}
      ${fishIcon(610, 548, 0.7, C.teal2, 8)}
      ${fishIcon(300, 560, 0.65, C.mustard2, 17)}
      <g transform="translate(560 560)">
        <path d="M-70 54 Q-74 10 -40 -6 Q0 -22 40 -6 Q74 10 70 54 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-40 10 Q0 -4 40 10 M-52 30 Q0 14 52 30" fill="none" stroke="${C.brown}" stroke-width="2" opacity="0.45"/>
        <path d="M-70 54 L70 54" stroke="${C.ink}" stroke-width="3"/>
      </g>
      <g transform="translate(920 560)">
        <ellipse cx="0" cy="44" rx="82" ry="22" fill="${C.teal}" opacity="0.18"/>
        <path d="M-78 36 Q-78 -6 0 -10 Q78 -6 78 36 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-60 8 Q0 -2 60 8" fill="none" stroke="${C.ink}" stroke-width="1.6" opacity="0.4"/>
      </g>
      ${paw(640, 590, 1.1, C.ink, 0.65)}
      ${paw(602, 616, 0.9, C.ink, 0.5)}
      ${bones(934, 578, 1.1)}
      <g transform="translate(1180 470) rotate(-4)">
        <rect x="-70" y="-46" width="140" height="92" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-58 -26 L58 -26 M-58 -8 L58 -8 M-58 10 L58 10 M-58 28 L58 28" stroke="${C.ink}" stroke-width="1.4" opacity="0.4"/>
        <rect x="-22" y="-42" width="44" height="10" rx="3" fill="${C.teal}" stroke="${C.ink}" stroke-width="2"/>
      </g>
      ${cat(820, 556, { scale: 0.95, pose: 'sit' })}
      ${magpie(1330, 250, { scale: 0.9, pose: 'perch' })}
      ${shopkeeper(300, 520, { scale: 0.95 })}
      ${hana(230, 600, { scale: 0.92 })}
      <g transform="translate(1380 560) rotate(-8)">
        <rect x="-54" y="-24" width="108" height="48" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
        ${txt(0, 7, '생선', { size: 24, fill: C.ink2 })}
      </g>
    </g>`;
  }

  function stationery() {
    return `<g>
      ${skyRain()}
      <rect x="60" y="486" width="1480" height="196" fill="${C.paper3}"/>
      <path d="M60 486 Q320 448 580 486 Q840 524 1100 486 Q1360 448 1540 486 L1540 530 L60 530 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="150" y="290" width="600" height="196" rx="6" fill="${C.paper2}" stroke="${C.ink}" stroke-width="4"/>
      <rect x="180" y="320" width="540" height="136" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
      ${txt(450, 382, '문구점', { size: 40, family: 'serif' })}
      ${txt(450, 430, '연필 · 공책 · 우산', { size: 20, fill: C.ink2 })}
      <rect x="190" y="484" width="520" height="24" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="220" y="420" width="90" height="64" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      ${txt(265, 456, '문구', { size: 20, fill: C.red })}
      <rect x="360" y="442" width="70" height="42" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="470" y="424" width="90" height="60" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      <g transform="translate(1075 455)">
        <ellipse cx="0" cy="50" rx="70" ry="20" fill="${C.teal}" opacity="0.16"/>
        <rect x="-46" y="6" width="92" height="50" rx="6" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-54" y="-8" width="108" height="16" rx="6" fill="${C.teal2}" stroke="${C.ink}" stroke-width="3"/>
        ${umbrella(-14, -6, 0.8, C.red, -8)}
        ${umbrella(18, -2, 0.75, C.mustard, 10)}
        ${umbrella(42, 0, 0.7, C.teal2, 22)}
        <g transform="translate(-22 46) rotate(-8)">
          <rect x="-26" y="-12" width="52" height="24" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
          ${txt(0, 5, '민준', { size: 13, fill: C.red })}
          <path d="M-22 -12 Q-22 -22 -8 -18" fill="none" stroke="${C.ink}" stroke-width="1.6"/>
        </g>
      </g>
      <g transform="translate(960 620)">
        <path d="M-90 26 Q-80 -18 -10 -22 Q60 -18 70 26 Z" fill="${C.rain}" opacity="0.28"/>
        <path d="M-60 22 Q-44 4 -20 12 Q4 -4 30 10 Q48 4 58 22" fill="none" stroke="${C.teal}" stroke-width="3" opacity="0.6"/>
      </g>
      <g transform="translate(1320 420) rotate(5)">
        <rect x="-76" y="-52" width="152" height="104" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-62 -28 L62 -28 M-62 -8 L62 -8 M-62 12 L44 12" stroke="${C.ink}" stroke-width="1.5" opacity="0.4"/>
        <circle cx="-54" cy="-40" r="6" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/>
        ${txt(0, 38, '메모', { size: 20, fill: C.red })}
      </g>
      ${minjun(790, 580, { scale: 0.95 })}
      ${seoyeon(960, 580, { scale: 0.95, umbrella: true })}
      ${shopkeeper(300, 530, { scale: 0.92 })}
      ${hana(230, 620, { scale: 0.95 })}
      ${magpie(1380, 250, { scale: 0.75, pose: 'perch' })}
    </g>`;
  }

  function schoolyard() {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${C.rain2}" opacity="0.4"/>
      ${cloud(300, 150, 1.05, C.white)}${cloud(1160, 130, 1.15, C.white)}
      <path d="M360 170 Q600 70 880 150 Q1120 220 1360 120" fill="none" stroke="${C.mustard}" stroke-width="8" opacity="0.5"/>
      <path d="M360 170 Q600 70 880 150 Q1120 220 1360 120" fill="none" stroke="${C.red}" stroke-width="4" opacity="0.35"/>
      <rect x="60" y="500" width="1480" height="182" fill="${C.teal2}" opacity="0.35"/>
      <path d="M60 500 Q360 470 660 500 Q960 530 1260 500 Q1420 484 1540 500 L1540 540 L60 540 Z" fill="${C.moss}" opacity="0.3"/>
      <g opacity="0.65">
        ${[120, 240, 360, 480, 600, 720, 840, 960, 1080, 1200, 1320, 1440].map((x) => `<rect x="${x}" y="410" width="8" height="110" fill="${C.paper3}" stroke="${C.ink}" stroke-width="2"/>`).join('')}
        <rect x="100" y="430" width="1440" height="10" fill="${C.paper3}" stroke="${C.ink}" stroke-width="2"/>
      </g>
      <rect x="60" y="540" width="1480" height="142" fill="${C.paper3}" opacity="0.55"/>
      <g transform="translate(520 600)">
        <path d="M-150 40 Q-130 10 -60 8 Q20 6 80 18 Q140 30 150 44 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-140 30 Q-80 -6 0 -8 Q80 -6 140 30" fill="none" stroke="${C.red}" stroke-width="3" opacity="0.55"/>
        <path d="M-120 44 Q-60 30 0 32 Q70 30 120 44" fill="none" stroke="${C.teal}" stroke-width="3" opacity="0.45"/>
      </g>
      <g transform="translate(900 580) rotate(-6)">
        <rect x="-84" y="-58" width="168" height="116" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-68" y="-42" width="136" height="64" fill="${C.teal2}" opacity="0.4"/>
        ${[0, 1, 2, 3].map((i) => `<circle cx="${-44 + i * 26}" cy="${-6 + (i % 2) * 8}" r="8" fill="${C.skin}" stroke="${C.ink}" stroke-width="1.6"/>`).join('')}
        <path d="M-54 12 Q0 -2 54 12" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.5"/>
        ${txt(0, 46, '어제', { size: 18, fill: C.ink2 })}
      </g>
      <g transform="translate(1130 590) rotate(4)">
        <rect x="-76" y="-62" width="152" height="124" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-58 -36 L58 -36 M-58 -16 L58 -16 M-58 4 L58 4 M-58 24 L34 24" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/>
        <circle cx="-58" cy="-54" r="5" fill="${C.red}" stroke="${C.ink}" stroke-width="1.5"/>
        ${txt(0, 50, '일기', { size: 18, fill: C.red })}
      </g>
      ${teacher(300, 530, { scale: 0.95 })}
      ${minjun(760, 560, { scale: 0.9 })}
      ${seoyeon(880, 560, { scale: 0.9 })}
      ${cat(1010, 570, { scale: 0.7, pose: 'sit' })}
      ${hana(230, 610, { scale: 0.92 })}
      ${magpie(1380, 250, { scale: 0.6, pose: 'perch' })}
      ${rain(80, 80, 1440, 380, 24, 0.18)}
    </g>`;
  }

  function library() {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${C.paper2}"/>
      <rect x="60" y="500" width="1480" height="182" fill="${C.paper3}"/>
      <g transform="translate(90 130)">
        <rect x="0" y="0" width="430" height="430" fill="${C.brown}" stroke="${C.ink}" stroke-width="4"/>
        ${[0, 1, 2, 3, 4].map((r) => `<g transform="translate(18 ${28 + r * 80})">
          <rect x="0" y="0" width="394" height="12" fill="${C.paper3}" stroke="${C.ink}" stroke-width="2"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${8 + i * 47}" y="-34" width="36" height="34" fill="${[C.teal2, C.mustard, C.red, C.paper4, C.moss][(i + r) % 5]}" stroke="${C.ink}" stroke-width="1.8"/>`).join('')}
        </g>`).join('')}
      </g>
      <g transform="translate(1110 150)">
        <rect x="0" y="0" width="390" height="330" fill="${C.paper4}" stroke="${C.ink}" stroke-width="4"/>
        <rect x="18" y="18" width="354" height="294" fill="${C.rain2}" opacity="0.4"/>
        <path d="M195 18 L195 312 M18 165 L372 165" stroke="${C.ink}" stroke-width="4" opacity="0.5"/>
        <path d="M40 280 Q120 220 195 250 Q270 280 350 220" fill="none" stroke="${C.teal}" stroke-width="4" opacity="0.35"/>
      </g>
      <g transform="translate(760 480)">
        <rect x="-260" y="0" width="520" height="34" rx="4" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-230" y="34" width="26" height="100" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="204" y="34" width="26" height="100" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        ${openBook(-90, -18, 0.85)}
        ${openBook(80, -10, 0.7, C.paper2)}
      </g>
      <g transform="translate(1080 590) rotate(3)">
        <rect x="-74" y="-42" width="148" height="84" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-58 -22 L58 -22 M-58 -4 L58 -4 M-58 14 L38 14" stroke="${C.ink}" stroke-width="1.4" opacity="0.45"/>
        ${txt(0, 32, '대출 카드', { size: 16, fill: C.red })}
      </g>
      <g transform="translate(880 600) rotate(-4)">
        <rect x="-56" y="-40" width="112" height="80" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-44" y="-28" width="88" height="46" fill="${C.teal2}" opacity="0.35"/>
        <circle cx="-16" cy="-8" r="7" fill="${C.skin}" stroke="${C.ink}" stroke-width="1.4"/>
        <circle cx="18" cy="-8" r="7" fill="${C.skin}" stroke="${C.ink}" stroke-width="1.4"/>
        ${txt(0, 32, '어제 저녁', { size: 14, fill: C.ink2 })}
      </g>
      ${clockFace(1280, 250, 1.1, [10, 2])}
      ${librarian(290, 540, { scale: 0.95 })}
      ${minjun(720, 570, { scale: 0.85 })}
      ${seoyeon(810, 570, { scale: 0.85 })}
      ${hana(230, 610, { scale: 0.92 })}
      ${magpie(1380, 250, { scale: 0.55, pose: 'perch' })}
    </g>`;
  }

  function libraryNight() {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${C.night}"/>
      <rect x="60" y="56" width="1480" height="626" fill="${C.night2}" opacity="0.5"/>
      <g transform="translate(1120 120)">
        <circle cx="0" cy="0" r="92" fill="${C.paper4}" opacity="0.85"/>
        <circle cx="30" cy="-20" r="90" fill="${C.night2}"/>
        <circle cx="-30" cy="30" r="5" fill="${C.paper4}" opacity="0.8"/>
        <circle cx="46" cy="36" r="3" fill="${C.paper4}" opacity="0.7"/>
      </g>
      <g transform="translate(90 140)" opacity="0.9">
        ${[0, 1, 2, 3].map((r) => `<g transform="translate(0 ${r * 96})">
          <rect x="0" y="0" width="360" height="12" fill="${C.brown}" stroke="${C.ink}" stroke-width="2"/>
          ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${10 + i * 48}" y="-36" width="36" height="36" fill="${[C.teal2, C.mustard, C.red, C.paper4, C.moss][(i + r) % 5]}" stroke="${C.ink}" stroke-width="1.8"/>`).join('')}
        </g>`).join('')}
      </g>
      <g transform="translate(760 470)">
        <rect x="-270" y="0" width="540" height="34" rx="4" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-240" y="34" width="24" height="110" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="216" y="34" width="24" height="110" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        ${openBook(0, -26, 1.15)}
      </g>
      <g transform="translate(960 560) rotate(-8)">
        <path d="M-86 22 Q-60 -10 0 0 Q60 10 86 -10 L80 34 Q30 48 -10 34 Q-54 44 -86 22 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-12 8 L8 30 M10 6 L30 26" stroke="${C.ink}" stroke-width="2.4"/>
      </g>
      ${inkBottle(1120, 622, 1.05)}
      ${feather(1230, 600, 0.9, 18)}
      ${paw(760, 630, 0.85, C.ink, 0.55)}
      <g transform="translate(1000 590)" opacity="0.75">
        <path d="M-30 20 L10 6 M-16 24 L24 10" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-30 20 L-38 12 M24 10 L32 2" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
      </g>
      ${cat(700, 570, { scale: 0.95, pose: 'sad' })}
      ${magpie(1270, 300, { scale: 0.95, pose: 'perch' })}
      ${librarian(320, 530, { scale: 0.9 })}
      ${hana(230, 620, { scale: 0.92 })}
      <g opacity="0.18">${rain(80, 80, 1440, 420, 30, 0.5)}</g>
    </g>`;
  }

  function newsroom() {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${C.paper2}"/>
      <rect x="60" y="56" width="1480" height="120" fill="${C.teal}" opacity="0.18"/>
      <g transform="translate(1000 110)">
        <rect x="0" y="0" width="440" height="210" fill="${C.paper4}" stroke="${C.ink}" stroke-width="4"/>
        <rect x="16" y="16" width="408" height="178" fill="${C.rain2}" opacity="0.55"/>
        <path d="M220 16 L220 194 M16 105 L424 105" stroke="${C.ink}" stroke-width="3" opacity="0.5"/>
        ${rain(40, 30, 360, 150, 22, 0.55)}
      </g>
      <rect x="90" y="420" width="700" height="40" rx="4" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="120" y="460" width="30" height="220" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="730" y="460" width="30" height="220" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <g transform="translate(420 410) rotate(-2)">
        <rect x="-170" y="-46" width="340" height="92" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        ${txt(0, -16, '말랑 마을 신문', { size: 26, family: 'serif' })}
        ${txt(0, 16, '호외 · 정정 보도', { size: 17, fill: C.red })}
      </g>
      <g transform="translate(1180 300) rotate(2)">
        <rect x="-90" y="-120" width="180" height="240" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-72" y="-100" width="144" height="40" fill="${C.red}" opacity="0.55"/>
        <path d="M-72 -40 L72 -40 M-72 -20 L72 -20 M-72 0 L72 0 M-72 20 L40 20 M-72 40 L60 40" stroke="${C.ink}" stroke-width="1.3" opacity="0.4"/>
        ${txt(0, 78, '오보', { size: 28, fill: C.red })}
      </g>
      <g transform="translate(860 470)">
        <rect x="-120" y="0" width="240" height="28" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-100" y="28" width="20" height="120" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="80" y="28" width="20" height="120" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        ${txt(0, -18, '편집 데스크', { size: 18, fill: C.ink2 })}
      </g>
      <g transform="translate(1280 420) rotate(4)">
        <rect x="-76" y="-52" width="152" height="104" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-62 -30 L62 -30 M-62 -10 L62 -10 M-62 10 L44 10" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/>
        ${txt(0, 38, '기자 메모', { size: 16, fill: C.red })}
      </g>
      ${paw(720, 630, 0.9, C.ink, 0.55)}
      ${feather(1120, 610, 0.95, 16)}
      ${cat(820, 566, { scale: 0.92, pose: 'sit' })}
      ${magpie(1180, 250, { scale: 0.86, pose: 'perch' })}
      ${editor(300, 530, { scale: 0.94 })}
      ${hana(230, 620, { scale: 0.92 })}
    </g>`;
  }

  function stationeryFront() {
    return `<g>
      ${skyRain()}
      <rect x="60" y="500" width="1480" height="182" fill="${C.paper3}"/>
      <path d="M60 500 Q360 470 660 500 Q960 530 1260 500 Q1420 484 1540 500 L1540 540 L60 540 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="120" y="286" width="560" height="210" rx="6" fill="${C.paper2}" stroke="${C.ink}" stroke-width="4"/>
      <rect x="148" y="316" width="504" height="150" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
      ${txt(400, 300, '문구점', { size: 42, family: 'serif' })}
      ${txt(400, 396, '쪽지 · 연필 · 봉투', { size: 21, fill: C.ink2 })}
      <rect x="160" y="496" width="480" height="22" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <g transform="translate(710 520) rotate(-6)">
        <rect x="-64" y="-44" width="128" height="88" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-50 -22 L50 -22 M-50 -2 L50 -2 M-50 18 L28 18" stroke="${C.ink}" stroke-width="1.4" opacity="0.45"/>
        ${txt(0, 38, '쪽지', { size: 16, fill: C.red })}
      </g>
      ${paw(610, 620, 1.0, C.ink, 0.55)}
      ${paw(648, 600, 0.85, C.ink, 0.42)}
      <g transform="translate(980 600) rotate(4)">
        <rect x="-52" y="-36" width="104" height="72" rx="3" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-38 -16 L38 -16 M-38 2 L38 2 M-38 20 L18 20" stroke="${C.ink}" stroke-width="1.3" opacity="0.45"/>
      </g>
      ${minjun(740, 570, { scale: 1.0 })}
      ${seoyeon(930, 570, { scale: 1.0 })}
      ${witness(320, 540, { scale: 0.95 })}
      ${hana(230, 625, { scale: 0.92 })}
      ${magpie(1400, 250, { scale: 0.7, pose: 'perch' })}
      ${rain(80, 80, 1440, 380, 22, 0.18)}
    </g>`;
  }

  function postoffice() {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${C.paper2}"/>
      <rect x="60" y="56" width="1480" height="110" fill="${C.mustard}" opacity="0.2"/>
      <g transform="translate(90 120)">
        <rect x="0" y="0" width="520" height="300" fill="${C.teal}" stroke="${C.ink}" stroke-width="4"/>
        <rect x="20" y="20" width="480" height="260" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
        ${[...Array(18)].map((_, i) => {
          const col = i % 6, row = Math.floor(i / 6);
          return `<g transform="translate(${38 + col * 78} ${38 + row * 78})"><rect x="0" y="0" width="62" height="58" rx="3" fill="${[C.mustard2, C.paper2, C.teal2][i % 3]}" stroke="${C.ink}" stroke-width="2"/><path d="M8 42 L54 42 M8 48 L40 48" stroke="${C.ink}" stroke-width="1.2" opacity="0.4"/></g>`;
        }).join('')}
        ${txt(260, 292, '우편함', { size: 22, fill: C.paper4 })}
      </g>
      <g transform="translate(900 470)">
        <rect x="-230" y="0" width="460" height="34" rx="4" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-210" y="34" width="26" height="140" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="184" y="34" width="26" height="140" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
        ${envelope(-130, -30, 0.75)}
        ${envelope(-20, -22, 0.62)}
        ${stampIcon(90, -30, 0.55)}
      </g>
      <g transform="translate(700 600) rotate(-8)">
        <path d="M-86 22 Q-60 -10 0 0 Q60 10 86 -10 L80 34 Q30 48 -10 34 Q-54 44 -86 22 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      </g>
      <g transform="translate(1000 620) rotate(3)">
        <rect x="-60" y="-34" width="120" height="68" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <circle cx="-18" cy="0" r="14" fill="${C.ink}" opacity="0.65"/>
        <circle cx="18" cy="-6" r="8" fill="${C.ink}" opacity="0.4"/>
        ${txt(0, 30, '잉크', { size: 14, fill: C.red })}
      </g>
      <g transform="translate(1230 590) rotate(4)">
        <rect x="-66" y="-48" width="132" height="96" rx="3" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M-52 -24 L52 -24 M-52 -4 L52 -4 M-52 16 L26 16" stroke="${C.ink}" stroke-width="1.4" opacity="0.45"/>
        ${txt(0, 38, '수첩', { size: 15, fill: C.red })}
      </g>
      ${cat(850, 566, { scale: 0.9, pose: 'sit' })}
      ${magpie(760, 500, { scale: 0.82, pose: 'perch' })}
      ${postman(310, 530, { scale: 0.93 })}
      ${hana(230, 625, { scale: 0.92 })}
      ${stampIcon(1400, 300, 0.8)}
    </g>`;
  }

  function townBase(restored = false) {
    return `<g>
      <rect x="60" y="56" width="1480" height="626" fill="${restored ? C.mustard2 : C.rain2}" opacity="${restored ? 0.35 : 0.4}"/>
      ${cloud(260, 140, 1.05)}${cloud(1180, 120, 1.2)}${cloud(760, 100, 0.8)}
      <g opacity="${restored ? 1 : 0.75}">
        <path d="M80 520 L80 360 L240 360 L240 520 Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M60 360 L160 300 L260 360 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="120" y="410" width="40" height="52" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M300 520 L300 330 L470 330 L470 520 Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M280 330 L385 260 L490 330 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="350" y="380" width="46" height="60" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M540 520 L540 350 L710 350 L710 520 Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M520 350 L625 286 L730 350 Z" fill="${C.moss}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="590" y="400" width="44" height="58" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M780 520 L780 380 L950 380 L950 520 Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M760 380 L865 320 L970 380 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="830" y="430" width="44" height="52" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M1020 520 L1020 340 L1200 340 L1200 520 Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M1000 340 L1110 270 L1220 340 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="1070" y="390" width="50" height="60" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M1270 520 L1270 370 L1440 370 L1440 520 Z" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        <path d="M1250 370 L1355 306 L1460 370 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="3"/>
        <rect x="1320" y="420" width="44" height="54" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>
      </g>
      <rect x="60" y="520" width="1480" height="162" fill="${restored ? C.paper3 : C.rain}" opacity="${restored ? 0.658 : 0.25}"/>
      ${rain(80, 90, 1440, 420, restored ? 0 : 60, restored ? 0 : 0.3)}
      ${oldTree(1440, 590, 0.85)}
    </g>`;
  }

  function title(L = {}) {
    return `<g>
      <rect x="0" y="0" width="1600" height="1000" fill="${C.night2}"/>
      <rect x="0" y="0" width="1600" height="1000" fill="${C.rain}" opacity="0.25"/>
      ${rain(0, 0, 1600, 760, 90, 0.35)}
      ${townBase(false)}
      <rect x="0" y="720" width="1600" height="280" fill="${C.paper}" opacity="0.96"/>
      <path d="M0 720 Q200 690 400 720 Q600 750 800 720 Q1000 690 1200 720 Q1400 750 1600 720 L1600 1000 L0 1000 Z" fill="${C.paper}"/>
      ${hana(420, 780, { scale: 1.1 })}
      ${magpie(1160, 690, { scale: 1.05, pose: 'perch' })}
      ${cat(1270, 790, { scale: 0.95, pose: 'sit' })}
      <g transform="translate(760 820)">
        <rect x="-180" y="-50" width="360" height="100" rx="8" fill="${C.paper4}" stroke="${C.ink}" stroke-width="4" transform="rotate(-1.5)"/>
        ${txt(0, -4, L.sign || '붕어빵 [ ] 맛있다', { size: 30, family: 'serif' })}
        ${txt(0, 30, L.signHint || '간판의 빈칸을 채워 주세요', { size: 18, fill: C.ink2 })}
      </g>
    </g>`;
  }

  function sign(choice, L = {}) {
    const filled = choice === 'ga' ? '가' : choice === 'eun' ? '은' : '';
    return `<g>
      ${skyRain()}
      <rect x="60" y="470" width="1480" height="212" fill="${C.paper3}"/>
      <g transform="translate(800 330)">
        <rect x="-360" y="-150" width="720" height="300" rx="8" fill="${C.paper2}" stroke="${C.ink}" stroke-width="5"/>
        <rect x="-330" y="-120" width="660" height="240" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
        ${txt(-200, -24, '붕어빵', { size: 62, family: 'serif' })}
        ${txt(0, -24, filled || '□', { size: 62, fill: filled ? C.red : C.ink2, family: 'serif' })}
        ${txt(200, -24, '맛있다', { size: 62, family: 'serif' })}
        ${txt(0, 58, L.place || '말랑 마을 · 붕어빵 가게', { size: 22, fill: C.teal })}
        ${filled ? `<circle cx="230" cy="-42" r="46" fill="none" stroke="${C.red}" stroke-width="6" opacity="0.7" transform="rotate(-8 230 -42)"/>` : ''}
      </g>
      ${shopkeeper(300, 560, { scale: 1.05 })}
      ${hana(1180, 610, { scale: 1.02, flip: true })}
      ${magpie(1260, 260, { scale: 0.9, pose: 'perch' })}
      <g transform="translate(800 760)">
        <rect x="-300" y="-46" width="600" height="92" rx="8" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
        ${txt(0, -8, choice ? (choice === 'ga' ? (L.gaResult || '붕어빵이 맛있다!') : (L.eunResult || '붕어빵은 맛있다!')) : (L.prompt || '간판에 알맞은 조사를 놓아 보세요'), { size: 24, fill: C.ink })}
        ${txt(0, 26, choice ? (L.after || '가게 안을 살펴볼까요?') : (L.pick || '가 / 은'), { size: 18, fill: C.ink2 })}
      </g>
    </g>`;
  }

  // ---------- map, intro, result, ending ----------
  function map(solved, nextIndex, L = {}, chapter = 1) {
    const CASE_IDS = L.caseIds || (chapter === 2
      ? ['case-06-newspaper', 'case-07-call', 'case-08-letter']
      : ['case-01-fish', 'case-02-umbrella', 'case-03-picnic', 'case-04-promise', 'case-05-library']);
    const names = L.caseNames || (chapter === 2
      ? ['신문사', '문구점 앞', '우체국']
      : ['생선 가게', '문구점', '운동장', '도서관', '도서관 (밤)']);
    const nodes = chapter === 2
      ? [
        { x: 330, y: 330, icon: 'newspaper' },
        { x: 800, y: 430, icon: 'pencil' },
        { x: 1270, y: 330, icon: 'envelope' }
      ]
      : [
        { x: 360, y: 270, icon: 'fish' },
        { x: 1220, y: 250, icon: 'umbrella' },
        { x: 800, y: 450, icon: 'mat' },
        { x: 430, y: 700, icon: 'clock' },
        { x: 1170, y: 700, icon: 'book' }
      ];
    let out = `<g>
      <rect x="60" y="56" width="1480" height="900" rx="10" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/>
      <path d="M110 760 Q250 560 430 610 Q620 660 760 520 Q900 380 1090 420 Q1320 470 1490 300" fill="none" stroke="${C.teal2}" stroke-width="10" opacity="0.35" stroke-dasharray="2 18" stroke-linecap="round"/>
      <path d="M110 220 Q330 150 500 230 Q680 310 840 220 Q1030 120 1250 200 Q1400 260 1490 220" fill="none" stroke="${C.teal2}" stroke-width="8" opacity="0.25" stroke-dasharray="2 16"/>
      <g transform="translate(800 150)">
        <rect x="-260" y="-42" width="520" height="84" rx="8" fill="${C.paper2}" stroke="${C.ink}" stroke-width="4" transform="rotate(-1)"/>
        ${txt(0, 12, L.title || '말랑 마을 지도', { size: 34, family: 'serif' })}
        ${L.chapterTitle ? txt(0, 34, L.chapterTitle, { size: 17, fill: C.teal }) : ''}
      </g>`;
    nodes.forEach((node, i) => {
      const done = solved.includes(CASE_IDS[i]);
      const current = i === nextIndex;
      out += `<g transform="translate(${node.x} ${node.y})">
        ${current ? `<circle cx="0" cy="0" r="88" fill="none" stroke="${C.mustard}" stroke-width="7" opacity="0.75" class="map-pulse"/>` : ''}
        <rect x="-82" y="-62" width="164" height="124" rx="10" fill="${done ? C.paper4 : C.paper2}" stroke="${C.ink}" stroke-width="4"/>
        <circle cx="-58" cy="-40" r="18" fill="${done ? C.moss : C.ink2}" stroke="${C.ink}" stroke-width="2"/>
        ${txt(-58, -32, String(i + 1), { size: 18, fill: C.paper4 })}
        <g transform="translate(0 -18) scale(0.8)">${mapIcon(node.icon, done)}</g>
        ${txt(0, 38, names[i] || '', { size: 16, fill: C.ink })}
        ${done ? `<g transform="translate(52 36) rotate(-10)"><rect x="-30" y="-14" width="60" height="28" rx="5" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/>${txt(0, 7, L.solved || '해결', { size: 15, fill: C.paper4 })}</g>` : ''}
        ${current ? `<g transform="translate(0 82)"><rect x="-58" y="-18" width="116" height="36" rx="18" fill="${C.mustard}" stroke="${C.ink}" stroke-width="3"/>${txt(0, 7, L.next || '다음 사건', { size: 16, fill: C.ink })}</g>` : ''}
      </g>`;
    });
    out += `</g>`;
    return out;
  }

  function mapIcon(name, done) {
    if (name === 'fish') return fishIcon(0, 0, 1.1, done ? C.mustard : C.grey, -8);
    if (name === 'umbrella') return umbrella(0, -16, 0.6, done ? C.red : C.grey, -8);
    if (name === 'mat') return `<g stroke="${C.ink}" stroke-width="2.4"><path d="M-42 18 Q-30 -2 0 -2 Q30 -2 42 18 Z" fill="${done ? C.mustard2 : C.grey}"/><path d="M-30 12 Q0 -4 30 12" fill="none" stroke="${done ? C.red : C.ink2}"/></g>`;
    if (name === 'clock') return clockFace(0, 0, 0.7, [10, 2]);
    if (name === 'newspaper') return `<g transform="rotate(-4)"><rect x="-46" y="-32" width="92" height="64" rx="3" fill="${done ? C.paper4 : C.grey2}" stroke="${C.ink}" stroke-width="2.5"/><path d="M-34 -18 L34 -18 M-34 -4 L34 -4 M-34 10 L20 10" stroke="${C.ink}" stroke-width="1.6" opacity="0.5"/><rect x="-46" y="-32" width="92" height="14" fill="${done ? C.red : C.grey}" opacity="0.55"/></g>`;
    if (name === 'pencil') return `<g transform="rotate(-30)"><rect x="-42" y="-8" width="70" height="16" rx="3" fill="${done ? C.mustard : C.grey}" stroke="${C.ink}" stroke-width="2.4"/><path d="M28 -8 L46 0 L28 8 Z" fill="${C.skin}" stroke="${C.ink}" stroke-width="2"/><path d="M38 -2 L46 0 L38 2 Z" fill="${C.ink}"/></g>`;
    if (name === 'envelope') return envelope(0, 0, 1.1, done ? C.paper4 : C.grey2);
    return openBook(0, 0, 0.62, done ? C.paper4 : C.grey2);
  }

  function introPanelArt(caseId, index) {
    const icons = {
      'case-01-fish': [['rain', 'sign'], ['basket'], ['paw', 'bones']],
      'case-02-umbrella': [['umbrella'], ['minjun', 'seoyeon'], ['memo']],
      'case-03-picnic': [['mat'], ['photo'], ['diary']],
      'case-04-promise': [['clock'], ['note'], ['photo']],
      'case-05-library': [['book', 'ink'], ['cat'], ['feather', 'paw']],
      'case-06-newspaper': [['newspaper', 'feather'], ['cat', 'paw'], ['memo']],
      'case-07-call': [['footsteps', 'note'], ['minjun', 'seoyeon'], ['witness']],
      'case-08-letter': [['envelope', 'stamp'], ['magpie', 'letter'], ['cat', 'notebook']]
    };
    const set = (icons[caseId] || [['magnifier']])[index] || ['magnifier'];
    let out = `<g transform="translate(0 0)">`;
    set.forEach((name, i) => {
      const x = (set.length === 1 ? 0 : (i === 0 ? -62 : 62));
      if (name === 'rain') out += rain(-80 + x, -70, 160, 140, 14, 0.5);
      else if (name === 'sign') out += `<g transform="translate(${x} 0)"><rect x="-70" y="-34" width="140" height="68" rx="5" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>${txt(0, 8, '붕어빵 [ ]', { size: 18 })}</g>`;
      else if (name === 'basket') out += `<g transform="translate(${x} 0)"><path d="M-54 22 Q-58 -8 -28 -16 Q0 -24 28 -16 Q58 -8 54 22 Z" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-40 2 Q0 -10 40 2" fill="none" stroke="${C.brown}" stroke-width="2"/></g>`;
      else if (name === 'paw') out += paw(x, 8, 1.1, C.ink, 0.55);
      else if (name === 'bones') out += bones(x, 10, 0.9);
      else if (name === 'umbrella') out += umbrella(x, -12, 0.85, C.red, -10);
      else if (name === 'minjun') out += minjun(x - 18, 48, { scale: 0.55 });
      else if (name === 'seoyeon') out += seoyeon(x + 18, 48, { scale: 0.55, umbrella: true });
      else if (name === 'memo') out += `<g transform="translate(${x} 0)"><rect x="-52" y="-38" width="104" height="76" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-36 -18 L36 -18 M-36 0 L36 0 M-36 18 L20 18" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/></g>`;
      else if (name === 'mat') out += `<g transform="translate(${x} 6)"><path d="M-62 22 Q-48 -8 0 -8 Q48 -8 62 22 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/><path d="M-48 14 Q0 -6 48 14" fill="none" stroke="${C.red}" stroke-width="2.5"/></g>`;
      else if (name === 'photo') out += `<g transform="translate(${x} 0)"><rect x="-48" y="-38" width="96" height="76" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><rect x="-36" y="-26" width="72" height="40" fill="${C.teal2}" opacity="0.5"/><circle cx="-12" cy="-6" r="6" fill="${C.skin}" stroke="${C.ink}" stroke-width="1.4"/><circle cx="12" cy="-6" r="6" fill="${C.skin}" stroke="${C.ink}" stroke-width="1.4"/></g>`;
      else if (name === 'diary') out += `<g transform="translate(${x} 0)"><rect x="-46" y="-38" width="92" height="76" rx="4" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-32 -18 L32 -18 M-32 0 L32 0 M-32 18 L18 18" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/></g>`;
      else if (name === 'clock') out += clockFace(x, 0, 0.9, [10, 2]);
      else if (name === 'note') out += `<g transform="translate(${x} 0) rotate(-4)"><rect x="-44" y="-30" width="88" height="60" rx="3" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-28 -10 L28 -10 M-28 8 L16 8" stroke="${C.ink}" stroke-width="1.5" opacity="0.5"/></g>`;
      else if (name === 'book') out += openBook(x, 0, 0.9);
      else if (name === 'ink') out += inkBottle(x, 0, 0.8);
      else if (name === 'cat') out += cat(x, 44, { scale: 0.75, pose: 'sad' });
      else if (name === 'feather') out += feather(x, 0, 0.8);
      else if (name === 'footprint' || name === 'footsteps' || name === 'paw') out += paw(x, 8, 0.9, C.ink, 0.5);
      else if (name === 'newspaper') out += `<g transform="translate(${x} 0) rotate(-4)"><rect x="-52" y="-36" width="104" height="72" rx="3" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-38 -18 L38 -18 M-38 -2 L38 -2 M-38 14 L22 14" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/><rect x="-52" y="-36" width="104" height="14" fill="${C.red}" opacity="0.5"/></g>`;
      else if (name === 'envelope') out += envelope(x, 0, 1.0);
      else if (name === 'stamp') out += stampIcon(x, 0, 0.7);
      else if (name === 'letter') out += `<g transform="translate(${x} 0) rotate(-4)"><rect x="-48" y="-34" width="96" height="68" rx="3" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-34 -16 L34 -16 M-34 0 L34 0 M-34 16 L14 16" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/></g>`;
      else if (name === 'notebook') out += `<g transform="translate(${x} 0) rotate(3)"><rect x="-42" y="-36" width="84" height="72" rx="3" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-30 -18 L30 -18 M-30 -2 L30 -2 M-30 14 L12 14" stroke="${C.ink}" stroke-width="1.5" opacity="0.45"/><rect x="-46" y="-40" width="10" height="80" rx="3" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/></g>`;
      else if (name === 'witness') out += `<g transform="translate(${x} 0)"><circle cx="0" cy="-8" r="22" fill="${C.skin}" stroke="${C.ink}" stroke-width="3"/><path d="M-34 40 Q-30 -2 0 -2 Q30 -2 34 40 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>${txt(0, 48, '?', { size: 26, fill: C.red })}</g>`;
      else if (name === 'pencil') out += `<g transform="translate(${x} 0) rotate(-28)"><rect x="-44" y="-8" width="72" height="16" rx="3" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.4"/><path d="M28 -8 L48 0 L28 8 Z" fill="${C.skin}" stroke="${C.ink}" stroke-width="2"/></g>`;
      else out += magnifier(x, 0, 1.1);
    });
    out += `</g>`;
    return out;
  }

  function newspaper({ title, body, color, solved, wrong, button, notebook, newspaper }) {
    return `<g>
      <rect x="240" y="80" width="1120" height="700" rx="6" fill="${C.paper4}" stroke="${C.ink}" stroke-width="4" transform="rotate(-0.6 800 430)"/>
      <rect x="270" y="110" width="1060" height="640" fill="none" stroke="${C.ink}" stroke-width="1.5" opacity="0.4" transform="rotate(-0.6 800 430)"/>
      <g transform="rotate(-0.6 800 430)">
        ${txt(800, 170, newspaper || '말랑 마을 신문', { size: 22, fill: C.ink2 })}
        <line x1="300" y1="190" x2="1300" y2="190" stroke="${C.ink}" stroke-width="3"/>
        ${txt(800, 260, title, { size: solved ? 40 : 34, fill: solved ? C.ink : C.red, family: 'serif' })}
        <line x1="360" y1="292" x2="1240" y2="292" stroke="${C.ink}" stroke-width="2"/>
        <rect x="330" y="330" width="330" height="260" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
        ${solved ? `<g transform="translate(495 460) scale(1.1)">${caseMini(color)}</g>` : `<g transform="translate(495 460)"><rect x="-100" y="-70" width="200" height="140" fill="${C.rain}" opacity="0.25"/><path d="M-80 -52 L80 52 M80 -52 L-80 52" stroke="${C.red}" stroke-width="8" opacity="0.7"/></g>`}
        ${wrapLines(body, 24).map((line, i) => txt(710, 368 + i * 30, line, { size: 21, anchor: 'start', fill: C.ink })).join('')}
        ${txt(710, 500, solved ? '해결한 사건: ' + (color || '') : '오보', { size: 19, anchor: 'start', fill: solved ? C.teal : C.red })}
        ${solved && notebook ? `<g transform="translate(710 548)"><rect x="0" y="-24" width="430" height="48" rx="8" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="2"/>${txt(215, 7, notebook, { size: 17 })}</g>` : ''}
      </g>
    </g>`;
  }

  function caseMini(color) {
    if (color === 'fishshop') return fishIcon(0, 0, 1.2, C.mustard) + cat(-90, 70, { scale: 0.8 });
    if (color === 'stationery') return umbrella(0, -10, 0.9, C.red) + minjun(-90, 80, { scale: 0.7 });
    if (color === 'schoolyard') return `<path d="M-90 40 Q0 -50 90 40" fill="none" stroke="${C.mustard}" stroke-width="8"/><circle cx="0" cy="20" r="34" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/>`;
    if (color === 'library') return openBook(0, 0, 1.2) + clockFace(90, -50, 0.6);
    if (color === 'newsroom') return `<g transform="rotate(-4)"><rect x="-70" y="-52" width="140" height="104" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/><path d="M-54 -26 L54 -26 M-54 -6 L54 -6 M-54 14 L30 14" stroke="${C.ink}" stroke-width="2" opacity="0.5"/></g>` + magpie(-95, 80, { scale: 0.7 });
    if (color === 'stationeryFront') return minjun(-70, 70, { scale: 0.8 }) + seoyeon(70, 70, { scale: 0.8 });
    if (color === 'postoffice') return envelope(0, 0, 1.2) + magpie(95, -40, { scale: 0.65, pose: 'perch' });
    return openBook(0, 0, 1.1) + magpie(90, 20, { scale: 0.7 });
  }

  function ending(L = {}) {
    const noteLines = wrapLines(L.note || '문장 수첩이 완성되었어요.', 64);
    return `<g>
      <rect x="0" y="0" width="1600" height="1000" fill="${C.mustard2}"/>
      ${townBase(true)}
      <g transform="translate(800 760)">
        <rect x="-430" y="-108" width="860" height="216" rx="10" fill="${C.paper4}" stroke="${C.ink}" stroke-width="4" transform="rotate(-0.5)"/>
        ${txt(0, -48, L.title || '말랑 마을이 다시 웃었어요', { size: 36, family: 'serif' })}
        ${txt(0, -8, L.body || '다섯 구역에 색이 돌아오고, 잃어버린 조사들이 제자리를 찾았어요.', { size: 19, fill: C.teal })}
        ${noteLines.slice(0, 3).map((line, i) => txt(0, 30 + i * 22, line, { size: 17, fill: C.ink2 })).join('')}
      </g>
      ${hana(360, 700, { scale: 1.15 })}
      ${magpie(1120, 640, { scale: 1.1, pose: 'perch' })}
      ${cat(1230, 740, { scale: 1 })}
      ${shopkeeper(230, 760, { scale: 0.9 })}
      ${seoyeon(1380, 760, { scale: 0.9 })}
      ${minjun(1470, 760, { scale: 0.85 })}
      ${oldTree(1500, 620, 1.1)}
    </g>`;
  }

  function lost(L = {}) {
    return `<g>
      <rect x="0" y="0" width="1600" height="1000" fill="${C.night}"/>
      ${rain(0, 0, 1600, 720, 70, 0.4)}
      <g transform="translate(800 360)">
        <rect x="-440" y="-220" width="880" height="440" rx="8" fill="${C.paper2}" stroke="${C.ink}" stroke-width="5" transform="rotate(-1)"/>
        ${txt(0, -140, L.newspaper || '말랑 마을 신문', { size: 22, fill: C.ink2 })}
        <line x1="-380" y1="-110" x2="380" y2="-110" stroke="${C.ink}" stroke-width="3"/>
        ${txt(0, -40, L.title || '신문이 오보를 냈어요', { size: 40, fill: C.red, family: 'serif' })}
        ${txt(0, 20, L.body || '편집장이 사건을 거두어 갔어요.', { size: 22, fill: C.ink })}
      </g>
      ${hana(300, 730, { scale: 1, pose: 'sad' })}
      ${magpie(1260, 300, { scale: 0.9, pose: 'perch' })}
    </g>`;
  }

  function replayInset(kind, sentence, caption, reduced = false) {
    const body = (() => {
      if (kind === 'correct') {
        return `<g class="replay-correct">
          ${cat(70, 120, { scale: 1.15 })}
          ${fishIcon(-80, 100, 1.2, C.mustard)}
          ${[0, 1, 2, 3].map((i) => `<circle cx="${-150 + i * 34}" cy="${40 - i * 12}" r="5" fill="${C.mustard}" class="sparkle s${i}"/>`).join('')}
          <path d="M-20 80 Q40 40 100 84" fill="none" stroke="${C.teal}" stroke-width="4" opacity="0.4"/>
        </g>`;
      }
      if (kind === 'swapped') {
        return `<g class="replay-chase">
          ${cat(110, 120, { scale: 1.1, pose: 'run' })}
          <g transform="translate(-120 100) scale(1.4)">
            <path d="M-40 0 Q-10 -28 28 0 Q-10 28 -40 0 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="3"/>
            <path d="M-40 0 L-58 -18 L-58 18 Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="3"/>
            <circle cx="8" cy="-4" r="3" fill="${C.ink}"/>
            <path d="M18 -10 L34 -18 M18 10 L34 18" stroke="${C.ink}" stroke-width="3"/>
            <path d="M-46 -22 L-60 -34 M-46 22 L-60 34" stroke="${C.ink}" stroke-width="2.4"/>
          </g>
          <path d="M-220 60 Q-160 20 -100 56" fill="none" stroke="${C.teal}" stroke-width="3" stroke-dasharray="6 8"/>
        </g>`;
      }
      if (kind === 'wrong-recipient') {
        return `<g class="replay-fly">
          ${minjun(-160, 120, { scale: 0.9 })}
          ${seoyeon(160, 120, { scale: 0.9 })}
          <g transform="translate(40 -10) rotate(-26)">${umbrella(0, 0, 1.05, C.red)}</g>
          ${rain(-20, -110, 300, 120, 18, 0.7)}
          <path d="M-120 -30 Q0 -70 120 -20" fill="none" stroke="${C.mustard}" stroke-width="4" stroke-dasharray="5 8"/>
        </g>`;
      }
      if (kind === 'wrong-cause') {
        return `<g class="replay-wrong-cause">
          ${cloud(100, -40, 1.15)}
          <path d="M100 20 L40 80" stroke="${C.teal}" stroke-width="5" stroke-dasharray="6 8"/>
          <g transform="translate(-90 120)"><path d="M-100 28 Q-80 -10 0 -10 Q80 -10 100 28 Z" fill="${C.mustard2}" stroke="${C.ink}" stroke-width="3"/><path d="M-80 18 Q0 -4 80 18" fill="none" stroke="${C.red}" stroke-width="2.5"/></g>
          <path d="M-90 -40 Q-20 -90 100 -40" fill="none" stroke="${C.red}" stroke-width="4" opacity="0.5"/>
          <text x="0" y="-100" text-anchor="middle" font-size="30" fill="${C.red}" font-weight="700">?</text>
        </g>`;
      }
      if (kind === 'wrong-tense') {
        return `<g class="replay-wait">
          ${clockFace(120, 10, 1.2, [10, 2])}
          ${minjun(-100, 140, { scale: 0.95 })}
          <path d="M-170 100 Q-160 40 -100 60" fill="none" stroke="${C.teal}" stroke-width="3" stroke-dasharray="6 8"/>
          ${[0, 1, 2].map((i) => `<text x="${-60 + i * 28}" y="${10 + (i % 2) * 12}" font-size="22" fill="${C.ink2}">z</text>`).join('')}
        </g>`;
      }
      if (kind === 'cat-accused') {
        return `<g class="replay-ink">
          ${cat(60, 120, { scale: 1.15, pose: 'sad' })}
          ${inkBottle(-150, 130, 0.8)}
          ${paw(130, 160, 0.8, C.ink, 0.5)}
          ${magpie(-20, -50, { scale: 0.75, pose: 'perch' })}
          <path d="M-30 -20 L30 -20" stroke="${C.red}" stroke-width="4" stroke-dasharray="5 8"/>
        </g>`;
      }
      if (kind === 'call-loop') {
        return `<g class="replay-call-loop">
          ${minjun(-150, 120, { scale: 0.95 })}
          ${seoyeon(150, 120, { scale: 0.95 })}
          <g transform="translate(-110 -70)">
            <rect x="-52" y="-30" width="104" height="60" rx="18" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
            <text x="0" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="${C.red}">!</text>
            <path d="M-16 28 L-26 44 L4 30" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
          </g>
          <g transform="translate(110 -70)">
            <rect x="-52" y="-30" width="104" height="60" rx="18" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
            <text x="0" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="${C.red}">!</text>
            <path d="M16 28 L26 44 L-4 30" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
          </g>
          <path d="M-70 -120 Q0 -160 70 -120" fill="none" stroke="${C.teal}" stroke-width="4" stroke-dasharray="6 8"/>
          <path d="M70 -100 Q0 -60 -70 -100" fill="none" stroke="${C.mustard}" stroke-width="4" stroke-dasharray="6 8"/>
        </g>`;
      }
      if (kind === 'invalid') {
        return `<g>
          <rect x="-260" y="-80" width="520" height="160" rx="8" fill="${C.paper4}" stroke="${C.ink}" stroke-width="4" transform="rotate(-2)"/>
          <text x="0" y="0" text-anchor="middle" font-size="30" fill="${C.ink}" font-weight="700">□ □ □</text>
          <text x="0" y="42" text-anchor="middle" font-size="20" fill="${C.ink2}">${esc(caption)}</text>
        </g>`;
      }
      return `<g>
        <text x="0" y="-20" text-anchor="middle" font-size="70" fill="${C.red}" font-weight="700">?</text>
        <text x="0" y="50" text-anchor="middle" font-size="22" fill="${C.ink}">${esc(caption)}</text>
      </g>`;
    })();
    const comic = reduced ? `<g>
      <rect x="-500" y="-210" width="320" height="420" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="-160" y="-210" width="320" height="420" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="180" y="-210" width="320" height="420" fill="${C.paper4}" stroke="${C.ink}" stroke-width="3"/>
      <g transform="translate(-340 20) scale(0.7)">${body}</g>
      <g transform="translate(0 20) scale(0.7)">${body}</g>
      <g transform="translate(340 20) scale(0.7)">${body}</g>
      <text x="-340" y="250" text-anchor="middle" font-size="18" fill="${C.ink2}">1</text>
      <text x="0" y="250" text-anchor="middle" font-size="18" fill="${C.ink2}">2</text>
      <text x="340" y="250" text-anchor="middle" font-size="18" fill="${C.ink2}">3</text>
    </g>` : '';
    return `<g class="replay-inset" transform="translate(800 360)">
      <rect x="-540" y="-280" width="1080" height="560" rx="10" fill="${C.paper2}" stroke="${C.ink}" stroke-width="5" opacity="0.98"/>
      <rect x="-510" y="-250" width="1020" height="500" rx="4" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/>
      <path d="M-540 -260 Q-420 -220 -300 -260 Q-180 -300 -60 -260 Q60 -220 180 -260 Q300 -300 420 -260 Q500 -230 540 -260 L540 -210 Q420 -170 300 -210 Q180 -250 60 -210 Q-60 -170 -180 -210 Q-300 -250 -420 -210 Q-500 -180 -540 -210 Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="4"/>
      <text x="0" y="-178" text-anchor="middle" font-size="22" fill="${C.paper4}" font-weight="700">${esc(sentence)}</text>
      ${comic || body}
      <g transform="translate(0 240)">
        <rect x="-470" y="-30" width="940" height="60" rx="8" fill="${C.paper4}" stroke="${C.ink}" stroke-width="2"/>
        <text x="0" y="8" text-anchor="middle" font-size="20" fill="${C.ink}" font-weight="700">${esc(caption)}</text>
      </g>
    </g>`;
  }

  const SPOTS = {
    fishshop: {
      paw: { x: 625, y: 605, r: 58 },
      bones: { x: 936, y: 582, r: 56 },
      ledger: { x: 1180, y: 468, r: 58 },
      shopkeeper: { x: 300, y: 560, r: 76 }
    },
    stationery: {
      nameTag: { x: 1150, y: 500, r: 58 },
      wetMark: { x: 960, y: 625, r: 58 },
      memo: { x: 1320, y: 420, r: 58 },
      owner: { x: 300, y: 560, r: 76 }
    },
    schoolyard: {
      mat: { x: 520, y: 615, r: 76 },
      photo: { x: 900, y: 580, r: 58 },
      diary: { x: 1130, y: 590, r: 58 },
      teacher: { x: 300, y: 560, r: 76 }
    },
    library: {
      loan: { x: 1080, y: 590, r: 58 },
      clock: { x: 1280, y: 250, r: 58 },
      photo: { x: 880, y: 600, r: 58 },
      librarian: { x: 290, y: 560, r: 76 }
    },
    libraryNight: {
      paw: { x: 760, y: 628, r: 54 },
      footprint: { x: 1000, y: 590, r: 58 },
      feather: { x: 1230, y: 600, r: 56 },
      librarian: { x: 320, y: 560, r: 76 }
    },
    newsroom: {
      cleanPaws: { x: 720, y: 630, r: 56 },
      feather: { x: 1120, y: 610, r: 56 },
      memo: { x: 1280, y: 420, r: 56 },
      editor: { x: 300, y: 560, r: 76 }
    },
    stationeryFront: {
      footsteps: { x: 610, y: 620, r: 60 },
      note: { x: 980, y: 600, r: 56 },
      witness: { x: 320, y: 560, r: 76 }
    },
    postoffice: {
      envelope: { x: 700, y: 600, r: 58 },
      ink: { x: 1000, y: 620, r: 56 },
      notebook: { x: 1230, y: 590, r: 56 },
      postman: { x: 310, y: 560, r: 76 }
    }
  };

  const MAP_SPOTS = [
    { x: 360, y: 270, r: 92 },
    { x: 1220, y: 250, r: 92 },
    { x: 800, y: 450, r: 92 },
    { x: 430, y: 700, r: 92 },
    { x: 1170, y: 700, r: 92 }
  ];
  const MAP_SPOTS_2 = [
    { x: 330, y: 330, r: 92 },
    { x: 800, y: 430, r: 92 },
    { x: 1270, y: 330, r: 92 }
  ];

  window.SD_ART = {
    colors: C,
    arch,
    scene(caseId) {
      if (caseId === 'fishshop') return fishshop();
      if (caseId === 'stationery') return stationery();
      if (caseId === 'schoolyard') return schoolyard();
      if (caseId === 'library') return library();
      if (caseId === 'libraryNight') return libraryNight();
      if (caseId === 'newsroom') return newsroom();
      if (caseId === 'stationeryFront') return stationeryFront();
      if (caseId === 'postoffice') return postoffice();
      return fishshop();
    },
    spots(caseId) { return SPOTS[caseId] || {}; },
    mapSpots(chapter = 1) { return chapter === 2 ? MAP_SPOTS_2 : MAP_SPOTS; },
    title,
    sign,
    map,
    introPanelArt,
    replayInset,
    newspaper,
    ending,
    lost,
    hana,
    cat,
    editor,
    postman,
    witness,
    magpie,
    townBase,
    rain
  };
})();
