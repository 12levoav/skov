#!/usr/bin/env node
/*
 * Tells Bing, Yandex and other IndexNow search engines that skov.am pages changed,
 * so they re-crawl right away instead of waiting.
 *   node scripts/indexnow.js           submit every URL in public/sitemap.xml
 *   node scripts/indexnow.js --wait    first wait until the live site serves the
 *                                      local public/ files (used after a deploy)
 * The key is public by design: search engines check it at https://skov.am/<key>.txt
 */
"use strict";
const fs = require("fs");
const path = require("path");

const SITE = "https://skov.am";
const KEY = "e360968a658a40e1d8fef4e97796f013";
const OUT = path.resolve(__dirname, "..", "public");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const sitemap = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

function localFile(url) {
  const p = new URL(url).pathname;
  return path.join(OUT, p.endsWith("/") ? p + "index.html" : p);
}

// DigitalOcean serves the site through Cloudflare, which rewrites mailto: links
// (email obfuscation) and may inject its decoder script, so ignore those parts.
function normalize(html) {
  return html
    .replace(/<script[^>]*cdn-cgi[^>]*><\/script>/g, "")
    .replace(/href="(?:mailto:|\/cdn-cgi\/l\/email-protection#)[^"]*"/g, 'href="EMAIL"')
    .replace(/<a [^>]*class="__cf_email__"[^>]*>[^<]*<\/a>/g, "EMAIL");
}

async function isLive(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return false;
  return normalize(await res.text()) === normalize(fs.readFileSync(localFile(url), "utf8"));
}

async function waitForDeploy() {
  const checks = urls.concat(`${SITE}/${KEY}.txt`);
  const deadline = Date.now() + 15 * 60 * 1000;
  while (Date.now() < deadline) {
    const results = await Promise.all(checks.map((u) => isLive(u).catch(() => false)));
    if (results.every(Boolean)) { console.log("Live site matches public/."); return; }
    console.log("Waiting for deploy…");
    await sleep(20000);
  }
  throw new Error("Live site did not match public/ within 15 minutes");
}

(async () => {
  if (process.argv.includes("--wait")) await waitForDeploy();
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: "skov.am", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: HTTP ${res.status} for ${urls.length} URLs`);
  urls.forEach((u) => console.log("  " + u));
  if (res.status !== 200 && res.status !== 202) {
    console.error(await res.text());
    process.exit(1);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
