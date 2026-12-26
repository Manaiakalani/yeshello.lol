<div align="center">

<img src="icon-192.png" alt="YesHello.lol logo" width="96" />

# YesHello.lol

**The Gen Z Communication Power Move**

[![Lint](https://github.com/Manaiakalani/yeshello.lol/actions/workflows/lint.yml/badge.svg)](https://github.com/Manaiakalani/yeshello.lol/actions/workflows/lint.yml)
[![Playwright Tests](https://github.com/Manaiakalani/yeshello.lol/actions/workflows/playwright.yml/badge.svg)](https://github.com/Manaiakalani/yeshello.lol/actions/workflows/playwright.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Azure Static Web Apps](https://img.shields.io/badge/Hosted%20on-Azure%20Static%20Web%20Apps-0078D4?logo=microsoftazure)](https://yeshello.lol)

🌐 **[yeshello.lol](https://yeshello.lol)**

![yeshello.lol](docs/screenshot.png)

</div>

---

**YesHello.lol is a free, single-page humor site that turns the Gen Z "just say Hello and make them wait" communication power move into an interactive demo, complete with a searchable slang glossary.** Explore it live at [yeshello.lol](https://yeshello.lol/).

It is a static, zero-dependency site with Playwright tests, accessibility checks, PWA support, and a strict Content Security Policy. It is meant to be funny, not a real messaging guide.

## Features

| Feature | Description |
|---------|-------------|
| 💬 **Conversation Examples** | Interactive scroll-triggered typing animations showing good vs. bad hellos |
| 📖 **Slang Glossary** | Searchable Gen Z dictionary; tap any highlighted term for a quick definition |
| 🌙 **Dark Mode** | Automatic OS preference detection with manual toggle |
| ♿ **Accessibility** | Keyboard navigation, reduced motion, focus trapping, ARIA labels |
| 📱 **Responsive** | Mobile-first design that works across all screen sizes |
| 🔗 **Social Sharing** | Share via X, native Web Share API, or copy link |
| 🖼️ **Optimized Images** | WebP with PNG/JPG fallbacks for broad compatibility |
| 📲 **PWA-Ready** | Installable as a progressive web app via manifest |

## Tech Stack

- **HTML5** - Semantic markup with structured data (JSON-LD)
- **CSS3** - Custom properties, dark theme, modern animations
- **Vanilla JavaScript** - Zero dependencies
- **Azure Static Web Apps** - Hosting with security headers (CSP, HSTS)

## Getting Started

```bash
# Clone the repository
git clone https://github.com/Manaiakalani/yeshello.lol.git
cd yeshello.lol

# Option 1: open the file directly
open index.html   # macOS
start index.html  # Windows

# Option 2: serve it with the local Azure SWA-style server
npm install
npm start
# → http://127.0.0.1:4280
```

Then:
1. Click the **👀** emoji to reveal the Gen Z slang glossary
2. Scroll through the conversation examples
3. Try toggling dark mode
4. Try the share buttons or search the slang glossary for your new favorite word

## Development

| File | Purpose |
|------|---------|
| `index.html` | Page content, SEO/social metadata, and JSON-LD structured data |
| `style.css` | All styling and themes |
| `script.js` | Interactive functionality |
| `staticwebapp.config.json` | Headers, caching, and routing |
| `robots.txt` | Crawler rules and sitemap location |
| `sitemap.xml` | Sitemap for `https://yeshello.lol/` |
| `404.html` | Custom 404 error page (noindex) |
| `scripts/static-server.mjs` | Local server that mirrors the Azure SWA config |
| `scripts/generate-icons.mjs` | Regenerates the PWA icons |

## Testing

This project uses [Playwright](https://playwright.dev/) for end-to-end testing.
Tests run against the local working tree by default, so they validate the code
you are about to ship rather than whatever is already deployed. Playwright
starts `scripts/static-server.mjs` automatically, which applies the real
`staticwebapp.config.json` headers (including the CSP) and 404 rewrite.

```bash
# Install dependencies
npm install

# Install browsers
npx playwright install --with-deps chromium

# Run tests against the local working tree
npm test

# Run tests with UI
npm run test:ui

# Serve the site locally on http://127.0.0.1:4280
npm start
```

Set `BASE_URL` to smoke-test a deployed environment instead of the local tree:

```bash
# macOS / Linux
BASE_URL=https://yeshello.lol npx playwright test

# PowerShell
$env:BASE_URL="https://yeshello.lol"; npx playwright test
```

The PWA icons are generated rather than hand-edited. After changing the mark,
run `npm run icons` and commit the regenerated PNGs.

## CI/CD

| Workflow | Trigger | Description |
|----------|---------|-------------|
| **Lint** | PRs to `main` | HTMLHint, Stylelint, and ESLint checks |
| **Playwright** | Push & PRs to `main` | End-to-end tests with report artifacts |
| **Deploy** | Push to `main` | Auto-deploy via Azure Static Web Apps |

## Contributing

Issues and pull requests are welcome in [Manaiakalani/yeshello.lol](https://github.com/Manaiakalani/yeshello.lol/issues).

1. Fork the repo and create a branch from `main`.
2. Run `npm install`, then `npm run lint` and `npm test` before opening a PR.
3. Keep the site dependency-free at runtime; new front-end code should be vanilla HTML, CSS, or JavaScript that satisfies the existing CSP.
4. Run `npm run stamp` if you change `style.css`, `script.js`, or an icon so cache-busting hashes stay current.

## SEO and sharing

- Canonical URL, Open Graph, Twitter Card, and JSON-LD `WebSite`/`WebPage` metadata all point at `https://yeshello.lol/`.
- `robots.txt` allows search engines, blocks AI-training and aggressive SEO crawlers, and references `sitemap.xml`.
- `404.html` is marked `noindex`; `manifest.json` and the icon set make the page installable as a PWA.

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.

## Creator

Created by **[Manaiakalani](https://github.com/Manaiakalani)** © 2025

## Contributors

<a href="https://github.com/Manaiakalani/yeshello.lol/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Manaiakalani/yeshello.lol" alt="Contributors" />
</a>
