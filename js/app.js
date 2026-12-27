{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = window.Motion;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || !M;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => 1 - (1 - t) ** 3;

/* ---------- Small helpers ---------- */
let toastTimer;
const toast = text => {
  const t = $('#toast'); t.textContent = text; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
};
const copy = async (text, done) => {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast('Copying is blocked here. Select the text instead.'); }
};
const clockText = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const minutesNow = () => {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':');
  return +h * 60 + +m;
};

/* ---------- Open or closed, by the clock in Anand ---------- */
const status = () => {
  const n = minutesNow(), a = SITE.opens * 60, b = SITE.closes * 60;
  const text = n >= a && n < b ? `Open now until ${clockText(b)}` : `Closed now. Opens at ${clockText(a)}`;
  $$('[data-status]').forEach(e => e.textContent = text);
};
status(); setInterval(status, 30000);

/* ---------- Top bar and phone menu ---------- */
const bar = $('#bar'), sheet = $('#sheet');
let last = scrollY;
const barMove = () => {
  const y = scrollY, past = y > innerHeight * .8;
  bar.classList.toggle('solid', past);
  bar.classList.toggle('away', y > 160 && y > last);
  last = y;
};
addEventListener('scroll', barMove, { passive: true }); barMove();
$('#menuOpen').onclick = () => {
  sheet.showModal();
  if (!calm) M.animate($$('nav a', sheet), { opacity: [0, 1], y: [40, 0] }, { delay: M.stagger(.04), type: 'spring', bounce: .2, duration: .6 });
};
$('#menuClose').onclick = () => sheet.close();
$$('a', sheet).forEach(a => a.onclick = () => sheet.close());

/* ---------- Menu and table ---------- */
const qty = Object.fromEntries(SITE.dishes.map(d => [d.id, d.start]));
const MAX = 4;
const list = $('#dishes');
for (const d of SITE.dishes) {
  // The dish names are written in index.html so search engines can read them without this script
  let li = $(`[data-dish="${d.id}"]`, list);
  if (!li) {
    li = document.createElement('li');
    li.innerHTML = '<div><h3></h3><p><span class="kind"></span></p></div>';
    $('h3', li).textContent = d.name; $('.kind', li).textContent = d.kind;
    list.append(li);
  }
  if (d.price != null) $('p', li).append(`. ₹${d.price}`);
  li.insertAdjacentHTML('beforeend', '<div class="step"><button type="button">−</button><b></b><button type="button">+</button></div>');
  const [minus, plus] = $$('button', li);
  minus.ariaLabel = `Remove one ${d.name}`; plus.ariaLabel = `Add one ${d.name}`;
  minus.onclick = () => change(d.id, -1); plus.onclick = () => change(d.id, 1);
  d.row = { minus, plus, n: $('.step b', li) };
}
const fit = spot => {
  const boost = spot === 'back' ? .92 : 1.3, row = $(spot === 'back' ? '#rowBack' : '#rowFront'), imgs = $$('img:not(.leaving)', row);
  const total = imgs.reduce((s, i) => s + +i.dataset.size, 0), k = Math.min(boost, 98 / total);
  imgs.forEach(i => i.style.width = `${i.dataset.size * k}%`);
};
const paint = () => {
  const n = Object.values(qty).reduce((a, b) => a + b, 0);
  for (const d of SITE.dishes) { d.row.n.textContent = qty[d.id]; d.row.minus.disabled = !qty[d.id]; d.row.plus.disabled = qty[d.id] >= MAX; }
  let line = n ? `${n} ${n === 1 ? 'dish' : 'dishes'} on your table` : 'Nothing on your table yet';
  if (n && SITE.dishes.every(d => d.price != null)) line += `, ₹${SITE.dishes.reduce((s, d) => s + d.price * qty[d.id], 0)}`;
  $('#count').textContent = line;
  $('#emptyTable').hidden = n > 0;
  $('#copyOrder').disabled = $('#clearOrder').disabled = !n;
};
const place = (d, lively) => {
  const img = new Image(); img.src = d.img; img.alt = ''; img.dataset.id = d.id; img.dataset.size = d.size;
  $(d.spot === 'back' ? '#rowBack' : '#rowFront').append(img); fit(d.spot);
  if (lively && !calm) M.animate(img, { y: [-160, 0], rotate: [d.spot === 'back' ? -7 : -18, 0], opacity: [0, 1] }, { type: 'spring', bounce: .42, duration: .8, opacity: { duration: .15 } });
};
const lift = d => { $$(`.scene img[data-id="${d.id}"]`).pop()?.remove(); fit(d.spot); };
const change = (id, by) => {
  const d = SITE.dishes.find(x => x.id === id), next = clamp(qty[id] + by, 0, MAX);
  if (next === qty[id]) return false;
  qty[id] = next; by > 0 ? place(d, true) : lift(d); paint(); return true;
};
SITE.dishes.forEach(d => { for (let i = 0; i < qty[d.id]; i++) place(d); }); paint();
$('#clearOrder').onclick = () => { SITE.dishes.forEach(d => qty[d.id] = 0); $$('.scene img').forEach(i => i.remove()); paint(); };
$('#copyOrder').onclick = () => copy(`My table at ${SITE.shortName}:\n` + SITE.dishes.filter(d => qty[d.id]).map(d => `${qty[d.id]} x ${d.name}`).join('\n'), 'List copied');
$$('[data-add]').forEach(b => b.onclick = () => {
  const d = SITE.dishes.find(x => x.id === b.dataset.add);
  toast(change(d.id, 1) ? `${d.name} is on your table` : `You already have ${MAX}`);
});

