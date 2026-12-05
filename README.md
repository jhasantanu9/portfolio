# Santanu — Portfolio

A static ticket-board portfolio of problems closed across tracking, data pipelines, lead routing, automation, and production handovers.

## Stack

- Plain semantic HTML (`index.html`)
- Plain CSS (`css/style.css`) with self-hosted `.woff2` fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) in `fonts/`
- Vanilla progressive-enhancement JS (`js/main.js`) for the live hero ticket queue, scroll reveal animations, stamp pop (respects `prefers-reduced-motion`), and email ticket form (Formspree endpoint with `mailto:jhasantanu9@gmail.com` fallback)
- Deployable directly on GitHub Pages with zero build step

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Placeholders to fill before merging

- `[YOUR FORMSPREE ID]` (form `action="https://formspree.io/f/[YOUR FORMSPREE ID]"` on `#ticket-form`; until filled, submitting opens a pre-filled `mailto:jhasantanu9@gmail.com` draft)
- `[RESUME PDF]` (resume PDF button link in `#contact`)
