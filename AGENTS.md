# Rules for AI coding agents editing this site

Static site, no build step. Five language pages (`index.html` ko, `en/index.html`, `ja/index.html`, `zh-hans/index.html` 简体中文, `zh-hant/index.html` 繁體中文) share one stylesheet and one script, plus two Korean legal pages (`terms.html`, `privacy.html`).

- Pages: when you change a fact (price, gift, address, phone, schedule, policy), change it in **all five** language pages and keep the translations equivalent. The legal pages are Korean originals with short English/Japanese notes at the top.
- All page content sits inside `<div class="aura-content" lang="xx">`. Every CSS rule in `assets/css/style.css` is scoped under `.aura-content`; keep new rules scoped the same way.
- UI strings that JavaScript writes (slideshow labels) live in the `TEXT` object at the top of `assets/js/main.js`, one entry per language.
- Asset paths are **relative**: `assets/...` from the root pages, `../assets/...` from `en/`, `ja/`, `zh-hans/` and `zh-hant/`. The site is served from a sub-path (GitHub project pages) and later from `theauraseoul.com`, so no `src`/`href` to a local file may start with `/`.
- Booking (`#book`): Cal.com inline embeds — `#panel-1day` → `auraseoul/aura-1day`, `#panel-3day` → `auraseoul/aura-3day`. Keep the `data-cal-link` attributes, the `.book-tabs` buttons (`#tab-1day`, `#tab-3day`, `aria-controls`) and the `.cal-fallback` block, which shows the direct Cal.com links and the phone number when the widget cannot load. Booking buttons on the class cards carry `data-program="1DAY"` / `"3DAY"` and switch the tab.
- The route video is an unlisted YouTube iframe (`#routeVideo`); `main.js` drives it through the YouTube IFrame API. Do not replace it with a self-hosted file.
- The site is in a link-only preview: keep `<meta name="robots" content="noindex, nofollow">` in all five pages and the `_headers` file until the owner says to launch publicly.
- Do not invent reviews, ratings, results, medical claims, prices, or business details. Leave placeholders visible and tell the owner.
- Check your change at 390px and 1440px widths before committing.
