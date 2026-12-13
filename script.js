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

// ---------- Garment figures ----------
// Draws a stylised workwear set (helmet, jacket, trousers) from a few colour options.
function figure(o, id) {
  const J = 'M62 70 Q100 58 138 70 L166 88 L180 205 L160 210 L150 120 L148 215 L52 215 L50 120 L40 210 L20 205 L34 88 Z';
  const P = 'M54 212 L146 212 L150 378 L110 378 L100 250 L90 378 L50 378 Z';
  const pants = o.overall || !o.pants ? o.suit : o.pants;
  const tape = (y, h = 9) =>
    `<rect x="0" y="${y}" width="200" height="${h}" fill="#DADFE4"/><rect x="0" y="${y + h / 2 - .6}" width="200" height="1.2" fill="#AEB6BF"/>`;

  let head = '';
  if (o.welder) {
    head = `<path d="M74 22 Q100 6 126 22 L128 66 Q100 76 72 66 Z" fill="#2A2F35"/>
            <rect x="86" y="36" width="28" height="12" rx="2" fill="#0F2A3A"/>`;
  } else {
    head = `<ellipse cx="100" cy="40" rx="20" ry="23" fill="#2B2420"/>
            <path d="M76 36 Q78 12 100 12 Q122 12 124 36 Z" fill="${o.helmet}"/>
            <rect x="72" y="34" width="56" height="5" rx="2" fill="${o.helmet}"/>`;
    if (o.shield) head += `<path d="M78 39 H122 L120 66 Q100 72 80 66 Z" fill="#7FA4C8" opacity=".55"/>`;
  }

  return `<svg class="fig" viewBox="0 0 200 400" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="c${id}"><path d="${J}"/><path d="${P}"/></clipPath>
      <clipPath id="v${id}"><path d="M64 74 L86 72 L100 110 L114 72 L136 74 L148 118 L148 215 L52 215 L52 118 Z"/></clipPath>
      <linearGradient id="g${id}" x1="0" x2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".35"/>
        <stop offset=".35" stop-color="#fff" stop-opacity=".10"/>
        <stop offset=".65" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".4"/>
      </linearGradient>
    </defs>
    <rect x="48" y="374" width="44" height="18" rx="4" fill="#15181B"/>
    <rect x="108" y="374" width="44" height="18" rx="4" fill="#15181B"/>
    <path d="${P}" fill="${pants}"/>
    <path d="${J}" fill="${o.suit}"/>
    <g clip-path="url(#c${id})">
      <path d="M0 60 H200 V128 L150 126 L148 100 L52 100 L50 126 L0 128 Z" fill="${o.yoke}"/>
      ${o.winter ? [110, 135, 160, 185].map(y => `<path d="M0 ${y} H200" stroke="#000" stroke-opacity=".22" stroke-width="2"/>`).join('') : ''}
      ${o.tape ? tape(148) + tape(186) + tape(326) : ''}
      <path d="M100 72 V212" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
      <rect x="62" y="132" width="28" height="22" fill="none" stroke="#fff" stroke-opacity=".22"/>
      <rect x="110" y="132" width="28" height="22" fill="none" stroke="#fff" stroke-opacity=".22"/>
      <rect x="0" y="0" width="200" height="400" fill="url(#g${id})"/>
    </g>
    ${o.vest ? `<g clip-path="url(#v${id})"><rect width="200" height="400" fill="${o.vest}"/>${tape(150, 10)}${tape(188, 10)}<rect width="200" height="400" fill="url(#g${id})"/></g>` : ''}
    ${o.welder ? `<path d="M64 215 L136 215 L140 330 L60 330 Z" fill="#8C7A5E" opacity=".9"/>` : ''}
    <rect x="19" y="203" width="22" height="22" rx="5" fill="#15181B"/>
    <rect x="159" y="203" width="22" height="22" rx="5" fill="#15181B"/>
    ${o.winter ? '<ellipse cx="100" cy="68" rx="32" ry="9" fill="#6E6356"/>' : '<path d="M84 64 L100 80 L116 64 Z" fill="#000" opacity=".25"/>'}
    ${head}
  </svg>`;
}

// ---------- Risk slider ----------
const slider = document.querySelector('[data-slider]');
const track = slider.querySelector('.risks-track');
const viewport = slider.querySelector('.risks-viewport');
const info = slider.querySelector('.risk-info');
const slides = [...track.children];
let active = 2;

slides.forEach((li, i) => {
  li.insertAdjacentHTML('afterbegin', figure(JSON.parse(li.dataset.fig), i));
  li.addEventListener('click', () => go(i));
});

function slideWidth() {
  return window.innerWidth < 600 ? 170 : 230;
}

function layout() {
  const w = slideWidth();
  slider.style.setProperty('--slide', w + 'px');
  const offset = viewport.clientWidth / 2 - (active + 0.5) * w;
  track.style.transform = `translateX(${offset}px)`;
}

function go(i) {
  active = (i + slides.length) % slides.length;
  slides.forEach((li, n) => {
    li.classList.toggle('is-active', n === active);
    li.setAttribute('aria-current', n === active ? 'true' : 'false');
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

// Swipe on touch screens
let startX = null;
viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; });
viewport.addEventListener('pointerup', (e) => {
  if (startX === null) return;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  startX = null;
});

window.addEventListener('resize', layout);
go(active);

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
