#!/usr/bin/env node
/*
 * Static build for skov.am — no dependencies.
 *   node scripts/build.js
 * Renders src/index.html once per language (hy at "/", ru at "/ru/", en at "/en/"),
 * plus public/404.html, public/sitemap.xml and public/robots.txt.
 * The generated files are committed: DigitalOcean serves public/ as-is.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, "public");
const SITE = "https://skov.am";
const T = require(path.join(SRC, "i18n.js"));

const LANGS = [
  { code: "hy", path: "/", label: "ՀԱՅ" },
  { code: "ru", path: "/ru/", label: "РУС" },
  { code: "en", path: "/en/", label: "ENG" },
];
const DEFAULT = "hy";
const RANGE_COUNT = 14;
const GEO = { lat: 40.1485661, lng: 44.4792927 };
const PHONES = ["+374 10 464664", "+374 94 150260", "+374 77 150290"];
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tel = (p) => "tel:" + p.replace(/\s+/g, "");

function t(lang, key) {
  const v = T[lang][key];
  if (v === undefined) throw new Error(`Missing text "${key}" for ${lang}`);
  return v;
}

function alternates(indent) {
  return LANGS.map((l) => `${indent}<link rel="alternate" hreflang="${l.code}" href="${SITE}${l.path}">`)
    .concat(`${indent}<link rel="alternate" hreflang="x-default" href="${SITE}/">`).join("\n");
}

function jsonLd(lang, url) {
  const addr = {
    "@type": "PostalAddress",
    streetAddress: { hy: "Մանանդյան 31/6", ru: "ул. Манандяна 31/6", en: "31/6 Manandyan St" }[lang],
    addressLocality: { hy: "Երևան", ru: "Ереван", en: "Yerevan" }[lang],
    postalCode: "0046",
    addressCountry: "AM",
  };
  const graph = [
    {
      "@type": "LocalBusiness",
      "@id": `${SITE}/#business`,
      name: "SKOV",
      alternateName: ["SKOV Armenia", "SKOV Հայաստան", "SKOV Армения"],
      description: t(lang, "meta.description"),
      url: `${SITE}/`,
      logo: `${SITE}/assets/img/icon-512.png`,
      image: `${SITE}/assets/img/og-image.jpg`,
      telephone: PHONES[0],
      email: "k.kharatyan@skov.am",
      address: addr,
      geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${GEO.lat},${GEO.lng}`,
      openingHoursSpecification: [{
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "19:00",
      }],
      areaServed: { "@type": "Country", name: "Armenia" },
      brand: { "@type": "Brand", name: "SKOV", url: "https://www.skov.com/" },
      sameAs: ["https://www.skov.com/"],
      knowsAbout: [
        "Livestock ventilation", "Climate control", "Poultry house ventilation",
        "Pig house ventilation", "Dairy barn ventilation", "Insect farming climate",
        "Production control", "Air cleaning",
      ],
      contactPoint: [
        { "@type": "ContactPoint", contactType: "sales", email: "k.kharatyan@skov.am",
          telephone: PHONES, areaServed: "AM", availableLanguage: ["hy", "ru", "en"],
          hoursAvailable: { "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "19:00" } },
        { "@type": "ContactPoint", contactType: "technical support", email: "technicalsupport@skov.am",
          areaServed: "AM", availableLanguage: ["hy", "ru", "en"] },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: `${SITE}/`,
      name: "SKOV Armenia",
      inLanguage: LANGS.map((l) => l.code),
      publisher: { "@id": `${SITE}/#business` },
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: t(lang, "meta.title"),
      description: t(lang, "meta.description"),
      inLanguage: lang,
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@id": `${SITE}/#business` },
      primaryImageOfPage: `${SITE}/assets/img/og-image.jpg`,
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2)
    .replace(/</g, "\\u003c");
}

function head(lang, url) {
  const i = "  ";
  const title = esc(t(lang, "meta.title"));
  const desc = esc(t(lang, "meta.description"));
  const others = LANGS.filter((l) => l.code !== lang).map((l) => `${i}<meta property="og:locale:alternate" content="${t(l.code, "meta.locale")}">`).join("\n");
  return [
    `${i}<meta charset="utf-8">`,
    `${i}<meta name="viewport" content="width=device-width, initial-scale=1">`,
    `${i}<title>${title}</title>`,
    `${i}<meta name="description" content="${desc}">`,
    `${i}<meta name="robots" content="index, follow, max-image-preview:large">`,
    `${i}<meta name="theme-color" content="#003c65">`,
    `${i}<link rel="canonical" href="${url}">`,
    alternates(i),
    ``,
    `${i}<!-- Location -->`,
    `${i}<meta name="geo.region" content="AM-ER">`,
    `${i}<meta name="geo.placename" content="${esc(t(lang, "geo.placename"))}">`,
    `${i}<meta name="geo.position" content="${GEO.lat};${GEO.lng}">`,
    `${i}<meta name="ICBM" content="${GEO.lat}, ${GEO.lng}">`,
    ``,
    `${i}<!-- Social sharing -->`,
    `${i}<meta property="og:type" content="website">`,
    `${i}<meta property="og:site_name" content="SKOV Armenia">`,
    `${i}<meta property="og:title" content="${esc(t(lang, "meta.ogTitle"))}">`,
    `${i}<meta property="og:description" content="${desc}">`,
    `${i}<meta property="og:url" content="${url}">`,
    `${i}<meta property="og:locale" content="${t(lang, "meta.locale")}">`,
    others,
    `${i}<meta property="og:image" content="${SITE}/assets/img/og-image.jpg">`,
    `${i}<meta property="og:image:width" content="1200">`,
    `${i}<meta property="og:image:height" content="630">`,
    `${i}<meta property="og:image:alt" content="SKOV — Climate for Growth">`,
    `${i}<meta name="twitter:card" content="summary_large_image">`,
    `${i}<meta name="twitter:title" content="${esc(t(lang, "meta.ogTitle"))}">`,
    `${i}<meta name="twitter:description" content="${desc}">`,
    `${i}<meta name="twitter:image" content="${SITE}/assets/img/og-image.jpg">`,
    ``,
    `${i}<!-- Icons -->`,
    `${i}<link rel="icon" href="/favicon.ico" sizes="32x32">`,
    `${i}<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `${i}<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    `${i}<link rel="manifest" href="/site.webmanifest">`,
    ``,
    `${i}<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `${i}<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `${i}<link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;800&family=Noto+Sans+Armenian:wght@400;600;800&display=swap" rel="stylesheet">`,
    `${i}<link rel="preload" as="image" href="/assets/img/hero-farm.webp" fetchpriority="high">`,
    `${i}<link rel="stylesheet" href="/assets/css/style.css">`,
    ``,
    `${i}<script type="application/ld+json">`,
    jsonLd(lang, url),
    `${i}</script>`,
  ].join("\n");
}

function langSwitch(lang) {
  const i = "        ";
  const links = LANGS.map((l) => {
    const cur = l.code === lang ? ' aria-current="page"' : "";
    return `${i}  <a href="${l.path}" hreflang="${l.code}" lang="${l.code}" data-lang="${l.code}" title="${esc(t(l.code, "lang.name"))}"${cur}>${l.label}</a>`;
  }).join("\n");
  return `${i}<nav class="lang-switch" aria-label="${esc(t(lang, "a11y.lang"))}">\n${links}\n${i}</nav>`;
}

function range(lang) {
  const i = "        ";
  const items = [];
  for (let n = 1; n <= RANGE_COUNT; n++) {
    items.push(`${i}  <li><a href="${esc(t(lang, `link.range.${n}`))}" target="_blank" rel="noopener">${esc(t(lang, `range.${n}`))}</a></li>`);
  }
  return `${i}<ul class="range-list">\n${items.join("\n")}\n${i}</ul>`;
}

function render(tpl, lang, vars) {
  let html = tpl.replace(/<!--\s*TEMPLATE[\s\S]*?-->\n/, "");
  for (const [k, v] of Object.entries(vars)) html = html.split(`{{${k}}}`).join(v);
  html = html.replace(/\{\{t:([\w.]+)\}\}/g, (_, key) => {
    const v = t(lang, key);
    return esc(v);
  });
  const left = html.match(/\{\{[^}]*\}\}/);
  if (left) throw new Error(`Unrendered placeholder ${left[0]} (${lang})`);
  return html;
}

function write(rel, content) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log("  wrote public/" + rel);
}

// ---- pages ----
const pageTpl = fs.readFileSync(path.join(SRC, "index.html"), "utf8");
for (const l of LANGS) {
  const url = SITE + l.path;
  const html = render(pageTpl, l.code, {
    lang: l.code,
    head: head(l.code, url),
    home: l.path,
    langSwitch: langSwitch(l.code),
    range: range(l.code),
    year: String(new Date().getFullYear()),
  });
  write(path.join(l.path.slice(1), "index.html"), html);
}

// ---- 404 ----
const nfTpl = fs.readFileSync(path.join(SRC, "404.html"), "utf8");
const nfLinks = LANGS.map((l) =>
  `        <a class="btn ${l.code === DEFAULT ? "btn--primary" : "btn--outline"}" href="${l.path}" lang="${l.code}">${esc(t(l.code, "404.back"))}</a>`).join("\n");
const nfText = LANGS.map((l) =>
  l.code === DEFAULT
    ? `        <p lang="${l.code}">${esc(t(l.code, "404.text"))}</p>`
    : `        <p lang="${l.code}" class="notfound-alt">${esc(t(l.code, "404.title"))}. ${esc(t(l.code, "404.text"))}</p>`).join("\n");
write("404.html", nfTpl.replace(/<!--\s*TEMPLATE[\s\S]*?-->\n/, "")
  .split("{{title}}").join(esc(t(DEFAULT, "404.title")))
  .split("{{text}}").join(nfText)
  .split("{{links}}").join(nfLinks));

// ---- sitemap.xml ----
const alt = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${SITE}${l.path}"/>`)
  .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`).join("\n");
const urls = LANGS.map((l) => `  <url>
    <loc>${SITE}${l.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${l.code === DEFAULT ? "1.0" : "0.9"}</priority>
${alt}
  </url>`).join("\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`);

// ---- robots.txt ----
write("robots.txt", `# skov.am
User-agent: *
Allow: /

User-agent: Yandex
Allow: /
Clean-param: lang /

Sitemap: ${SITE}/sitemap.xml
`);

console.log("Done.");
