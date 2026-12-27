"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Name in the nav types out, holds, erases and repeats */
  const typeEl = $(".type");
  if (typeEl && !reduce) {
    const full = typeEl.dataset.text;
    let n = 0, dir = 1;
    typeEl.textContent = "";
    typeEl.classList.add("on");
    const tick = () => {
      n += dir;
      typeEl.textContent = full.slice(0, n);
      let wait = dir > 0 ? 95 : 45;
      if (n === full.length) { dir = -1; wait = 2400; }
      else if (n === 0) { dir = 1; wait = 600; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 400);
  }

  /* Mobile menu */
  const nav = $("#nav"), btn = $("#nav-btn"), btnImg = $("#nav-btn-img");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btnImg.src = open ? "img/icons/close.svg" : "img/icons/open.svg";
    document.body.classList.toggle("lock", open);
  };
  btn.onclick = () => setMenu(!nav.classList.contains("open"));
  $$(".nav-list a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* Header shadow */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("stuck", scrollY > 20);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  /* Active nav link */
  const links = $$(".nav-link");
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* Scroll reveal */
  const rv = $$(".rv");
  if (reduce) rv.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    rv.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 100 + "ms"; io.observe(el); });
  }

  /* Work filter with fade */
  const cards = $$("#grid > [data-k]");
  $$(".f").forEach((b) => b.addEventListener("click", () => {
    $$(".f").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    cards.forEach((c) => {
      const show = b.dataset.k === "all" || c.dataset.k === b.dataset.k;
      c.style.transitionDelay = "0ms";
      c.classList.add("in", "fade");
      setTimeout(() => {
        c.hidden = !show;
        if (show) requestAnimationFrame(() => c.classList.remove("fade"));
      }, reduce ? 0 : 220);
    });
  }));

  /* Skills links can jump straight to a filtered view of the work */
  $$("[data-filter]").forEach((a) => a.addEventListener("click", () => {
    const b = $(`.f[data-k="${a.dataset.filter}"]`);
    if (b) b.click();
  }));

  if (reduce) return;

  /* Work cards play like a short screen recording while they are in view */
  const player = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("play", e.isIntersecting)), { threshold: 0.55 });
  $$(".card").forEach((c) => player.observe(c));

  /* Card tilt (mouse only) */
  if (finePointer) {
    $$(".tilt").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(800px) rotateX(${-y * 10}deg) rotateY(${x * 12}deg) translateZ(8px)`;
      });
      c.addEventListener("pointerleave", () => (c.style.transform = ""));
    });
  }

  /* Hero 3D parallax: mouse or touch drag, gentle idle sway, tilts back on scroll */
  const scene = $("#scene"), stage = $("#stage");
  let tx = 0, ty = 0, cx = 0, cy = 0, last = -9999, visible = true;
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(stage);
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    ty = ((e.clientX - r.left) / r.width - 0.5) * 30;
    tx = -((e.clientY - r.top) / r.height - 0.5) * 20;
    last = performance.now();
  });
  stage.addEventListener("pointerleave", () => { tx = 0; ty = 0; });
  (function loop(t) {
    if (visible) {
      const sp = Math.min(scrollY / innerHeight, 1);
      if (t - last > 2500) { ty = Math.sin(t / 1400) * 9; tx = Math.cos(t / 1900) * 4; }
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      scene.style.transform = `translateY(${-sp * 50}px) rotateX(${cx + sp * 16}deg) rotateY(${cy}deg)`;
    }
    requestAnimationFrame(loop);
  })(0);
});