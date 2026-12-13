// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const navList = document.getElementById('nav-list');
if (toggle && navList) {
  toggle.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

// Category filter on the blog index (also reads #innovations / #incidents / #news)
const chips = [...document.querySelectorAll('.chip')];
const rows = [...document.querySelectorAll('.post-row')];
function show(cat) {
  if (!chips.some((c) => c.dataset.filter === cat)) cat = 'all';
  chips.forEach((c) => {
    const on = c.dataset.filter === cat;
    c.classList.toggle('is-on', on);
    c.setAttribute('aria-pressed', String(on));
  });
  rows.forEach((r) => { r.hidden = cat !== 'all' && r.dataset.cat !== cat; });
}
chips.forEach((c) => c.addEventListener('click', () => {
  show(c.dataset.filter);
  history.replaceState(null, '', c.dataset.filter === 'all' ? location.pathname : '#' + c.dataset.filter);
}));
if (chips.length && location.hash) show(location.hash.slice(1));
