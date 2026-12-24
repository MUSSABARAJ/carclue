/* Food drawings for the restaurant sample. Everything is seen from above, lit from the top left. */
const g = (x, y, r, s, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const c = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const shade = (body, dx = 7, dy = 10) => `<g transform="translate(${dx} ${dy})" fill="#000" opacity=".2">${body}</g>`;

function kofta() { // one skewer, 300 long
  const bumps = [...Array(8)].map((_, i) => `<path d="M${-92 + i * 26} -17q9 17 0 34" stroke="#4a1a0c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>`).join('');
  return shade('<rect x="-112" y="-20" width="224" height="40" rx="20"/>') +
    `<rect x="-165" y="-3" width="330" height="6" rx="3" fill="#b9bec4"/><rect x="-165" y="-3" width="330" height="2" fill="#f1f3f5"/>
    <rect x="-112" y="-20" width="224" height="40" rx="20" fill="#7d3418"/><path d="M-112 0a20 20 0 0 0 20 20H92a20 20 0 0 0 20-20q-10 9-26 9H-86q-16 0-26-9z" fill="#5a210e"/>${bumps}
    <rect x="-96" y="-15" width="186" height="6" rx="3" fill="#c87443" opacity=".8"/>`;
}
function cubes(a = '#eba63a', b = '#c5771c') {
  return `<rect x="-165" y="-3" width="330" height="6" rx="3" fill="#b9bec4"/>` + [...Array(6)].map((_, i) => {
    const x = -105 + i * 42;
    if (i === 2 || i === 4) return shade(`<rect x="${x - 9}" y="-21" width="18" height="42" rx="8"/>`) + `<rect x="${x - 9}" y="-21" width="18" height="42" rx="8" fill="${i === 2 ? '#3f8f3a' : '#d63a24'}"/><rect x="${x - 6}" y="-17" width="4" height="30" rx="2" fill="#fff" opacity=".35"/>`;
    return shade(`<rect x="${x - 21}" y="-22" width="42" height="44" rx="11"/>`) + `<rect x="${x - 21}" y="-22" width="42" height="44" rx="11" fill="${a}"/><path d="M${x - 21} 8q21 9 42 0v3a11 11 0 0 1-11 11h-20a11 11 0 0 1-11-11z" fill="${b}"/><path d="M${x - 12} -14l8 22M${x + 2} -14l8 22" stroke="#6b3208" stroke-width="5" stroke-linecap="round" opacity=".7"/><rect x="${x - 15}" y="-18" width="26" height="4" rx="2" fill="#ffe3a0" opacity=".8"/>`;
  }).join('');
}
const tomato = () => shade(c(0, 0, 34, '#000'), 5, 7) + c(0, 0, 34, '#c9281a') + c(0, 0, 28, '#e8523a') +
  [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})"><ellipse cx="0" cy="-15" rx="8" ry="10" fill="#f58a5f"/><ellipse cx="-2" cy="-15" rx="2" ry="3" fill="#ffe2a6"/><ellipse cx="3" cy="-12" rx="2" ry="3" fill="#ffe2a6"/></g>`).join('') +
  '<path d="M-20-14l30 34M-6-24l26 30" stroke="#4a1208" stroke-width="5" stroke-linecap="round" opacity=".5"/>';
const lemon = () => shade(c(0, 0, 30, '#000'), 5, 7) + c(0, 0, 30, '#f2b80c') + c(0, 0, 26, '#fff6cf') +
  [...Array(8)].map((_, i) => `<path transform="rotate(${i * 45})" d="M0-3L-7-21Q0-26 7-21z" fill="#ffdc3e"/>`).join('');
const leaf = (f = '#3f8f3a') => `<path d="M0 0C-16-10-18-30 0-46 18-30 16-10 0 0z" fill="${f}"/><path d="M0 0C16-10 18-30 0-46z" fill="#000" opacity=".14"/><path d="M0 0V-38" stroke="#fff" stroke-width="1.6" opacity=".45"/>`;
const sprig = () => [-70, -25, 20, 65].map((r, i) => g(0, 0, r, i % 2 ? .9 : .7, leaf(i % 2 ? '#2f7a34' : '#58a644'))).join('');
const onion = () => [30, 23, 16].map(r => `<circle r="${r}" fill="none" stroke="${r === 30 ? '#8e2f63' : '#f3dbe8'}" stroke-width="4.5"/>`).join('');
const bread = () => shade('<path d="M-150 10C-160-70-70-120 20-112 110-104 165-50 150 20 138 90 50 118-30 110-100 104-144 70-150 10z"/>', 9, 13) +
  '<path d="M-150 10C-160-70-70-120 20-112 110-104 165-50 150 20 138 90 50 118-30 110-100 104-144 70-150 10z" fill="#d99a4e"/><path d="M-140 4C-148-66-64-110 20-103 102-96 154-48 140 14 128 78 46 104-30 98-96 92-134 62-140 4z" fill="#f3cd8c"/>' +
  [[-80, -40, 22], [-20, -70, 15], [50, -50, 25], [100, 0, 16], [40, 30, 20], [-50, 40, 24], [-100, 14, 11], [0, -14, 13]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .72}" fill="#c17a30" opacity=".75"/><ellipse cx="${x - 3}" cy="${y - 4}" rx="${r * .7}" ry="${r * .42}" fill="#f9dca6"/>`).join('');
