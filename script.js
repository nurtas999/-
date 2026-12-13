// ---------- Top bar ----------
const topbar = document.getElementById('topbar');
document.querySelector('.topbar-close').addEventListener('click', () => topbar.classList.add('is-hidden'));

// ---------- Mobile menu ----------
const toggle = document.querySelector('.nav-toggle');
const list = document.getElementById('nav-list');
toggle.addEventListener('click', () => {
  const open = list.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
list.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    list.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});

document.getElementById('year').textContent = new Date().getFullYear();

// ---------- Workwear slider ----------
// Slides sit on a loop: each one is placed by its distance from the active slide,
// so there is always a neighbour on both sides.
const slider = document.querySelector('[data-slider]');
const viewport = slider.querySelector('.risks-viewport');
const info = slider.querySelector('.risk-info');
const slides = [...slider.querySelectorAll('.risk')];
const count = slides.length;
let active = 0;
let swiped = false;

slides.forEach((li, i) => {
  li.tabIndex = 0;
  li.setAttribute('role', 'button');
  li.setAttribute('aria-label', 'Показать: ' + li.querySelector('h2').textContent);
  li.addEventListener('click', () => {
    if (swiped) { swiped = false; return; }
    go(i);
  });
  li.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); }
  });
});

function slideWidth() {
  const vw = window.innerWidth;
  return vw < 600 ? 200 : vw < 1000 ? 260 : 300;
}

function distance(i) {
  let d = i - active;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

function layout() {
  const w = slideWidth();
  slider.style.setProperty('--slide', w + 'px');
  slides.forEach((li, i) => {
    const d = distance(i);
    li.style.setProperty('--x', d * w + 'px');
    li.classList.toggle('is-far', Math.abs(d) > 3);
  });
}

function go(i) {
  active = (i + count) % count;
  slides.forEach((li, n) => {
    const on = n === active;
    li.classList.toggle('is-active', on);
    li.setAttribute('aria-current', on ? 'true' : 'false');
    li.tabIndex = on ? -1 : 0;
  });
  const s = slides[active];
  info.innerHTML = '';
  ['h2', 'p', '.btn'].forEach((sel) => info.appendChild(s.querySelector(sel).cloneNode(true)));
  layout();
}

slider.querySelector('.risks-prev').addEventListener('click', () => go(active - 1));
slider.querySelector('.risks-next').addEventListener('click', () => go(active + 1));
slider.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') go(active - 1);
  if (e.key === 'ArrowRight') go(active + 1);
});

// Swipe on touch screens; a swipe should not also count as a click on a slide
let startX = null;
viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; swiped = false; });
viewport.addEventListener('pointerup', (e) => {
  if (startX === null) return;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 40) { swiped = true; go(active + (dx < 0 ? 1 : -1)); }
  startX = null;
});

window.addEventListener('resize', layout);
go(active);
// Enable slide transitions only after the first placement, so slides do not fly in on load
requestAnimationFrame(() => requestAnimationFrame(() => slider.classList.add('is-ready')));

// ---------- Order form: build a WhatsApp message ----------
const WHATSAPP = '77019919799';
const form = document.getElementById('order-form');
const error = document.getElementById('form-error');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  // form.elements.item is the collection's item() method, so look fields up by name
  const item = form.querySelector('[name="item"]');
  const qty = form.querySelector('[name="qty"]');

  item.removeAttribute('aria-invalid');
  qty.removeAttribute('aria-invalid');

  const missing = [];
  if (!data.get('item')) { missing.push('изделие'); item.setAttribute('aria-invalid', 'true'); }
  if (!(Number(data.get('qty')) > 0)) { missing.push('количество'); qty.setAttribute('aria-invalid', 'true'); }
  if (missing.length) {
    error.textContent = 'Укажите ' + missing.join(' и ') + ', чтобы мы могли посчитать стоимость.';
    error.hidden = false;
    (missing[0] === 'изделие' ? item : qty).focus();
    return;
  }
  error.hidden = true;

  const lines = [
    'Здравствуйте! Хочу рассчитать заказ спецодежды.',
    'Изделие: ' + data.get('item'),
    'Количество: ' + data.get('qty') + ' шт.',
  ];
  if (data.get('company')) lines.push('Компания: ' + data.get('company'));
  if (data.get('city')) lines.push('Город: ' + data.get('city'));
  if (data.get('note')) lines.push('Комментарий: ' + data.get('note'));

  window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
});
