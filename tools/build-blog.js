#!/usr/bin/env node
// Builds the static blog: content/blog/*.md -> blog/index.html + blog/<slug>.html
// No dependencies. Run: node tools/build-blog.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'content', 'blog');
const OUT = path.join(ROOT, 'blog');
const SITE = 'https://asyl-oimaq.vercel.app';

const CATEGORIES = {
  innovations: 'Инновации',
  incidents: 'Происшествия',
  news: 'Новости СИЗ',
};
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

function parse(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no front matter`);
  const meta = { sources: [] };
  let inSources = false;
  for (const line of m[1].split('\n')) {
    if (/^sources:\s*$/.test(line)) { inSources = true; continue; }
    const item = line.match(/^\s+-\s+(.+?)\s*\|\s*(\S+)\s*$/);
    if (inSources && item) { meta.sources.push({ title: item[1], url: item[2] }); continue; }
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) { inSources = false; meta[kv[1]] = kv[2].trim(); }
  }
  for (const k of ['title', 'date', 'category', 'excerpt']) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  if (!CATEGORIES[meta.category]) throw new Error(`${file}: unknown category ${meta.category}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${file}: bad date ${meta.date}`);
  meta.slug = path.basename(file, '.md');
  meta.body = m[2].trim();
  return meta;
}

// Minimal markdown: ## / ### headings, paragraphs, - lists, 1. lists, > quotes, **bold**, *italic*, [links](url)
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((\S+?)\)/g, (_, t, u) => {
      const ext = /^https?:/.test(u);
      return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
    });
}
function markdown(md) {
  const out = [];
  for (const block of md.split(/\n{2,}/)) {
    const lines = block.split('\n');
    let h;
    if ((h = block.match(/^(#{2,3})\s+(.+)$/))) out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
    else if (lines.every((l) => /^-\s+/.test(l))) out.push(`<ul>${lines.map((l) => `<li>${inline(l.replace(/^-\s+/, ''))}</li>`).join('')}</ul>`);
    else if (lines.every((l) => /^\d+\.\s+/.test(l))) out.push(`<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+\.\s+/, ''))}</li>`).join('')}</ol>`);
    else if (lines.every((l) => /^>\s?/.test(l))) out.push(`<blockquote><p>${inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}</p></blockquote>`);
    else out.push(`<p>${inline(lines.join(' '))}</p>`);
  }
  return out.join('\n');
}

const BRAND_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 34 L11 14 Q12 5 20 5 Q28 5 29 14 L31 34 Z" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M7 34 H33" stroke="#fff" stroke-width="2.2"/><g fill="#fff"><circle cx="16" cy="14" r="1.5"/><circle cx="20" cy="12" r="1.5"/><circle cx="24" cy="14" r="1.5"/><circle cx="15" cy="20" r="1.5"/><circle cx="20" cy="19" r="1.5"/><circle cx="25" cy="20" r="1.5"/><circle cx="14" cy="26" r="1.5"/><circle cx="20" cy="26" r="1.5"/><circle cx="26" cy="26" r="1.5"/></g></svg>`;

function page({ title, description, canonical, body, ogType = 'website' }) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${ogType}">
  <link rel="canonical" href="${SITE}${canonical}">
  <link rel="alternate" type="application/rss+xml" title="Блог Asyl Oimaq" href="/blog/rss.xml">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600&family=Unbounded:wght@300;400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/blog/blog.css">
</head>
<body class="blog-body">
  <a class="skip" href="#main">Перейти к содержанию</a>
  <header class="site-header">
    <div class="wrap header-row">
      <a class="brand" href="/" aria-label="Asyl Oimaq, на главную">
        <span class="brand-plate">${BRAND_SVG}<span>Asyl Oimaq</span></span>
        <span class="brand-sub">Спецодежда</span>
      </a>
      <nav class="nav" aria-label="Основная навигация">
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-list">
          <span></span><span></span><span></span><b class="sr">Меню</b>
        </button>
        <ul id="nav-list">
          <li><a href="/#company">Компания</a></li>
          <li><a href="/#catalog">Каталог</a></li>
          <li><a href="/#fabrics">Ткани</a></li>
          <li><a href="/#docs">Сертификаты</a></li>
          <li><a href="/blog/" aria-current="page">Блог</a></li>
          <li><a href="/#contacts">Контакты</a></li>
        </ul>
      </nav>
      <a class="header-phone" href="tel:+77019919799">+7 701 991 97 99</a>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="blog-footer">
    <div class="wrap">
      <p>© ТОО «Asyl Oimaq», Актау. Производство спецодежды.</p>
      <p><a href="tel:+77019919799">+7 701 991 97 99</a> · <a href="https://wa.me/77019919799" target="_blank" rel="noopener">WhatsApp</a> · <a href="/blog/rss.xml">RSS</a></p>
    </div>
  </footer>
  <script src="/blog/blog.js" defer></script>
</body>
</html>
`;
}