/* ---------- Pick an hour, request a table on WhatsApp ---------- */
const hour = $('#hour'), first = SITE.opens * 60, lastSlot = SITE.closes * 60 - 30;
hour.min = first; hour.max = lastSlot;
const nextSlot = () => Math.max(first, Math.ceil((minutesNow() + 1) / 30) * 30);
const dayName = i => i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Intl.DateTimeFormat('en-IN', { timeZone: SITE.timeZone, weekday: 'long' }).format(new Date(Date.now() + i * 864e5));
// The message carries the real date, so "tomorrow" is never misread
const fullDay = i => new Intl.DateTimeFormat('en-IN', { timeZone: SITE.timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(Date.now() + i * 864e5));
let day = nextSlot() <= 1050 ? 0 : 1, people = 4, message = '';
const drawInvite = () => {
  // Times already gone today cannot be picked
  if (day === 0 && +hour.value < nextSlot()) hour.value = nextSlot();
  const t = clockText(+hour.value);
  $('#clock').textContent = t; hour.setAttribute('aria-valuetext', t);
  hour.style.setProperty('--fill', `${(hour.value - first) / (lastSlot - first) * 100}%`);
  $('#people').textContent = people; $('#less').disabled = people <= 1; $('#more').disabled = people >= 12;
  $$('#days button').forEach((b, i) => b.setAttribute('aria-pressed', i === day));
  message = `Hello ${SITE.shortName}, I'd like to book a table for ${people} ${people === 1 ? 'person' : 'people'} on ${fullDay(day)} at ${t}.`;
  $('#msg').textContent = message;
  $('#wa').href = `https://wa.me/${SITE.whatsapp}?text=` + encodeURIComponent(message);
};
for (let i = 0; i < 5; i++) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = dayName(i);
  if (i === 0 && nextSlot() > lastSlot) b.hidden = true;
  b.onclick = () => { day = i; drawInvite(); }; $('#days').append(b);
}
hour.oninput = drawInvite;
$('#less').onclick = () => { people = Math.max(1, people - 1); drawInvite(); };
$('#more').onclick = () => { people = Math.min(12, people + 1); drawInvite(); };
$('#copyMsg').onclick = () => copy(message, 'Request copied');
$('#copyAddress').onclick = () => copy(`${SITE.name}, ${SITE.addressLine}`, 'Address copied');
drawInvite();

