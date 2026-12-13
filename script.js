// Mobile menu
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

// Order form: build a WhatsApp message instead of sending to a server
const WHATSAPP = '77015245693';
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

  const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
  window.open(url, '_blank', 'noopener');
});
