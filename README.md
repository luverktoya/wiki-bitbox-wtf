# wiki.bitbox.wtf

Вики Minecraft-сервера BitBox. Nuxt 4, Tailwind 4, страницы из Markdown. Дизайн повторяет магазин BitBox.

```bash
bun install
bun run dev
```

## Страницы

- Тексты: `app/wiki/content/<раздел>/<страница>.md`
- Порядок меню, названия и описания разделов: `app/wiki/nav.ts`
- Скриншоты: `public/shots/*.webp`, в тексте вставляются как `![Подпись](shot:имя-файла)`. Пока файла нет, картинка не выводится.
- Поля в шапке страницы: `title`, `description`, `icon`, `updated` (дата для карты сайта), `noindex: true` (спрятать от поиска), `faq: true` (разметка вопросов).

После новых страниц или скриншотов запустите `bun run assets`: команда сделает уменьшенные копии и превью для соцсетей.

## Сборка

```bash
bun run build   # готовые HTML-страницы и сервер в .output
bun run check   # проверка SEO и битых ссылок по собранному сайту
bun run start   # запуск, порт задаётся переменной PORT
```

Переменные сборки:

- `WIKI_NOINDEX=1` закрывает сайт от поисковиков (для стейджа)
- `WIKI_GOOGLE_VERIFICATION`, `WIKI_YANDEX_VERIFICATION` коды подтверждения для Search Console и Вебмастера

Домен, ссылки на магазин и соцсети лежат в `app/utils/site.ts`. Старые адреса `/wiki/...` отдают 301 на новые.
