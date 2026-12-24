/* Shared behaviour for the sample sites.
   Add ?c=sa to any link for the Saudi version (riyals, Riyadh). Default is Amman (dinars).
   Add ?n=<shop name> to show the sample under that shop's name (a proposal, and it says so on top). */
const QUERY = new URLSearchParams(location.search);
const SA = QUERY.get('c') === 'sa';
const SHOP = (QUERY.get('n') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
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
  $$('a[data-price]').forEach(a => { a.href += '#sa'; });
}
const keep = new URLSearchParams();
if (SA) keep.set('c', 'sa');
if (SHOP) keep.set('n', SHOP);
if (keep.toString()) $$('a[data-keep]').forEach(a => { a.href += '?' + keep; });

// The invented shop name in this sample, and how to swap it for the visitor's own
const SAMPLE_NAME = $('.top b')?.textContent || '';
const named = t => (SHOP && SAMPLE_NAME ? t.replaceAll(SAMPLE_NAME, SHOP) : t);
if (SHOP && SAMPLE_NAME) {
  $('.top b').textContent = SHOP;
  document.title = `${SHOP} | نموذج مقترح من كار كلو`;
  $('.strip').textContent = `نموذج مقترح لـ«${SHOP}» من فريق كار كلو، وليس الموقع الرسمي. الأصناف والأسعار أمثلة.`;
  $('.pitch h2').textContent = pick(`هيك ممكن يكون موقع «${SHOP}»`, `كذا ممكن يكون موقع «${SHOP}»`);
}
if (CARCLUE_WA) {
  const ask = 'نموذج' + (SHOP ? `: ${SHOP}` : '');
  $('.pitch .others, main .all')?.insertAdjacentHTML('beforebegin',
    `<p style="margin-top:20px"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${CARCLUE_WA}?text=${encodeURIComponent(ask)}">${pick('احكي معنا واتساب', 'كلمنا واتساب')}</a></p>`);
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
  text = named(text);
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
