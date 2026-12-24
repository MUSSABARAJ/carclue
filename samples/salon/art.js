/* Drawings for the salon sample. Light comes from the top left. */
function vanity() {
  const bulbs = [[128, 330], [122, 262], [136, 194], [172, 134], [228, 92], [296, 76], [364, 92], [420, 134], [456, 194], [470, 262], [464, 330]];
  return `
  <defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1ec"/><stop offset="1" stop-color="#f3cfd3"/></linearGradient>
  <linearGradient id="hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d2338"/><stop offset="1" stop-color="#3a1022"/></linearGradient>
  <clipPath id="mir"><path d="M150 500V262a146 146 0 0 1 292 0v238z"/></clipPath></defs>
  <circle cx="320" cy="300" r="292" fill="#ef9c92"/>
  <path d="M112 500V262a184 184 0 0 1 368 0v238z" fill="#00000018" transform="translate(16 14)"/>
  <path d="M112 500V262a184 184 0 0 1 368 0v238z" fill="#b3123f"/>
  <path d="M112 500V262a184 184 0 0 1 368 0" fill="none" stroke="#d6456b" stroke-width="5"/>
  <path d="M150 500V262a146 146 0 0 1 292 0v238z" fill="url(#gl)"/>
  ${bulbs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#ffd9a8" opacity=".35"/><circle cx="${x}" cy="${y}" r="10" fill="#fff6e4"/><circle cx="${x - 3}" cy="${y - 3}" r="3.5" fill="#fff"/>`).join('')}
  <g clip-path="url(#mir)">
    <path d="M150 380L330 116h52L150 456zM150 500L416 116h18L190 500z" fill="#fff" opacity=".4"/>
    <path d="M176 520c6-70 50-92 96-100l60 0c46 8 84 34 92 100z" fill="#1f6d6a"/>
    <path d="M332 420c46 8 84 34 92 100h-70c4-40-6-74-22-100z" fill="#15504f"/>
    <path d="M272 372h56v46q-26 34-56 4z" fill="#d98f73"/>
    <path d="M250 424q50 40 98 0l6 6q-52 52-110 2z" fill="#f6e3d6"/>
    <ellipse cx="318" cy="156" rx="50" ry="44" fill="url(#hr)"/>
    <path d="M286 146q30-26 62-4M284 166q34-20 72 2" stroke="#a24a60" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M222 300C206 214 252 176 304 178c62 2 98 48 84 122-6 32-14 52-30 62-10-66-14-96-34-116-34 28-66 32-82 34-4 30-4 50 4 80-14-10-20-34-24-60z" fill="url(#hr)"/>
    <path d="M242 278c18-2 50-8 82-34 18 20 30 50 28 84-4 40-32 66-56 66-28 0-50-30-54-62-2-18-2-36 0-54z" fill="#eead8f"/>
    <path d="M324 244c18 20 30 50 28 84-4 40-32 66-56 66 24-20 36-50 36-84 0-26-4-46-8-66z" fill="#d98f73" opacity=".6"/>
    <path d="M238 262c30-4 62-12 88-40" stroke="#a24a60" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
    <path d="M254 290q12-8 24-2M308 286q12-8 26 0" stroke="#3a1022" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M254 308q12 10 24 0M308 306q12 10 26 0" stroke="#3a1022" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M294 310q-8 22-4 28 5 4 12 1" stroke="#c0735a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M276 358q9-7 18-3 9-4 20 2-18 20-38 1z" fill="#b3123f"/>
    <circle cx="258" cy="336" r="12" fill="#e8766c" opacity=".45"/><circle cx="328" cy="334" r="12" fill="#e8766c" opacity=".45"/>
    <circle cx="358" cy="352" r="8" fill="#ffd9a8"/><circle cx="356" cy="349" r="3" fill="#fff"/>
  </g>
  <rect x="-1200" y="498" width="1840" height="104" fill="#3a1022"/><rect x="-1200" y="498" width="1840" height="9" fill="#7a2f4a"/>
  <g>
    <path d="M36 498v-70q0-16 16-16h52q16 0 16 16v70z" fill="#1f6d6a"/><path d="M92 412h12q16 0 16 16v70H92z" fill="#15504f"/><rect x="60" y="376" width="36" height="38" rx="5" fill="#ffd9a8"/><rect x="84" y="376" width="12" height="38" rx="4" fill="#e2a968"/><rect x="50" y="440" width="54" height="34" fill="#fff"/><path d="M58 452h38M66 462h22" stroke="#1f6d6a" stroke-width="3"/><path d="M46 426v56" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
    <path d="M462 498l-8-84h84l-8 84z" fill="#fff"/><path d="M512 414h26l-8 84h-24z" fill="#ecd3cf"/>
    ${[[470, -16, '#b3123f'], [486, -5, '#ffd9a8'], [504, 6, '#1f6d6a'], [522, 17, '#b3123f']].map(([x, r, f]) => `<g transform="rotate(${r} ${x} 420)"><rect x="${x - 4}" y="340" width="8" height="76" rx="3" fill="${f}"/><rect x="${x - 6}" y="322" width="12" height="22" fill="#d9d2cf"/><path d="M${x - 11} 324q-4-32 11-48 15 16 11 48z" fill="#6d2338"/><path d="M${x - 6} 316q-1-18 6-30" stroke="#a24a60" stroke-width="3" fill="none"/></g>`).join('')}
    <path d="M454 414h84l-1 10h-82z" fill="#00000014"/>
    <rect x="566" y="446" width="34" height="52" rx="4" fill="#ffd9a8"/><rect x="588" y="446" width="12" height="52" rx="4" fill="#e2a968"/><path d="M571 446v-30l24-16v46z" fill="#b3123f"/><path d="M586 406l9-6v46h-9z" fill="#820a2c"/>
  </g>
  <ellipse cx="300" cy="540" rx="250" ry="10" fill="#fff" opacity=".06"/>`;
}
const TOOLS = {
  scissors: '<g stroke-linecap="round"><path d="M34 22l30 44M66 22L36 66" stroke="#fff" stroke-width="8"/><path d="M66 22L50 45" stroke="#cfc6c8" stroke-width="8"/></g><circle cx="31" cy="74" r="10" fill="none" stroke="#3a1022" stroke-width="7"/><circle cx="69" cy="74" r="10" fill="none" stroke="#3a1022" stroke-width="7"/><circle cx="50" cy="46" r="3.5" fill="#3a1022"/>',
  brush: '<g transform="rotate(35 50 50)"><rect x="45" y="46" width="11" height="44" rx="5" fill="#fff"/><rect x="51" y="46" width="5" height="44" rx="2" fill="#dcc"/><rect x="34" y="34" width="33" height="14" rx="3" fill="#3a1022"/><path d="M36 34q-2-20 4-24 10 6 22-2 6 10 3 26z" fill="#b3123f"/><path d="M42 30V18M50 30V20M58 30V18" stroke="#f28ba3" stroke-width="2.5"/></g>',
  dryer: '<path d="M26 26h36a17 17 0 0 1 0 34H26z" fill="#fff"/><path d="M26 48h50a17 17 0 0 1-14 12H26z" fill="#e4d3d3"/><path d="M12 30l14-6v38l-14-6z" fill="#3a1022"/><path d="M50 60h17l5 28H56z" fill="#b3123f"/><circle cx="62" cy="43" r="7" fill="#1f6d6a"/>',
  lipstick: '<rect x="33" y="52" width="34" height="36" rx="4" fill="#3a1022"/><rect x="38" y="36" width="24" height="18" fill="#ffd9a8"/><rect x="54" y="36" width="8" height="18" fill="#e2a968"/><path d="M41 36V22l18-11v25z" fill="#b3123f"/><path d="M53 15l6-4v25h-6z" fill="#820a2c"/><path d="M38 58v24" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>',
  polish: '<path d="M30 58q0-10 12-12h16q12 2 12 12v22q0 8-8 8H38q-8 0-8-8z" fill="#b3123f"/><path d="M58 46q12 2 12 12v22q0 8-8 8h-6z" fill="#820a2c"/><rect x="41" y="12" width="18" height="36" rx="5" fill="#fff"/><rect x="52" y="12" width="7" height="36" rx="3" fill="#dcc"/><path d="M37 60v18" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>',
  cream: '<path d="M22 50h56v24q0 12-12 12H34q-12 0-12-12z" fill="#fff"/><path d="M62 50h16v24q0 12-12 12h-6z" fill="#e4d3d3"/><rect x="18" y="40" width="64" height="13" rx="5" fill="#1f6d6a"/><path d="M32 40q2-14 16-12 0-14 14-12-4 8 4 12 6 4 4 12z" fill="#fff4ea"/><path d="M40 36q6-6 14-4" stroke="#ecc9b8" stroke-width="3" fill="none" stroke-linecap="round"/>',
};
const tool = (k, i) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${['#f7b9ae', '#8fc7c0', '#ffd9a8'][(i + (i >> 1)) % 3]}"/>${TOOLS[k]}</svg>`;
