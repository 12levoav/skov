# skov.am

Landing page for **skov.am** — a static, dependency-free site in three languages (Armenian, Russian, English).

- Content is taken from [www.skov.com](https://www.skov.com/en/) (the RU text uses SKOV's own Russian edition; HY is a translation of the same text).
- Local contact details: 31/6 Manandyan, Yerevan, 0046, Armenia · Mon–Fri 9:00–19:00, Sat 10:00–15:00 · +374 10 464664, +374 94 150260, +374 77 150290 · k.kharatyan@skov.am (contact), technicalsupport@skov.am (support)
- Brand colours: navy `#003C65`, cyan `#00ADEE`, green `#009640`.

## Structure

```
src/                    ← edit these
  index.html            ← page template ({{t:key}} = text from i18n.js)
  i18n.js               ← all texts, HY / RU / EN, plus SEO titles and descriptions
  404.html              ← 404 template
scripts/build.js        ← renders src/ into public/ (Node 18+, no dependencies)
public/                 ← everything that is served (generated pages are committed)
  index.html            ← Armenian  → https://skov.am/
  ru/index.html         ← Russian   → https://skov.am/ru/
  en/index.html         ← English   → https://skov.am/en/
  404.html, sitemap.xml, robots.txt   ← generated
  favicon.*, apple-touch-icon.png, site.webmanifest
  assets/css/style.css
  assets/js/main.js     ← mobile menu, scroll effects, old ?lang= links
  assets/img/           ← SKOV logo, images, og-image.jpg (link-preview image)
.do/app.yaml            ← DigitalOcean App Platform spec
```

### Editing texts

1. Change the text in `src/i18n.js` (or the layout in `src/index.html`).
2. Run `node scripts/build.js`.
3. Commit `src/` **and** `public/`, then push — DigitalOcean redeploys `public/` automatically.

### SEO

Each language is a separate static page, so Google and Yandex index all three. Every page has its own
title, description, canonical URL, `hreflang` links (hy / ru / en, `x-default` → Armenian),
Open Graph and Twitter tags, geo meta tags (Yerevan) and JSON-LD (`LocalBusiness`, `WebSite`, `WebPage`).
`sitemap.xml` lists all three pages with their language versions; `robots.txt` points to it.

Bing and Yandex are notified of every change through [IndexNow](https://www.indexnow.org/):
the GitHub Action `.github/workflows/indexnow.yml` waits for the DigitalOcean deploy, then runs
`node scripts/indexnow.js`. The key file `public/e360968a658a40e1d8fef4e97796f013.txt` must stay in place.

After deploying, submit `https://skov.am/sitemap.xml` in
[Google Search Console](https://search.google.com/search-console) and
[Yandex Webmaster](https://webmaster.yandex.ru/) (both done), and in Bing Webmaster Tools.

### Run locally

```bash
python3 -m http.server 8080 --directory public
```

Then open http://localhost:8080.

## Deploy to DigitalOcean App Platform

The site is deployed as a **Static Site** component (free tier). Every push to `main` redeploys automatically.

**Option A — dashboard**

1. DigitalOcean → **Apps** → **Create App** → **GitHub** → repository `12levoav/skov`, branch `main` (grant the DigitalOcean GitHub app access to this repo if asked).
2. Source directory: `public`. It is detected as a Static Site; no build command is needed.
3. Region: Frankfurt. Create the app — it is live at `https://skov-am-xxxxx.ondigitalocean.app`.

**Option B — CLI**

```bash
doctl apps create --spec .do/app.yaml
```

### Connecting the domain (once the registrar approves skov.am)

1. In the app → **Settings → Domains**, `skov.am` and `www.skov.am` are already listed by the spec (or add them, choosing *"We manage your domain"*).
2. At the domain registrar, set the nameservers to:
   - `ns1.digitalocean.com`
   - `ns2.digitalocean.com`
   - `ns3.digitalocean.com`
3. After DNS propagates, DigitalOcean issues the HTTPS certificate automatically.

> Email: changing the nameservers moves all DNS to DigitalOcean. If `technicalsupport@skov.am` is hosted with a mail provider, add its MX/SPF/DKIM records in DigitalOcean → Networking → Domains → `skov.am`.