const plate = (r = 180, f = '#fff') => shade(c(0, 0, r, '#000'), 12, 18) + c(0, 0, r, '#e3ddd6') + c(-2, -3, r - 3, f) + c(0, 0, r * .78, '#ece6de') + c(3, 4, r * .76, '#f8f5f0');
const bowl = (r, rim, fill) => shade(c(0, 0, r, '#000'), 10, 15) + c(0, 0, r, rim) + c(-2, -2, r - 5, '#fff', 'opacity=".22"') + c(0, 0, r * .84, '#0003') + c(2, 3, r * .82, fill);
const hummus = () => bowl(130, '#1f6f8b', '#ecd09a') +
  '<path d="M-70 20C-70-50 10-80 56-36 92 4 60 66 4 62-40 58-50 6-12-12 14-22 34 0 20 18" fill="none" stroke="#cfa866" stroke-width="20" stroke-linecap="round"/><path d="M-70 14C-70-56 10-86 56-42 92-2 60 60 4 56-40 52-50 0-12-18 14-28 34-6 20 12" fill="none" stroke="#f8e6bf" stroke-width="7" stroke-linecap="round"/><path d="M-46 20C-46-30 10-54 40-22 62 6 40 40 6 40" fill="none" stroke="#b9a514" stroke-width="9" stroke-linecap="round" opacity=".8"/>' +
  [[0, 4], [16, -4], [6, -18], [-14, -4]].map(([x, y]) => c(x + 2, y + 3, 10, '#0003') + c(x, y, 10, '#e0b266') + c(x - 3, y - 3, 3, '#fff3d2')).join('') +
  [[-60, -46], [66, 40], [-40, 74], [74, -20], [20, -78]].map(([x, y]) => c(x, y, 5, '#b02b1c')).join('');

function platter() {
  return `<circle cx="330" cy="318" r="300" fill="#8a120b"/>` +
    g(470, 180, 20, .98, bread()) + g(330, 330, 0, 1.42, plate(180)) +
    g(300, 215, -14, 1.02, kofta()) + g(310, 272, -14, 1.02, cubes()) + g(325, 332, -14, 1.02, kofta()) +
    g(338, 390, -14, 1.02, cubes('#a9502a', '#7c3416')) + g(352, 446, -14, .9, kofta()) +
    g(152, 330, 10, 1, tomato()) + g(178, 408, 60, .92, tomato()) + g(508, 366, 0, 1, lemon()) + g(486, 428, 30, .9, lemon()) +
    g(438, 510, 0, .9, onion()) + g(474, 494, 0, .7, onion()) + g(212, 474, -40, 1.1, sprig()) + g(478, 238, 60, 1.1, sprig()) +
    g(108, 132, 0, .86, hummus());
}

