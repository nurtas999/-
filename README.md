# ТОО «Asyl Oimaq» — сайт швейного производства

Одностраничный сайт производителя спецодежды ТОО «Asyl Oimaq», г. Актау.

Без сборки и зависимостей: `index.html`, `styles.css`, `script.js`, `favicon.svg`.
Форма заказа не требует сервера — она собирает сообщение и открывает WhatsApp на номер компании.

## Локальный просмотр

```
npx http-server -p 5178
```

## Публикация на GitHub Pages

Settings → Pages → Source: Deploy from a branch → `main` / `(root)`.

## Источники данных

- Реестр юрлиц (БИН 200140011169, ОКЭД 14120, адрес): ba.prg.kz, adata.kz, data.egov.kz
- Ассортимент и сертификаты СТ-KZ: ks.gov.kz (реестр сертификатов происхождения)
- Соцсети: TikTok @asyl.oimaq

## Что стоит дополнить

- Фотографии цеха (фото изделий уже в слайдере, папка img/workwear)
- Действующие сертификаты: в реестре все СТ-KZ уже с истёкшим сроком
- Email и фактический адрес цеха, если он отличается от юридического

## Блог

Статьи пишутся в Markdown в `content/blog/` (имя файла `ГГГГ-ММ-ДД-slug.md`). Страницы `blog/*.html` и `blog/rss.xml` собираются командой `node tools/build-blog.js` без зависимостей. Подробно: [content/blog/HOW-TO-PUBLISH.md](content/blog/HOW-TO-PUBLISH.md).
