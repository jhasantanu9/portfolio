# Santanu | Portfolio

A static ticket-board portfolio of problems closed across tracking, data pipelines, lead routing, automation, and production handovers.

## Stack

- Plain semantic HTML (`index.html`)
- Plain CSS (`css/style.css`) with self-hosted `.woff2` fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) in `fonts/`
- Vanilla progressive-enhancement JS (`js/main.js`) for the hero workbench animation, Closed Tickets spotlight board, scroll reveal animations, stamp pop (respects `prefers-reduced-motion`), and Netlify Forms ticket submission with an email-app fallback
- Deployable directly on GitHub Pages (`.github/workflows/pages.yml`) or Netlify (`netlify.toml`) with zero build step

## Local preview

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then open `http://localhost:4173/` on this machine, or `http://<your-lan-ip>:4173/` from a phone on the same Wi-Fi.

## Deploy (Netlify, https://santanujha.netlify.app/)

Merging to `main` publishes production. Publish directory `.`, no build command (see `netlify.toml`).

## After the first production deploy

- **Ticket form:** uses Netlify Forms. In Netlify, open the site, then Forms. Confirm the form named `ticket` is listed (turn on form detection in Site configuration > Forms if it is not). Under Form notifications, add an email notification to `jhasantanu9@gmail.com`. Submissions also stay in the Forms tab.
- Resume button: add a link in `#contact` when a current resume PDF is ready.