/* ---------- Motion (motion.dev). Skipped when the visitor prefers less movement ---------- */
if (!calm) {
  document.documentElement.classList.add('moves');
  const { animate, scroll, inView, stagger } = M;
  const phone = matchMedia('(max-width:800px)');

  // Opening: letters rise, the shake lands
  animate('.half i', { y: ['70%', '0%'], opacity: [0, 1] }, { delay: stagger(.045), type: 'spring', bounce: .3, duration: .9 });
  animate('.hero-shake', { y: [-90, 0], scaleY: [1.05, 1], opacity: [0, 1] }, { delay: .25, type: 'spring', bounce: .38, duration: 1, opacity: { duration: .2, delay: .25 } });

  // Leaving the opening: the two halves of the name part around the glass
  const a = $('.half.a'), b = $('.half.b');
  scroll(p => {
    const x = p * (phone.matches ? 30 : 46);
    a.style.transform = `translateX(${-x}vw)`; b.style.transform = `translateX(${x}vw)`;
  }, { target: $('.hero'), offset: ['start start', 'end start'] });

  // Offer: words fill in as you read
  const offer = $('#offerText');
  const words = [];
  [...offer.childNodes].forEach(n => {
    if (n.nodeType !== 3) { words.push(n); return; }
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(w => {
      if (!w.trim()) return f.append(w);
      const s = document.createElement('span'); s.textContent = w; words.push(s); f.append(s);
    });
    n.replaceWith(f);
  });
  scroll(p => words.forEach((w, i) => {
    const t = span(p * (words.length + 5), i, i + 5);
    w.style.opacity = .16 + .84 * t;
    if (w.tagName === 'IMG') w.style.transform = `scale(${.5 + .5 * ease(t)}) rotate(${(1 - t) * -40}deg)`;
  }), { target: offer, offset: ['start 0.9', 'end 0.6'] });

  // Pizzas: each new one opens as a circle over the last
  const pz = $$('.pz'), pics = pz.map(e => $('img', e)), txt = pz.map(e => $('.pz-text', e));
  scroll(p => {
    const t = [1, span(p, .2, .46), span(p, .6, .86)], at = phone.matches ? '50% 36%' : '66% 50%';
    pz.forEach((e, i) => {
      if (i) e.style.clipPath = t[i] >= 1 ? 'none' : `circle(${t[i] ** 1.4 * 125}% at ${at})`;
      const out = i < 2 ? t[i + 1] : 0, s = i ? .45 + .55 * ease(t[i]) : 1;
      const turn = i === 1 ? (1 - ease(t[1])) * -150 : i ? (1 - ease(t[2])) * 24 : 0;
      pics[i].style.transform = `scale(${s - out * .12}) rotate(${turn + (i === 0 ? p * -14 : 0)}deg)`;
      const show = i ? span(t[i], .45, .95) : 1;
      txt[i].style.opacity = show; txt[i].style.transform = `translateY(${(1 - ease(show)) * 50}px)`;
      e.style.visibility = i && !t[i] || out >= 1 ? 'hidden' : 'visible';
    });
  }, { target: $('.pizzas'), offset: ['start start', 'end end'] });

  // Garlic bread: slow pull back
  scroll(animate('.garlic-pic img', { scale: [1.28, 1] }, { ease: 'linear' }), { target: $('.garlic'), offset: ['start end', 'end end'] });

  // Drinks: glasses rise from below
  $$('.glass').forEach(g => scroll(animate($('img', g), { y: ['42%', '0%'], rotate: [g.matches('.choc') ? -9 : 9, 0] }, { ease: 'linear' }), { target: g, offset: ['start end', 'start 0.12'] }));

  // Room: the photo opens out to the edges
  const room = $('.room-stage'), roomText = $('.room h2');
  scroll(p => {
    const t = ease(span(p, 0, .75));
    room.style.clipPath = t >= 1 ? 'none' : `inset(${(1 - t) * 13}% ${(1 - t) * 19}% round ${(1 - t) * 40}px)`;
    roomText.style.opacity = span(p, .5, .8); roomText.style.transform = `translateY(${(1 - span(p, .5, .8)) * 40}px)`;
  }, { target: $('.room'), offset: ['start 0.6', 'end end'] });

  // Address: the pizza rolls
  scroll(animate('.wheel', { rotate: [-70, 50] }, { ease: 'linear' }), { target: $('.visit'), offset: ['start end', 'end start'] });

  // Headings and text arrive once
  $$('.garlic-text,.order-list,.invite h2,.faq>div,.visit-text,.gu,.gu-en').forEach(e => {
    if (e.getBoundingClientRect().top < innerHeight) return;
    e.style.opacity = 0;
    inView(e, () => { animate(e, { opacity: [0, 1], y: [44, 0] }, { type: 'spring', bounce: 0, duration: .9 }); }, { amount: .12 });
  });
}
}
