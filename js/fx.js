/* Efectos visuales de prod.h4nn: árbol neuronal animado, título, cursor, tarjetas e imagen. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Título letra por letra ---------- */
  const title = $("#heroTitle");
  if (title) {
    const text = title.textContent.trim();
    title.setAttribute("aria-label", text);
    title.innerHTML = [...text].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join("");
    setTimeout(() => title.classList.add("ready"), 150 + text.length * 55 + 900);
  }

  /* ---------- Cinta de texto ---------- */
  const marquee = $("#marquee");
  if (marquee) {
    const words = ["Beats", "Mix", "Master", "Plugins", "Sesiones virtuales", window.SITE_CONFIG.artistName];
    const one = words.map((w) => `<span>${w}</span><span class="sep">✦</span>`).join("");
    marquee.innerHTML = one + one + one + one;
  }

  /* ---------- Barra de progreso y luz del cursor ---------- */
  const progress = $("#progress");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const spot = $("#spotlight");
  if (fine && !reduced && spot) {
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty;
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; spot.classList.add("on"); }, { passive: true });
    document.addEventListener("pointerleave", () => spot.classList.remove("on"));
    (function follow() {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      spot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- Luz interna de las tarjetas ---------- */
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest && e.target.closest(".card, .pay-card, .step");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------- Inclinación 3D de la imagen ---------- */
  const frame = $("#mindFrame");
  if (frame && fine && !reduced) {
    const wrap = frame.parentElement;
    wrap.addEventListener("pointermove", (e) => {
      const r = frame.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty("--ry", `${(px * 10).toFixed(2)}deg`);
      frame.style.setProperty("--rx", `${(-py * 10).toFixed(2)}deg`);
    });
    wrap.addEventListener("pointerleave", () => {
      frame.style.setProperty("--ry", "0deg");
      frame.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- Árbol neuronal del hero ---------- */
  const canvas = $("#heroCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1, tree = null, specks = [];
  let mouseX = 0.5, start = performance.now(), running = true;
  const GROW = 5.5; // segundos que tarda en crecer

  // Generador pseudoaleatorio con semilla para que el árbol sea estable al redimensionar
  function rng(seed) {
    return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  function build() {
    const rand = rng(7331);
    const maxDepth = W < 600 ? 8 : 10;
    function branch(depth, len, width, angle) {
      const node = { len, width, angle, depth, kids: [], phase: rand() * Math.PI * 2 };
      if (depth < maxDepth) {
        const n = depth < 2 ? 2 : rand() < 0.22 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const spread = 0.28 + rand() * 0.42;
          const dir = n === 3 ? (i - 1) : (i === 0 ? -1 : 1);
          node.kids.push(branch(depth + 1, len * (0.7 + rand() * 0.14), width * 0.68, dir * spread + (rand() - 0.5) * 0.25));
        }
      }
      return node;
    }
    tree = { root: branch(0, H * 0.2, W < 600 ? 5 : 8, 0), maxDepth };
    specks = Array.from({ length: W < 600 ? 22 : 45 }, () => ({
      x: rand() * W, y: rand() * H, r: 0.4 + rand() * 1.4, v: 6 + rand() * 14, a: 0.15 + rand() * 0.45, p: rand() * 6.28, c: rand() < 0.35
    }));
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
    if (reduced) draw(performance.now() + GROW * 1000);
  }

  function drawBranch(node, x, y, ang, grown, t) {
    const progress = Math.max(0, Math.min(1, grown - node.depth));
    if (progress <= 0) return;
    const sway = Math.sin(t * 0.55 + node.phase) * 0.012 * node.depth + (mouseX - 0.5) * 0.035 * node.depth / tree.maxDepth;
    const a = ang + node.angle + sway;
    const len = node.len * progress;
    const x2 = x + Math.sin(a) * len;
    const y2 = y - Math.cos(a) * len;
    const k = 1 - node.depth / (tree.maxDepth + 1);
    const m = node.depth / tree.maxDepth; // 0 = tronco blanco, 1 = puntas de color
    ctx.strokeStyle = `rgba(${Math.round(255 - 98 * m)},${Math.round(255 - 163 * m)},255,${(0.12 + 0.45 * k).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.35, node.width);
    ctx.shadowBlur = node.depth < 3 ? 14 : 0;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    // Pulso de luz que recorre las ramas cuando ya creció
    if (progress === 1 && node.depth >= 3) {
      const pulse = (Math.sin(t * 1.4 - node.depth * 0.9 + node.phase) + 1) / 2;
      if (pulse > 0.93) {
        ctx.fillStyle = `rgba(190,150,255,${((pulse - 0.93) * 12).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x2, y2, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (progress === 1) node.kids.forEach((kid) => drawBranch(kid, x2, y2, a, grown, t));
  }

  function draw(now) {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(157,92,255,.8)";
    const grown = (Math.min(t, GROW) / GROW) * (tree.maxDepth + 1);
    drawBranch(tree.root, W / 2, H + 4, 0, grown, t);
    ctx.shadowBlur = 0;
    specks.forEach((s) => {
      const y = ((s.y - t * s.v) % H + H) % H;
      ctx.fillStyle = `rgba(${s.c ? "170,120,255" : "255,255,255"},${(s.a * (0.6 + 0.4 * Math.sin(t + s.p))).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, Math.PI * 2); ctx.fill();
    });
  }

  function loop(now) {
    if (running) draw(now);
    requestAnimationFrame(loop);
  }

  addEventListener("resize", () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  addEventListener("pointermove", (e) => { mouseX = e.clientX / innerWidth; }, { passive: true });
  new IntersectionObserver(([en]) => { running = en.isIntersecting; }).observe(canvas);
  resize();
  if (!reduced) requestAnimationFrame(loop);
})();