function build() {
  const posts = fs.readdirSync(SRC).filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f)).map((f) => parse(path.join(SRC, f)))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.order || 0) - (a.order || 0) || a.title.localeCompare(b.title, 'ru'));
  fs.mkdirSync(OUT, { recursive: true });
  // Remove stale generated post pages (keep assets)
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) fs.unlinkSync(path.join(OUT, f));

  const counts = Object.fromEntries(Object.keys(CATEGORIES).map((k) => [k, posts.filter((p) => p.category === k).length]));
  const filters = [`<button type="button" class="chip is-on" data-filter="all" aria-pressed="true">Все <span>${posts.length}</span></button>`]
    .concat(Object.entries(CATEGORIES).map(([k, v]) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="false">${v} <span>${counts[k]}</span></button>`)).join('\n          ');

  const list = posts.map((p) => `        <li class="post-row" data-cat="${p.category}">
          <a href="/blog/${p.slug}.html">
            <span class="post-meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><b class="rubric rubric-${p.category}">${CATEGORIES[p.category]}</b></span>
            <h2>${esc(p.title)}</h2>
            <p>${esc(p.excerpt)}</p>
          </a>
        </li>`).join('\n');

  fs.writeFileSync(path.join(OUT, 'index.html'), page({
    title: 'Блог о спецодежде и СИЗ — Asyl Oimaq',
    description: 'Инновации в производстве спецодежды, разборы происшествий и новости о средствах индивидуальной защиты в Казахстане и СНГ.',
    canonical: '/blog/',
    body: `    <section class="blog-head">
      <div class="wrap">
        <h1>Блог</h1>
        <p class="lead">Новые материалы и технологии в спецодежде, разборы аварий, где защита сработала или подвела, и новости о СИЗ из Казахстана и СНГ. Новая новость выходит раз в пять дней.</p>
        <div class="chips" role="group" aria-label="Рубрики">
          ${filters}
        </div>
      </div>
    </section>
    <section class="blog-list">
      <ul class="wrap posts">
${list}
      </ul>
    </section>`,
  }));

  posts.forEach((p) => {
    const same = posts.filter((q) => q.category === p.category && q.slug !== p.slug).slice(0, 3);
    const sources = p.sources.length ? `
        <aside class="sources">
          <h2>Источники</h2>
          <ol>${p.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ol>
        </aside>` : '';
    const more = same.length ? `
      <section class="related wrap">
        <h2>Ещё в рубрике «${CATEGORIES[p.category]}»</h2>
        <ul>${same.map((q) => `<li><a href="/blog/${q.slug}.html"><time datetime="${q.date}">${fmtDate(q.date)}</time>${esc(q.title)}</a></li>`).join('')}</ul>
      </section>` : '';
    fs.writeFileSync(path.join(OUT, `${p.slug}.html`), page({
      title: `${p.title} — блог Asyl Oimaq`,
      description: p.excerpt,
      canonical: `/blog/${p.slug}.html`,
      ogType: 'article',
      body: `    <article class="article">
      <header class="article-head">
        <div class="wrap">
          <a class="back" href="/blog/">← Все статьи</a>
          <span class="post-meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><b class="rubric rubric-${p.category}">${CATEGORIES[p.category]}</b></span>
          <h1>${esc(p.title)}</h1>
          <p class="lead">${esc(p.excerpt)}</p>
        </div>
      </header>
      <div class="wrap article-body">
        <div class="prose">
${markdown(p.body)}
        </div>${sources}
        <div class="article-cta">
          <p>Нужна спецодежда под ваши риски? Подберём ткань и модель, сошьём партию в Актау.</p>
          <a class="btn" href="/#order">Оставить заявку</a>
        </div>
      </div>
    </article>${more}`,
    }));
  });

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Блог Asyl Oimaq</title><link>${SITE}/blog/</link><description>Спецодежда и СИЗ: инновации, происшествия, новости</description><language>ru</language>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}.html</link><guid>${SITE}/blog/${p.slug}.html</guid><pubDate>${new Date(p.date + 'T09:00:00+05:00').toUTCString()}</pubDate><category>${CATEGORIES[p.category]}</category><description>${esc(p.excerpt)}</description></item>`).join('\n')}
</channel></rss>
`;
  fs.writeFileSync(path.join(OUT, 'rss.xml'), rss);
  console.log(`Built ${posts.length} posts:`, counts);
}

build();
