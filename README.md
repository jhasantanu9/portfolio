# Santanu Jha — Portfolio

A static ticket-board portfolio of problems closed across tracking, data pipelines, lead routing, and production handovers.

## Stack

- Plain semantic HTML (`index.html`)
- Plain CSS (`css/style.css`) with self-hosted `.woff2` fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) in `fonts/`
- Minimal progressive-enhancement JS (`js/main.js`) for the scroll stamp pop (respects `prefers-reduced-motion`) and email ticket form submission (Formspree endpoint with `mailto:` fallback)
- Deployable directly on GitHub Pages with zero build step

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Placeholders to fill before merging

- `[YOUR EMAIL]` (`mailto:` button and `data-mailto` on `#ticket-form` in `#contact`)
- `[YOUR FORMSPREE ID]` (form `action="https://formspree.io/f/[YOUR FORMSPREE ID]"` on `#ticket-form`; until filled, submitting opens a pre-filled `mailto:` draft)
- `[LINKEDIN URL]` (LinkedIn link in `#contact`)
- `[RESUME PDF]` (resume PDF link in `#contact`)
