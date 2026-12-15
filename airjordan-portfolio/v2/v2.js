/* Air Jordan 1 Low · v2. Sem dependências: um laço de rAF lê o scroll e move cada cena. */
(() => {
  "use strict";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* cursor */
  const cursor = document.querySelector(".cursor");
  if (cursor && window.matchMedia("(hover: hover)").matches) {
    const dot = cursor.querySelector(".cursor__dot"), ring = cursor.querySelector(".cursor__ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`; });
    const loop = () => { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`; requestAnimationFrame(loop); };
    loop();
    document.querySelectorAll("a, .drop__list li").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* hero: luz vermelha e inclinação do tênis seguem o mouse */
  const hero = document.querySelector(".hero");
  const tilt = document.querySelector(".hero__tilt");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    hero.style.setProperty("--mx", `${x * 100}%`); hero.style.setProperty("--my", `${y * 100}%`);
    if (!reduz) { tilt.style.setProperty("--ry", `${(x - .5) * 16}deg`); tilt.style.setProperty("--rx", `${(.5 - y) * 10}deg`); }
  });
  hero.addEventListener("pointerleave", () => { tilt.style.setProperty("--ry", "0deg"); tilt.style.setProperty("--rx", "0deg"); });

  /* manifesto: quebra a frase em palavras, cada uma acende com o scroll */
  const big = document.querySelector("[data-words]");
  const words = [];
  const quebra = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s); words.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) quebra(n);
    });
  };
  quebra(big);
  const mani = document.querySelector(".manifesto");
  const maniSticky = mani.querySelector(".manifesto__sticky");

  /* colorways */
  const cwSec = document.querySelector(".colorways");
  const layers = [...cwSec.querySelectorAll(".cw")];
  const bar = cwSec.querySelector(".colorways__bar");
  const temas = [
    { nome: "is-light", bar: "#0A0A0A" },
    { nome: "", bar: "#ffffff" },
    { nome: "is-red", bar: "#ffffff" },
  ];
  const navLinks = [...document.querySelectorAll(".nav__links a[data-go]")];
  navLinks.forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    const i = +a.dataset.go, total = cwSec.offsetHeight - innerHeight;
    scrollTo({ top: cwSec.offsetTop + total * ((i + .08) / 3), behavior: "smooth" });
  }));

  /* faixas: duplica os itens até cada metade passar da largura da tela (número par de cópias, emenda sem pulo) */
  document.querySelectorAll(".strip__track").forEach((tr) => {
    const orig = [...tr.children];
    let copias = 1;
    while (tr.scrollWidth < innerWidth * 2.2 || copias % 2) { orig.forEach((c) => tr.appendChild(c.cloneNode(true))); copias++; }
    tr.style.setProperty("--dur", `${Math.round(tr.scrollWidth / 90)}s`);
  });

  /* drop: contagem para a próxima data */
  const items = [...document.querySelectorAll(".drop__list li")];
  const dig = { d: document.querySelector("[data-d]"), h: document.querySelector("[data-h]"), m: document.querySelector("[data-m]"), s: document.querySelector("[data-s]") };
  const nomeProx = document.querySelector("[data-next-name]");
  const pad = (n) => String(n).padStart(2, "0");
  const conta = () => {
    const agora = Date.now();
    const prox = items.find((li) => new Date(li.dataset.when).getTime() > agora) || items[items.length - 1];
    items.forEach((li) => li.classList.toggle("is-next", li === prox));
    nomeProx.textContent = prox.dataset.name;
    let t = Math.max(0, new Date(prox.dataset.when).getTime() - agora) / 1000;
    const d = Math.floor(t / 86400); t -= d * 86400;
    const h = Math.floor(t / 3600); t -= h * 3600;
    const m = Math.floor(t / 60); const s = Math.floor(t - m * 60);
    dig.d.textContent = pad(d); dig.h.textContent = pad(h); dig.m.textContent = pad(m); dig.s.textContent = pad(s);
  };
  conta(); setInterval(conta, 1000);

  /* laço do scroll */
  let tema = null;
  const frame = () => {
    const vh = innerHeight;

    /* manifesto */
    const mr = mani.getBoundingClientRect();
    const mp = clamp(-mr.top / (mani.offsetHeight - vh));
    const abre = ease(smooth(0, .45, mp));
    maniSticky.style.setProperty("--ci", `${(1 - abre) * 26}%`);
    maniSticky.style.setProperty("--cx", `${(1 - abre) * 34}%`);
    maniSticky.style.setProperty("--cr", `${(1 - abre) * 28}px`);
    maniSticky.style.setProperty("--ps", `${1.25 - abre * .25}`);
    maniSticky.style.setProperty("--so", `${abre}`);
    const wp = smooth(.18, .82, mp);
    words.forEach((w, i) => w.style.setProperty("--o", `${.12 + .88 * clamp(wp * (words.length + 2) - i)}`));
    maniSticky.style.setProperty("--lo", `${smooth(.8, .95, mp)}`);

    /* colorways: 3 trechos; a onda de cor abre do centro do tênis entre um trecho e outro */
    const cr = cwSec.getBoundingClientRect();
    const total = cwSec.offsetHeight - vh;
    const p = clamp(-cr.top / total);
    const W = .05;
    layers.forEach((L, i) => {
      if (i > 0) {
        const r = ease(smooth(i / 3 - W, i / 3 + W, p));
        L.style.setProperty("--r", `${r * 150}%`);
        L.style.visibility = r > 0 ? "visible" : "hidden";
      }
      const local = clamp((p - i / 3) * 3);
      const imgs = L.querySelectorAll(".cw__shoe img");
      const idx = Math.min(imgs.length - 1, Math.floor(clamp((local - .06) / .9) * imgs.length));
      imgs.forEach((im, k) => im.classList.toggle("is-on", k === idx));
      L.querySelector(".cw__name").style.setProperty("--tx", `${(.5 - local) * 18}vw`);
    });
    const atual = Math.min(2, Math.floor(p * 3 + (p >= 1 ? -1e-6 : 0)));
    bar.style.setProperty("--p", `${p}`);
    bar.style.setProperty("--bar", temas[atual].bar);

    /* tema da nav: depende do que está atrás dela */
    let novo = "";
    if (cr.top <= 40 && cr.bottom > 40) novo = temas[atual].nome;
    if (novo !== tema) {
      document.body.classList.remove("is-light", "is-red");
      if (novo) document.body.classList.add(novo);
      tema = novo;
    }
    navLinks.forEach((a, i) => a.classList.toggle("is-on", cr.top <= 40 && cr.bottom > 40 && i === atual));
  };
  let pend = false;
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; frame(); }); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir, { passive: true });
  frame();
})();
