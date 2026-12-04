(function () {
  "use strict";

  var PATHS = { hy: "/", ru: "/ru/", en: "/en/" };
  var STORAGE_KEY = "skov.lang";
  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- Language ----------
     Each language is a separate static page (/, /ru/, /en/) so search engines index all three.
     - Old links with ?lang=xx are sent to the matching page.
     - A visitor who picked RU or EN before is sent there when they open "/" again
       (never for search-engine bots: they do not keep localStorage). */
  function get() { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(STORAGE_KEY, v); } catch (e) { /* ignore */ } }

  var wanted = (new URLSearchParams(window.location.search).get("lang") || "").toLowerCase();
  if (PATHS[wanted]) {
    set(wanted);
    if (PATHS[wanted] !== window.location.pathname) {
      window.location.replace(PATHS[wanted] + window.location.hash);
      return;
    }
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
  } else if (window.location.pathname === "/" && PATHS[get()] && get() !== "hy" && !document.referrer.startsWith(window.location.origin)) {
    window.location.replace(PATHS[get()] + window.location.hash);
    return;
  }

  document.querySelectorAll(".lang-switch a[data-lang]").forEach(function (a) {
    a.addEventListener("click", function () { set(a.getAttribute("data-lang")); });
  });

  /* ---------- Mobile navigation ---------- */
  var header = document.querySelector(".site-header");
  var nav = document.getElementById("primary-nav");
  var toggle = document.querySelector(".nav-toggle");

  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", function (e) {
    if (header && !header.contains(e.target)) setMenu(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 900) setMenu(false);
  });

  /* ---------- Header shadow + active section ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var links = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var current = null;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) current = entry.target.id;
      });
      links.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + current);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    ".section-head, .prose, .about-side, .mission, .solution, .product, .why-item, .contact-card"
  );
  if ("IntersectionObserver" in window) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          reveal.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach(function (el) { el.classList.add("reveal"); reveal.observe(el); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
