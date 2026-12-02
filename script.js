/* =========================================================
   Casa Flora Natural · Descubrí lo real
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const app = $("#app");

  /* ---------------------------------------------------------
     DATOS · tomados de las etiquetas finales (porción 250 ml)
     --------------------------------------------------------- */
  const JUGOS = [
    { n: 1, line: "puro",  name: "Limón y menta", juice: "#e2d282", ing: "Limones exprimidos y menta fresca triturada.", kcal: 48, kj: 202, vdE: 2, carb: "12 g", vdC: 4, fib: "2,5 g", vdF: 10 },
    { n: 2, line: "puro",  name: "Naranja", juice: "#ebbe2c", ing: "Naranjas exprimidas.", kcal: 61, kj: 257, vdE: 3, carb: "14 g", vdC: 5, fib: "1,5 g", vdF: 6 },
    { n: 3, line: "puro",  name: "Frutilla", juice: "#af4152", ing: "Pulpa de frutilla.", kcal: 80, kj: 336, vdE: 4, carb: "17 g", vdC: 6, fib: "2,3 g", vdF: 9 },
    { n: 4, line: "puro",  name: "Sandía", juice: "#ca3d3d", ing: "Pulpa de sandía.", kcal: 80, kj: 336, vdE: 4, carb: "17 g", vdC: 6, fib: "2,3 g", vdF: 9 },
    { n: 5, line: "blend", name: "Manzana, apio, jengibre, acelga, pepino y limón", short: "Manzana · apio · acelga", juice: "#687137", ing: "Jugo de manzana, de pepino, apio, de acelga, limones exprimidos y jengibre en polvo.", kcal: 76, kj: 328, vdE: 4, carb: "12 g", vdC: 4, fib: "2,5 g", vdF: 10 },
    { n: 6, line: "blend", name: "Naranja, manzana, remolacha y menta", short: "Naranja · remolacha", juice: "#852844", ing: "Naranjas exprimidas, jugo de manzana y de remolacha, y menta triturada.", kcal: 80, kj: 336, vdE: 4, carb: "18 g", vdC: 6, fib: "2,2 g", vdF: 9 },
    { n: 7, line: "blend", name: "Naranja, zanahoria y jengibre", short: "Naranja · zanahoria", juice: "#da6b1f", ing: "Naranjas exprimidas, jugo de zanahoria y jengibre en polvo.", kcal: 100, kj: 420, vdE: 5, carb: "22 g", vdC: 7, fib: "1,6 g", vdF: 6 },
    { n: 8, line: "blend", name: "Naranja y frutilla", short: "Naranja · frutilla", juice: "#bf584f", ing: "Naranjas exprimidas y jugo de frutilla.", kcal: 100, kj: 420, vdE: 5, carb: "22 g", vdC: 7, fib: "1,6 g", vdF: 6 },
    { n: 9, line: "blend", name: "Maracuyá, cúrcuma, zanahoria y jengibre", short: "Maracuyá · cúrcuma", juice: "#e19908", ing: "Jugo de zanahoria, maracuyá, cúrcuma y jengibre en polvo.", kcal: 78, kj: 328, vdE: 4, carb: "18 g", vdC: 6, fib: "1,5 g", vdF: 6 },
  ];

  /* ---------------------------------------------------------
     HEADER: se esconde al bajar, vuelve al subir
     --------------------------------------------------------- */
  const topbar = $("#topbar");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    topbar.classList.toggle("is-scrolled", y > 20);
    topbar.classList.toggle("is-hidden", y > lastY && y > 300 && !menuOpen);
    lastY = y;
    parallax(y);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  /* parallax suave de las botellas del hero */
  const par = $$("[data-parallax]");
  function parallax(y) {
    if (reduce || y > 900) return;
    par.forEach(el => { el.style.transform = `translateY(${y * parseFloat(el.dataset.parallax)}px)`; });
  }

  /* ---------------------------------------------------------
     MENÚ con desplegables
     --------------------------------------------------------- */
  const burger = $("#burger");
  const menu = $("#menu");
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); }
    else { menu.classList.remove("is-open"); setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 600); }
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", () => setMenu(!menuOpen));
  $$(".menu__toggle").forEach(t => t.addEventListener("click", () => {
    const open = t.getAttribute("aria-expanded") === "true";
    $$(".menu__toggle").forEach(o => o.setAttribute("aria-expanded", "false"));
    t.setAttribute("aria-expanded", String(!open));
  }));

  /* enlaces con acciones extra (filtro, tarjeta, modo de mapa) */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    if (menuOpen) setMenu(false);
    if (a.dataset.filter) filterShelf(a.dataset.filter);
    if (a.dataset.map) setMapMode(a.dataset.map);
    if (a.dataset.card) setTimeout(() => goCard(+a.dataset.card), 500);
    if (a.hasAttribute("data-goto-buy")) setMapMode("comprar");
  });

  /* ---------------------------------------------------------
     REVEAL al hacer scroll
     --------------------------------------------------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: .18 });
  $$(".reveal, .timeline").forEach(el => io.observe(el));

  /* ---------------------------------------------------------
     AGITÁ · sedimento + camera shake
     --------------------------------------------------------- */
  const bottle = $("#liveBottle");
  const bitsBox = $("#bits");
  const notes = { settled: $(".note--settled"), mixed: $(".note--mixed") };
  const BITS = 46;
  const bits = [];
  for (let i = 0; i < BITS; i++) {
    const b = document.createElement("i");
    b.style.setProperty("--s", (2 + Math.random() * 4).toFixed(1) + "px");
    bitsBox.appendChild(b);
    bits.push(b);
  }
  // posiciones en % del contenedor: asentado = en el fondo; mezclado = por todo el líquido
  function placeBits(mode) {
    bits.forEach(b => {
      const x = 14 + Math.random() * 72;
      const y = mode === "settled" ? 87 + Math.random() * 10 : 22 + Math.random() * 74;
      b.style.setProperty("--x", x.toFixed(1) + "%");
      b.style.setProperty("--y", y.toFixed(1) + "%");
    });
  }
  placeBits("settled");

  let settleTimer;
  function shakeIt() {
    clearTimeout(settleTimer);
    bottle.dataset.state = "mixing";
    if (!reduce) {
      app.classList.remove("is-shaking"); void app.offsetWidth; app.classList.add("is-shaking");
    }
    if (navigator.vibrate) navigator.vibrate([40, 30, 60, 30, 40]);
    // varios "golpes" de partículas mientras se sacude
    let k = 0;
    const burst = setInterval(() => { placeBits("mixed"); if (++k > 4) clearInterval(burst); }, 160);
    setTimeout(() => {
      bottle.dataset.state = "mixed";
      app.classList.remove("is-shaking");
      notes.settled.classList.remove("is-on"); notes.mixed.classList.add("is-on");
      $("#shakeBtn").textContent = "Dejarlo reposar";
      settleTimer = setTimeout(settle, 7000);
    }, 950);
  }
  function settle() {
    clearTimeout(settleTimer);
    bottle.dataset.state = "settled";
    placeBits("settled");
    notes.mixed.classList.remove("is-on"); notes.settled.classList.add("is-on");
    $("#shakeBtn").textContent = "Agitá la botella";
  }
  bottle.addEventListener("click", shakeIt);
  $("#shakeBtn").addEventListener("click", () => bottle.dataset.state === "settled" ? shakeIt() : settle());

  /* sacudir el teléfono de verdad (iOS pide permiso) */
  const motionBtn = $("#motionBtn");
  let lastShake = 0;
  function onMotion(e) {
    const a = e.accelerationIncludingGravity || e.acceleration;
    if (!a) return;
    const f = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
    if (f > 38 && Date.now() - lastShake > 1500 && bottle.dataset.state === "settled") {
      lastShake = Date.now(); shakeIt();
    }
  }
  if ("DeviceMotionEvent" in window && matchMedia("(pointer: coarse)").matches) {
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      motionBtn.hidden = false;
      motionBtn.addEventListener("click", async () => {
        try {
          const p = await DeviceMotionEvent.requestPermission();
          if (p === "granted") { window.addEventListener("devicemotion", onMotion); motionBtn.textContent = "Ahora sacudí el teléfono"; motionBtn.disabled = true; }
        } catch (_) { motionBtn.hidden = true; }
      });
    } else {
      window.addEventListener("devicemotion", onMotion);
    }
  }

  /* ---------------------------------------------------------
     CARRUSEL de verdades + slider de lote
     --------------------------------------------------------- */
  const cards = $("#cards");
  const dots = $$("#dots i");
  cards.addEventListener("scroll", () => {
    const i = Math.round(cards.scrollLeft / (cards.scrollWidth / 3));
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
  }, { passive: true });
  function goCard(i) {
    const c = cards.children[i];
    if (c) cards.scrollTo({ left: c.offsetLeft - 22, behavior: "smooth" });
  }

  const lote = $("#lote");
  const colorBottle = $("#colorBottle");
  const loteName = $("#loteName");
  const mix = (a, b, t) => {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
  };
  const MESES = ["diciembre", "enero", "febrero", "marzo"];
  function onLote() {
    const t = lote.value / 100;
    colorBottle.style.setProperty("--juice", mix("#d0687a", "#7f2335", t));
    loteName.innerHTML = `N.º 3 · Frutilla · <b>lote de ${MESES[Math.min(3, Math.floor(t * 4))]}</b>`;
  }
  lote.addEventListener("input", onLote);
  lote.addEventListener("pointerdown", () => colorBottle.style.transform = "rotate(-4deg) scale(1.04)");
  lote.addEventListener("pointerup", () => colorBottle.style.transform = "");
  onLote();

  /* ---------------------------------------------------------
     GÓNDOLA de jugos + filtro + tabla nutricional
     --------------------------------------------------------- */
  const shelf = $("#shelf");
  JUGOS.forEach((j, i) => {
    const b = document.createElement("button");
    b.className = "jar";
    b.dataset.line = j.line;
    b.style.setProperty("--i", i);
    b.setAttribute("aria-label", `N.º ${j.n}, ${j.name}. Ver tabla nutricional`);
    b.innerHTML = `<img src="assets/img/botella-${j.n}.webp" alt="" loading="lazy">
      <span class="jar__name"><b>N.º ${j.n}</b>${j.short || j.name}</span>`;
    b.addEventListener("click", () => {
      b.classList.add("is-pressed");
      setTimeout(() => { openSheet(j); b.classList.remove("is-pressed"); }, reduce ? 0 : 280);
    });
    shelf.appendChild(b);
  });

  function filterShelf(line) {
    $$(".tab").forEach(t => {
      const on = t.dataset.line === line;
      t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on);
    });
    $$(".jar").forEach(j => j.classList.toggle("is-out", line !== "todos" && j.dataset.line !== line));
  }
  $$(".tab").forEach(t => t.addEventListener("click", () => filterShelf(t.dataset.line)));

  const sheet = $("#sheet");
  const sheetContent = $("#sheetContent");
  let lastFocus;
  function openSheet(j) {
    lastFocus = document.activeElement;
    sheetContent.innerHTML = `
      <div class="sh-head" style="--juice:${j.juice}">
        <img src="assets/img/botella-${j.n}.webp" alt="Botella N.º ${j.n}">
        <div class="sh-meta">
          <span class="sh-line">Línea ${j.line === "puro" ? "Puro · tapa blanca" : "Blend · tapa negra"}</span>
          <span class="sh-num">N.º ${j.n}</span>
          <h3 class="sh-name" id="sheetTitle">${j.name}</h3>
        </div>
      </div>
      <div class="sh-body">
        <p class="sh-ing"><b>Ingredientes</b>${j.ing}</p>
        <table class="nt">
          <caption>Información nutricional<small>Porción 250 ml (1 vaso)</small></caption>
          <thead><tr><th>&nbsp;</th><th>Por porción</th><th>% VD*</th></tr></thead>
          <tbody>
            <tr class="big"><td><b>Valor energético</b></td><td>${j.kcal} kcal = ${j.kj} kJ</td><td>${j.vdE}%</td></tr>
            <tr><td>Carbohidratos</td><td>${j.carb}</td><td>${j.vdC}%</td></tr>
            <tr><td>Fibra alimentaria</td><td>${j.fib}</td><td>${j.vdF}%</td></tr>
          </tbody>
        </table>
        <p class="nt-note">No aporta cantidades significativas de proteínas, grasas totales, grasas saturadas, grasas trans ni sodio. *% Valores Diarios con base en una dieta de 2.000 kcal u 8.400 kJ.</p>
        <div class="sh-chips">
          <span><b>0 g</b>azúcar agregada</span>
          <span><b>4 °C</b>siempre en heladera</span>
          <span><b>24 h</b>una vez abierto</span>
          <span><b>20 días</b>desde que se elabora</span>
        </div>
        <p class="sh-shake">Naturalmente, los ingredientes pueden asentarse con el reposo. ¡Agitá y disfrutá!</p>
      </div>`;
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".sheet__panel").scrollTop = 0;
    setTimeout(() => $(".sheet__close").focus(), 50);
  }
  function closeSheet() {
    sheet.classList.remove("is-open");
    sheet.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $$("[data-close]", sheet).forEach(el => el.addEventListener("click", closeSheet));
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (sheet.classList.contains("is-open")) closeSheet(); else if (menuOpen) setMenu(false); } });
  // deslizar hacia abajo para cerrar
  const panel = $(".sheet__panel");
  let y0 = null;
  panel.addEventListener("touchstart", e => { if (panel.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener("touchmove", e => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0;
    if (dy > 0) panel.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  panel.addEventListener("touchend", e => {
    if (y0 === null) return;
    const dy = e.changedTouches[0].clientY - y0;
    panel.style.transform = "";
    y0 = null;
    if (dy > 110) closeSheet();
  });

  /* ---------------------------------------------------------
     MAPA de Mendoza (esquemático)
     --------------------------------------------------------- */
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  // proyección simple lon/lat -> caja 300x430
  const P = (lon, lat) => [((lon + 70.75) / 4.4) * 280 + 10, ((-31.85 - lat) / 5.9) * 410 + 10];

  const PROV = [[-70.05,-32.30],[-69.75,-32.10],[-69.20,-32.02],[-68.60,-32.05],[-68.05,-32.20],[-67.55,-32.30],[-67.25,-32.70],[-67.05,-33.20],[-66.85,-33.70],[-66.60,-34.30],[-66.55,-35.00],[-66.90,-35.45],[-67.40,-35.90],[-67.95,-36.30],[-68.30,-36.95],[-68.75,-37.45],[-69.35,-37.58],[-69.95,-37.45],[-70.30,-36.95],[-70.55,-36.30],[-70.45,-35.70],[-70.35,-35.10],[-70.10,-34.50],[-69.95,-33.90],[-69.95,-33.40],[-70.15,-33.00],[-70.10,-32.60]];

  const ZONAS = [
    { id: "verde", name: "Cinturón verde", where: "Guaymallén · Maipú · Lavalle", c: [-68.70, -32.85], rx: 22, ry: 16, color: "#4f5a2a",
      text: "Las huertas que rodean la ciudad: hojas, raíces y hierbas que llegan frescas en pocas horas.", ings: ["Acelga", "Apio", "Pepino", "Zanahoria", "Menta", "Frutilla"] },
    { id: "este", name: "Zona Este", where: "San Martín · Rivadavia · Junín", c: [-68.42, -33.18], rx: 20, ry: 15, color: "#c9b842",
      text: "Tierra de calor y riego: frutas grandes y jugosas para el verano.", ings: ["Sandía", "Remolacha"] },
    { id: "uco", name: "Valle de Uco", where: "Tupungato · Tunuyán · San Carlos", c: [-69.12, -33.62], rx: 18, ry: 26, color: "#6b1e0e",
      text: "Altura, frío y amplitud térmica: manzanas firmes y con acidez.", ings: ["Manzana"] },
    { id: "lejos", name: "De más lejos", where: "Otras provincias", c: [-66.9, -32.55], rx: 0, ry: 0, color: "#6b1e0e", far: true,
      text: "No todo crece en Mendoza. Cuando un ingrediente viene de otra provincia, lo decimos.", ings: ["Naranja", "Limón", "Maracuyá", "Jengibre", "Cúrcuma"] },
  ];

  const LUGARES = [
    { k: 1, name: "Mercado natural", where: "Ciudad · 4.ª Sección", c: [150, 128] },
    { k: 2, name: "Café de especialidad", where: "Ciudad · Quinta Sección", c: [118, 112] },
    { k: 3, name: "Dietética de barrio", where: "Godoy Cruz", c: [128, 178] },
    { k: 4, name: "Almacén saludable", where: "Guaymallén", c: [212, 122] },
    { k: 5, name: "Feria de productores", where: "Maipú", c: [214, 214] },
    { k: 6, name: "Mercado de cercanía", where: "Chacras de Coria · Luján", c: [116, 246] },
  ];
  const DISTRITOS = [
    { n: "Las Heras", c: [128, 52], r: 48 },
    { n: "Capital", c: [138, 120], r: 40 },
    { n: "Guaymallén", c: [218, 110], r: 52 },
    { n: "Godoy Cruz", c: [118, 182], r: 40 },
    { n: "Maipú", c: [214, 212], r: 48 },
    { n: "Luján", c: [112, 252], r: 42 },
  ];

  const prov = $("#mapProv");
  const city = $("#mapCity");

  // provincia
  el("path", { class: "prov", d: "M" + PROV.map(p => P(...p).map(v => v.toFixed(1)).join(" ")).join("L") + "Z" }, prov);
  // cordillera: pequeños picos sobre el borde oeste
  const andes = el("g", { class: "andes" }, prov);
  for (let lat = -32.4; lat > -37.0; lat -= 0.42) {
    const lon = -70.05 + Math.sin(lat * 3) * 0.12 + (lat < -35 ? -0.25 : 0);
    const [x, y] = P(lon, lat);
    el("path", { d: `M${x - 7} ${y + 5}L${x} ${y - 6}L${x + 7} ${y + 5}` }, andes);
  }
  // ciudades de referencia
  [["San Rafael", -68.33, -34.61, 8], ["Malargüe", -69.58, -35.47, 8], ["Gral. Alvear", -67.69, -34.98, 8]].forEach(([n, lon, lat, dx]) => {
    const [x, y] = P(lon, lat);
    el("circle", { class: "city-dot", cx: x, cy: y, r: 2.4 }, prov);
    const t = el("text", { class: "lbl-sm", x: x + dx, y: y + 3 }, prov); t.textContent = n;
  });
  // zonas
  ZONAS.forEach(z => {
    const [x, y] = P(...z.c);
    const g = el("g", { class: "zone", "data-id": z.id, tabindex: 0, role: "button", "aria-label": z.name }, prov);
    if (z.far) {
      el("path", { class: "far", d: `M${x - 6} ${y + 46} Q ${x + 6} ${y + 10} ${x - 26} ${y - 8}` }, g);
      el("circle", { cx: x - 26, cy: y - 12, r: 15, fill: z.color }, g);
      el("path", { d: `M${x - 33} ${y - 12}h13m-5 -5l5 5l-5 5`, fill: "none", stroke: "#ede08a", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", transform: `rotate(150 ${x - 26} ${y - 12})` }, g);
      const l = el("text", { class: "lbl", x: x - 74, y: y - 34 }, g); l.textContent = "De más lejos";
    } else {
      el("ellipse", { class: "zone-pulse", cx: x, cy: y, rx: z.rx, ry: z.ry, stroke: z.color }, g);
      el("ellipse", { cx: x, cy: y, rx: z.rx, ry: z.ry, fill: z.color }, g);
      const off = { verde: [-z.rx - 6, -z.ry - 4, "end"], este: [z.rx + 6, 8, "start"], uco: [-z.rx - 6, 4, "end"] }[z.id];
      const l = el("text", { class: "lbl", x: x + off[0], y: y + off[1], "text-anchor": off[2] }, g); l.textContent = z.name;
    }
    g.addEventListener("click", () => selectZone(z.id));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectZone(z.id); } });
  });
  const t0 = el("text", { class: "lbl", x: 22, y: 26 }, prov); t0.textContent = "Provincia de Mendoza";

  // Gran Mendoza
  DISTRITOS.forEach(d => {
    el("circle", { class: "district", cx: d.c[0], cy: d.c[1], r: d.r }, city);
  });
  DISTRITOS.forEach(d => {
    const t = el("text", { class: "lbl-sm", x: d.c[0], y: d.c[1] + d.r - 10, "text-anchor": "middle" }, city); t.textContent = d.n;
  });
  const tc = el("text", { class: "lbl", x: 36, y: -24 }, city); tc.textContent = "Gran Mendoza";
  LUGARES.forEach(l => {
    const g = el("g", { class: "pin", "data-k": l.k, tabindex: 0, role: "button", "aria-label": l.name }, city);
    const [x, y] = l.c;
    el("path", { d: `M${x} ${y}c-3-6-12-11-12-19a12 12 0 0 1 24 0c0 8-9 13-12 19z` }, g);
    const t = el("text", { x, y: y - 15 }, g); t.textContent = l.k;
    g.addEventListener("click", () => selectPlace(l.k));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectPlace(l.k); } });
  });

  const card = $("#mapCard");
  const chips = $("#mapChips");
  function swapCard(html) {
    card.classList.remove("is-swap"); void card.offsetWidth; card.classList.add("is-swap");
    card.innerHTML = html;
  }
  function selectZone(id) {
    const z = ZONAS.find(z => z.id === id);
    $$(".zone", prov).forEach(g => g.classList.toggle("is-on", g.dataset.id === id));
    $$("button", chips).forEach(b => b.classList.toggle("is-on", b.dataset.id === id));
    swapCard(`<h4>${z.name}</h4><p>${z.where}. ${z.text}</p><div class="ings">${z.ings.map(i => `<span>${i}</span>`).join("")}</div>`);
  }
  function selectPlace(k) {
    const l = LUGARES.find(l => l.k === k);
    $$(".pin", city).forEach(g => g.classList.toggle("is-on", +g.dataset.k === k));
    $$("button", chips).forEach(b => b.classList.toggle("is-on", +b.dataset.k === k));
    swapCard(`<h4>${l.name}</h4><p>${l.where}. Heladera Casa Flora con los 9 jugos y afiches que explican por qué se separan.</p><div class="ings"><span>Ejemplo de punto de venta</span><span>Refrigerado</span></div>`);
  }
  function setMapMode(mode) {
    const sw = $(".switch");
    sw.dataset.mode = mode;
    $$(".switch__opt").forEach(o => { const on = o.dataset.mode === mode; o.classList.toggle("is-on", on); o.setAttribute("aria-selected", on); });
    prov.classList.toggle("is-on", mode === "origen");
    city.classList.toggle("is-on", mode === "comprar");
    chips.innerHTML = "";
    if (mode === "origen") {
      ZONAS.forEach(z => { const b = document.createElement("button"); b.dataset.id = z.id; b.textContent = z.name; b.onclick = () => selectZone(z.id); chips.appendChild(b); });
      selectZone("verde");
    } else {
      LUGARES.forEach(l => { const b = document.createElement("button"); b.dataset.k = l.k; b.textContent = `${l.k} · ${l.name}`; b.onclick = () => selectPlace(l.k); chips.appendChild(b); });
      selectPlace(1);
    }
  }
  $$(".switch__opt").forEach(o => o.addEventListener("click", () => setMapMode(o.dataset.mode)));
  setMapMode("origen");

  onScroll();
})();
