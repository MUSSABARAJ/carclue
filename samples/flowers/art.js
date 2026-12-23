/* Flower drawings for the shop sample. Light comes from the top left. */
const at = (x, y, r, s, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const petals = (n, d) => [...Array(n)].map((_, i) => `<path transform="rotate(${i * 360 / n})" d="${d}"/>`).join('');
const FLOWER = {
  rose: f => `<circle r="30" fill="${f}"/><g fill="#000" opacity=".1">${petals(5, 'M4-4C30-14 34 14 12 26 22 12 18 2 4-4z')}</g><g fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"><path d="M-22-8A23 23 0 0 1 12-20M22-10A24 24 0 0 1 10 22M-2 24A24 24 0 0 1-23 6M-13-2A13 13 0 0 1 8-11M13-2A13 13 0 0 1-2 13M-10 8A12 12 0 0 1-12 4M-4 1A5 5 0 1 1 3 4"/></g><path d="M-24-12A27 27 0 0 1-6-26" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  daisy: f => `<g fill="${f}">${petals(12, 'M0-6C-9-16-7-32 0-32 7-32 9-16 0-6z')}</g><g fill="#14213f" opacity=".1">${petals(12, 'M0-6C5-16 6-30 1-32 7-32 9-16 0-6z')}</g><circle r="10" fill="#f5a800"/><circle cx="-3" cy="-3" r="4" fill="#ffd95a"/>`,
  sun: f => `<g fill="#e08a00">${petals(14, 'M0-10C-11-22-7-40 0-45 7-40 11-22 0-10z')}</g><g fill="${f}" transform="rotate(13)">${petals(14, 'M0-10C-10-20-6-36 0-41 6-36 10-20 0-10z')}</g><circle r="17" fill="#5a2c0c"/><circle r="11" fill="#7d4316"/><g fill="#3a1a05">${[...Array(14)].map((_, i) => `<circle cx="${(3.4 * Math.sqrt(i) * Math.cos(i * 2.4)).toFixed(1)}" cy="${(3.4 * Math.sqrt(i) * Math.sin(i * 2.4)).toFixed(1)}" r="1.5"/>`).join('')}</g>`,
  tulip: f => `<path d="M-22-14C-24 14-14 28 0 28S24 14 22-14L10-2 0-26-10-2z" fill="${f}"/><path d="M0-26L10-2 22-14C24 14 14 28 0 28 12 12 10-8 0-26z" fill="#000" opacity=".14"/><path d="M-16-2Q-16 12-8 20" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`,
};
const flower = s => { const [k, f] = s.split(':'); return FLOWER[k](f); };
const leafy = (f = '#3f8f4a') => `<path d="M0 0C-18-18-16-48 0-66 16-48 18-18 0 0z" fill="${f}"/><path d="M0 0C16-18 18-48 0-66z" fill="#000" opacity=".15"/><path d="M0 0V-56" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`;
const HEADS = [[0, -92, 1.02], [-46, -78, .95], [46, -78, .95], [-72, -40, .95], [72, -40, .95], [-24, -52, 1.08], [26, -50, 1.08], [-48, -10, 1], [48, -10, 1], [0, -14, 1.12]];

function bouquet({ fl, wrap, bg }) {
  const paper = '<path d="M-98-34Q-60 6 0 10 60 6 98-34L34 112H-34z"/>';
  return `<svg viewBox="-150 -168 300 330" aria-hidden="true"><rect x="-150" y="-168" width="300" height="330" fill="${bg}"/>
  <g fill="#000" opacity=".14" transform="translate(16 12)">${paper}<circle cy="-46" r="88"/></g>
  <path d="M-112-66L-34 108H34L112-66 60-20-60-20z" fill="${wrap}"/><path d="M-112-66L-34 108H34L112-66 60-20-60-20z" fill="#000" opacity=".16"/>
  ${[-82, -56, -30, 0, 30, 56, 82].map((r, i) => at(r * .8, -50 - 26 * Math.cos(r / 57), r, i % 2 ? .95 : 1.1, leafy(i % 2 ? '#2f7440' : '#5aa65a'))).join('')}
  ${HEADS.map(([x, y, s], i) => at(x, y, i * 37 % 50 - 25, s, flower(fl[i % fl.length]))).join('')}
  <g fill="${wrap}">${paper}</g><path d="M98-34Q60 6 0 10L6 112H34z" fill="#000" opacity=".1"/><path d="M-98-34Q-60 6 0 10L-14 60z" fill="#fff" opacity=".25"/>
  <path d="M-30 112L-44 150H44L30 112z" fill="${wrap}"/><path d="M4 112L10 150H44L30 112z" fill="#000" opacity=".14"/>
  <rect x="-37" y="98" width="74" height="16" rx="5" fill="#e3344e"/><path d="M0 104C-34 78-52 92-44 108-36 122-12 116 0 106 12 116 36 122 44 108 52 92 34 78 0 104z" fill="#e3344e"/><path d="M0 104C34 78 52 92 44 108 36 122 12 116 0 106z" fill="#000" opacity=".14"/><circle cy="106" r="8" fill="#b81f38"/></svg>`;
}

function shopWindow() {
  const slats = [...Array(11)].map((_, i) => `<rect x="14" y="${22 + i * 31}" width="94" height="20" rx="3" fill="#2f62e6"/><rect x="14" y="${36 + i * 31}" width="94" height="6" fill="#12338c"/>`).join('');
  const shutter = `<rect width="122" height="380" rx="6" fill="#1b49c4"/><rect width="122" height="5" fill="#5f8bff"/>${slats}`;
  const pot = (x, w, h, f, d) => `<path d="M${x - w / 2} ${470 - h}h${w}l-${w * .12} ${h}h-${w * .76}z" fill="${f}"/><path d="M${x + w * .2} ${470 - h}h${w * .3}l-${w * .12} ${h}h-${w * .24}z" fill="${d}"/><rect x="${x - w / 2 - 6}" y="${462 - h}" width="${w + 12}" height="17" rx="4" fill="${f}"/><rect x="${x + w * .2}" y="${462 - h}" width="${w * .3 + 6}" height="17" rx="4" fill="${d}"/>`;
  const bunch = (x, y, list) => list.map(([dx, dy]) => `<path d="M${x} ${y + 60}Q${x + dx * .3} ${y + dy * .4} ${x + dx} ${y + dy}" stroke="#2f7440" stroke-width="5" fill="none"/>`).join('') +
    [-50, -20, 20, 50].map((r, i) => at(x + r * .4, y + 26, r, 1.05, leafy(i % 2 ? '#2f7440' : '#5aa65a'))).join('') +
    list.map(([dx, dy, s, k]) => at(x + dx, y + dy, dx * .4, s, flower(k))).join('');
  return `<rect x="150" y="60" width="340" height="410" fill="#00000014" transform="translate(14 12)"/>
  <rect x="150" y="56" width="340" height="414" fill="#fff"/>
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4f0"/><stop offset="1" stop-color="#dff2fb"/></linearGradient></defs>
  <rect x="168" y="74" width="304" height="396" fill="url(#sky)"/>
  <circle cx="410" cy="136" r="30" fill="#fff3b0"/>
  <path d="M168 330q60-60 130-30t174-40v210H168z" fill="#bfd9a0"/><path d="M168 300h44v-36h40v60h50v-44h46v60h124v130H168z" fill="#f2ddb8"/><path d="M252 324h50v-44h46v60h124v20H252z" fill="#e2c594"/>
  ${[[186, 316], [226, 288], [226, 330], [318, 304], [372, 362], [420, 362]].map(([x, y]) => `<path d="M${x} ${y + 22}v-14a7 7 0 0 1 14 0v14z" fill="#7a94b8"/>`).join('')}
  <path d="M320 74v396M168 236h304" stroke="#fff" stroke-width="13"/><path d="M325 74v396M168 241h304" stroke="#d9e3ee" stroke-width="3"/>
  <g transform="translate(22 78)"><rect width="122" height="380" fill="#0001" transform="translate(9 10)"/>${shutter}</g>
  <g transform="translate(496 78)"><rect width="122" height="380" fill="#0001" transform="translate(9 10)"/>${shutter}</g>
  <path d="M96 22H544L584 92H56z" fill="#e3344e"/>${[0, 1, 2, 3].map(i => `<path d="M${152 + i * 112} 22h56l${(i - 1) * 9 + 6} 70h-66l${-((i - 2) * -9) + 4 - 4}-70z" fill="#fff"/>`).join('')}
  <rect x="112" y="466" width="416" height="28" fill="#fff"/><rect x="112" y="486" width="416" height="8" fill="#d8cdb2"/><path d="M124 494h392v16H124z" fill="#0000001a"/>
  ${bunch(212, 330, [[-44, 4, .95, 'sun:#ffb90f'], [38, -4, .9, 'sun:#ffb90f'], [-4, -50, 1.05, 'sun:#ffb90f'], [-2, 18, .8, 'daisy:#fff']])}${pot(212, 88, 82, '#e0683a', '#b84a22')}
  ${bunch(326, 356, [[-46, -14, .95, 'rose:#d81f3a'], [46, -14, .95, 'rose:#f58aa8'], [0, -46, 1.05, 'rose:#d81f3a'], [-22, 22, .95, 'rose:#f58aa8'], [26, 24, .95, 'rose:#d81f3a']])}${pot(326, 98, 62, '#8fb0c9', '#6b8ea9')}
  ${bunch(434, 322, [[-38, 0, 1, 'tulip:#f0608a'], [36, -6, 1, 'tulip:#ff7a59'], [0, -44, 1.05, 'tulip:#f0608a'], [0, 22, 1, 'tulip:#ff7a59']])}${pot(434, 84, 92, '#fff3c4', '#e6d28c')}`;
}
