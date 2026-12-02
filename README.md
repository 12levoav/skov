# skov.am

Landing page for **skov.am** — a static, dependency-free site in three languages (English, Armenian, Russian).

- Content is taken from [www.skov.com](https://www.skov.com/en/) (the RU text uses SKOV's own Russian edition; HY is a translation of the same text).
- Local contact details: 31/6 Manandyan, Yerevan, 0036, Armenia · +374 10 464664, +374 94 150260, +374 77 150290 · k.kharatyan@skov.am (contact), technicalsupport@skov.am (support)
- Brand colours: navy `#003C65`, cyan `#00ADEE`, green `#009640`.

## Structure

```
public/                 ← everything that is served
  index.html            ← the landing page
  404.html
  favicon.svg, robots.txt, sitemap.xml
  assets/css/style.css
  assets/js/i18n.js     ← all texts, EN / HY / RU
  assets/js/main.js     ← language switch, mobile menu, scroll effects
  assets/img/           ← SKOV logo and images
.do/app.yaml            ← DigitalOcean App Platform spec
```

### Editing texts

All copy lives in `public/assets/js/i18n.js`. Every element in `index.html` with `data-i18n="key"` is filled from that file.
The language is picked from `?lang=hy|ru|en`, then the visitor's last choice, then the browser language (default English).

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