const BACK = { mixed: '#1f5a34', kebab: '#ffd447', tawook: '#a3180f', hummus: '#f3a58c', salad: '#ffd447', rice: '#1f6f8b', kunafa: '#1f5a34', lemonade: '#f3a58c', tea: '#a3180f' };
const DISH = {
  mixed: () => g(0, 0, 0, .88, plate()) + g(-6, -56, -18, .72, kofta()) + g(0, -8, -18, .72, cubes()) + g(8, 40, -18, .72, cubes('#a9502a', '#7c3416')) + g(-94, 52, 0, .8, tomato()) + g(70, 88, 0, .8, lemon()) + g(98, -50, 60, .8, sprig()),
  kebab: () => g(0, 0, 0, .82, bread()) + [-54, -18, 18, 54].map(y => g(0, y, -8, .68, kofta())).join('') + g(-84, 78, 0, .8, tomato()) + g(92, 80, 0, .8, onion()),
  tawook: () => g(0, 0, 0, .88, plate()) + [-48, 0, 48].map(y => g(0, y, 10, .74, cubes())).join('') + g(92, 74, 0, .8, lemon()) + g(-90, 72, -30, .9, sprig()),
  hummus: () => hummus() + g(150, 84, 30, .42, bread()),
  salad: () => bowl(135, '#f7f3ec', '#cfe3a8') +
    [[-60, -40, 10], [40, -66, 80], [70, 20, 150], [-20, 70, 210], [-76, 30, 300], [10, 0, 40], [30, 60, 170], [-20, -70, -20]].map(([x, y, r], i) => g(x, y, r, 1.25, leaf(i % 2 ? '#3f8f3a' : '#79b84a'))).join('') +
    [[-40, -10], [50, -20], [0, 50], [-10, -50]].map(([x, y]) => g(x, y, x, .62, tomato())).join('') +
    [[-70, 60], [70, 56], [20, -20], [-80, -30]].map(([x, y]) => c(x + 3, y + 4, 19, '#0002') + c(x, y, 19, '#3f8f3a') + c(x, y, 16, '#dcefb4') + c(x, y, 7, '#bfdd8a')).join('') +
    [[-30, 28, 20], [44, 34, 70], [-50, -62, 130], [74, -52, 10], [20, 86, 40]].map(([x, y, r]) => g(x, y, r, 1, '<path d="M-16-12L18-8 6 18z" fill="#d99a4e"/><path d="M-16-12L18-8 14-2-13-6z" fill="#f7d79a"/>')).join(''),
  rice: () => g(0, 0, 0, .94, plate()) + c(0, 0, 122, '#f0dfb0') +
    [...Array(90)].map((_, i) => { const a = i * 2.4, r = 12 * Math.sqrt(i); return `<rect x="-6" y="-2" width="13" height="4.5" rx="2.2" fill="${i % 3 ? '#fffaf0' : '#f6c945'}" transform="translate(${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}) rotate(${(i * 47) % 180})"/>`; }).join('') +
    [[-38, -24, -20], [40, -10, 30], [-4, 44, 8]].map(([x, y, r]) => g(x, y, r, 1.05, shade('<path d="M-46 4C-46-30-4-38 24-26 50-16 50 20 20 28-10 36-46 34-46 4z"/>') + '<path d="M-46 4C-46-30-4-38 24-26 50-16 50 20 20 28-10 36-46 34-46 4z" fill="#8a4420"/><path d="M-46 4C-40 22-6 20 14 14 32 10 44 0 41-8 50 8 40 22 20 28-10 36-46 34-46 4z" fill="#5f2a11"/><path d="M-34-6C-20-24 6-26 22-18" stroke="#d58d57" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="36" y="-10" width="38" height="13" rx="6" fill="#fbf3e4"/>')).join('') +
    [[-70, 50], [70, 54], [-10, -80], [84, -40], [-88, -8], [20, 92], [6, -6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="#d89a4a" transform="rotate(${x} ${x} ${y})"/>`).join('') + g(-2, -40, 20, .7, sprig()),
  kunafa: () => g(0, 0, 0, .88, plate()) + shade('<path d="M-84 70L0-96 90 62Q4 104-84 70z"/>') + '<path d="M-84 70L0-96 90 62Q4 104-84 70z" fill="#b8450c"/><path d="M-84 58L0-108 90 50Q4 92-84 58z" fill="#f08a1d"/><path d="M-60 40L0-84 20-46-30 52z" fill="#ffb44f" opacity=".75"/>' +
    [...Array(46)].map((_, i) => { const y = -62 + (i * 37 % 116), w = (y + 100) * .42, x = ((i * 53 % 100) / 50 - 1) * w; return `<rect x="${x.toFixed(1)}" y="${y}" width="9" height="6" rx="2" fill="${i % 3 ? '#6faf35' : '#a9d45f'}" transform="rotate(${i * 31} ${x.toFixed(1)} ${y})"/>`; }).join(''),
  lemonade: () => shade('<ellipse cx="10" cy="122" rx="72" ry="16"/>') + '<path d="M-66-104H66L52 112Q0 128-52 112z" fill="#fff" opacity=".45"/><path d="M-60-66H60L49 106Q0 120-49 106z" fill="#f4e04a"/><path d="M18-66H60L49 106Q34 112 18 114z" fill="#d9bd1c" opacity=".55"/><ellipse cy="-66" rx="60" ry="12" fill="#fbf0a0"/>' +
    [[-26, -46, 12], [16, -40, -18], [-6, -8, 30]].map(([x, y, r]) => `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="6" fill="#fff" opacity=".6" transform="rotate(${r} ${x} ${y})"/>`).join('') + g(20, 46, 20, .95, lemon()) + '<path d="M-50-90L-41 96" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><rect x="22" y="-158" width="11" height="116" rx="5" fill="#a3180f" transform="rotate(14 28 -100)"/>' + g(-30, -86, -24, 1.1, sprig()) + g(64, -92, 0, .95, lemon()),
  tea: () => shade('<ellipse cx="8" cy="108" rx="120" ry="24"/>') + '<ellipse cy="100" rx="120" ry="26" fill="#d8d0c6"/><ellipse cy="95" rx="118" ry="24" fill="#fff"/><ellipse cy="96" rx="66" ry="12" fill="#e3dcd2"/><path d="M-52-96H52C54-44 30-34 34 16 38 60 34 96 0 98-34 96-38 60-34 16-30-34-54-44-52-96z" fill="#fff" opacity=".5"/><path d="M-47-70H47C44-36 24-26 28 18 32 60 28 90 0 91-28 90-32 60-28 18-24-26-44-36-47-70z" fill="#a83a0c"/><path d="M10-70H47C44-36 24-26 28 18 32 60 28 90 0 91 16 70 10 40 8 10 6-24 18-40 10-70z" fill="#6f2207" opacity=".6"/><ellipse cy="-70" rx="47" ry="9" fill="#d8702a"/><path d="M-42-86C-42-44-22-34-25 16-27 40-26 62-20 78" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>' + g(4, -68, 10, 1, sprig()),
};
const dish = k => `<svg viewBox="-170 -170 340 340" aria-hidden="true"><rect x="-170" y="-170" width="340" height="340" fill="${BACK[k]}"/>${DISH[k]()}</svg>`;
