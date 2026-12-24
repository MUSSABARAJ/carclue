/* Shared behaviour for the sample sites.
   Add ?c=sa to any link for the Saudi version (riyals, Riyadh). Default is Amman (dinars). */
const SA = new URLSearchParams(location.search).get('c') === 'sa';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pick = (jo, sa) => (SA ? sa : jo);
const money = n => pick(
  Number.isInteger(n) ? `${n} د.أ` : `${n.toFixed(2)} د.أ`,
  `${n} ر.س`);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* Local time in Amman and Riyadh (both UTC+3 all year). Read it with the getUTC* methods. */
const localNow = () => new Date(Date.now() + 3 * 36e5);

// Text that differs in the Saudi version: <span data-sa="الرياض">عمّان</span>
if (SA) {
  $$('[data-sa]').forEach(e => { e.textContent = e.dataset.sa; });
  $$('a[data-keep]').forEach(a => { a.href += '?c=sa'; });
}

// "Open now" label: <span data-open="12-24">
$$('[data-open]').forEach(e => {
  const [from, to] = e.dataset.open.split('-').map(Number);
  const d = localNow(), h = d.getUTCHours();
  const closedDay = e.dataset.closed !== undefined && d.getUTCDay() === +e.dataset.closed;
  e.textContent = !closedDay && h >= from && h < to ? 'مفتوح الآن' : 'مغلق الآن';
});

document.body.insertAdjacentHTML('beforeend', `
<dialog id="wa" aria-labelledby="wa-t">
  <div class="wa-h"><i aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 10v10h16V10M2 10l3-6h14l3 6zM9 20v-6h6v6"/></svg></i><span id="wa-t">واتساب المحل</span><button type="button" data-close aria-label="إغلاق">×</button></div>
  <div class="wa-m"></div>
  <div class="wa-f"><p>${pick('هيك بيوصلك طلب الزبون جاهز على واتساب محلك.', 'كذا يوصلك طلب الزبون جاهز على واتساب محلك.')}</p>
  <a class="btn" target="_blank" rel="noopener">جرّب الإرسال من واتساب</a>
  <button type="button" class="plain" data-close>ارجع للموقع</button></div>
</dialog><div class="toast" role="status"></div>`);

function whatsapp(text) {
  const d = $('#wa');
  $('.wa-m', d).textContent = text;
  // No number on purpose: this is a sample, so WhatsApp asks the visitor who to send it to.
  $('.wa-f a', d).href = 'https://wa.me/?text=' + encodeURIComponent(text);
  d.showModal();
}
$('#wa').addEventListener('click', e => {
  if (e.target.id === 'wa' || e.target.closest('[data-close]')) $('#wa').close();
});

let toastTimer;
function toast(t) {
  const e = $('.toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.remove('on'), 3200);
}
$$('[data-map]').forEach(b => b.addEventListener('click', () =>
  toast(pick('بموقعك الحقيقي، هالزر بيفتح الطريق لباب محلك على خرائط جوجل.', 'في موقعك الحقيقي، هذا الزر يفتح الطريق لباب محلك على خرائط قوقل.'))));
$$('[data-ask]').forEach(b => b.addEventListener('click', () => whatsapp(b.dataset.ask)));
