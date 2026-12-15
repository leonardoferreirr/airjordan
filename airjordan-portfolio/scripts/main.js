/* ═══════════════════════════════════════════════════════════════
   AIR JORDAN 1 LOW · DROPS — orquestração premium
   ═══════════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  /* ─────────────────────────────────────────────
     0. LOADING SCREEN — esconde após 1.5s
     ───────────────────────────────────────────── */
  // antes esperava o site inteiro baixar e ainda segurava 1,5 s: no celular a primeira tela demorava 6 s para aparecer
  const loader = document.getElementById("loader");
  const fechaLoader = () => loader && loader.classList.add("is-done");
  setTimeout(fechaLoader, 750);

  /* ─────────────────────────────────────────────
     1. CURSOR CUSTOM — dot + ring trailing
     ───────────────────────────────────────────── */
  const cursor = document.querySelector(".cursor");
  const dot = document.querySelector(".cursor__dot");
  const ring = document.querySelector(".cursor__ring");

  if (cursor && window.matchMedia("(hover: hover)").matches) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    const animateRing = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    };
    animateRing();

    // hover state em elementos clicáveis
    document.querySelectorAll("a, button, .indicator a, .drop__schedule li, .catalog-card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ─────────────────────────────────────────────
     2. COUNT-UP nos stats do hero
     ───────────────────────────────────────────── */
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  // dispara após loading
  setTimeout(() => counters.forEach(animateCount), 950);

  /* ─────────────────────────────────────────────
     3. REVEAL · entrada cinematográfica das seções
     ───────────────────────────────────────────── */
  const revealEls = document.querySelectorAll(".reveal");
  // hero é visível desde o início
  document.querySelector(".hero")?.classList.add("is-visible");

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });

  revealEls.forEach((el) => {
    if (!el.classList.contains("hero")) revealObserver.observe(el);
  });

  /* ─────────────────────────────────────────────
     4. SCROLL-DRIVEN CROSSFADE nas spreads (5 fotos)
     ───────────────────────────────────────────── */
  const spreads = document.querySelectorAll(".spread");

  const updateShoeStacks = () => {
    spreads.forEach((spread) => {
      const rect = spread.getBoundingClientRect();
      const vh = window.innerHeight;
      const totalScrollable = spread.offsetHeight - vh;

      let progress = -rect.top / totalScrollable;
      progress = Math.max(0, Math.min(1, progress));

      const imgs = spread.querySelectorAll(".shoe__stack img");
      const total = imgs.length;
      const activeIdx = Math.min(total - 1, Math.floor(progress * total));

      imgs.forEach((img, i) => img.classList.toggle("is-active", i === activeIdx));

      const bar = spread.querySelector(".shoe__progress-bar");
      const counter = spread.querySelector(".shoe__counter-cur");
      if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
      if (counter) counter.textContent = String(activeIdx + 1).padStart(2, "0");
    });
  };

  /* ─────────────────────────────────────────────
     5. INDICATOR LATERAL · marca seção atual
     ───────────────────────────────────────────── */
  const indicatorLinks = document.querySelectorAll(".indicator a");
  const indicator = document.querySelector(".indicator");
  const lightSections = ["white"];

  const updateIndicator = () => {
    const center = window.innerHeight / 2;
    let currentId = "hero";
    document.querySelectorAll("section, article").forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= center && r.bottom >= center && sec.id) {
        currentId = sec.id;
      }
    });
    indicatorLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === currentId);
    });
    if (indicator) {
      indicator.classList.toggle("on-light", lightSections.includes(currentId));
    }
  };

  /* ─────────────────────────────────────────────
     6. NAV adapta light/dark conforme seção
     ───────────────────────────────────────────── */
  const nav = document.querySelector(".nav");
  const updateNav = () => {
    const center = window.innerHeight / 2;
    let inLight = false;
    document.querySelectorAll("section, article").forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= center && r.bottom >= center) {
        if (lightSections.includes(sec.id)) inLight = true;
      }
    });
    if (nav) nav.classList.toggle("is-light", inLight);
  };

  /* ─────────────────────────────────────────────
     7. rAF loop unificado pro scroll
     ───────────────────────────────────────────── */
  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateShoeStacks();
        updateNav();
        updateIndicator();
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateShoeStacks();
  updateNav();
  updateIndicator();

  /* ─────────────────────────────────────────────
     8. SMOOTH ANCHORS
     ───────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();
