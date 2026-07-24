// Motor de plantilla de curso — v1
// Lee un .md con frontmatter (config del curso), calcula fechas y dibuja
// la portada, la cinta de doble diamante y las tarjetas de sesión.
// Estático, sin build. Una sola fuente de verdad: el .md del curso.

/* =========================================================
   1 · Mini-parser de YAML (subconjunto del frontmatter)
   Soporta: mapas por indentación, secuencias de bloque cuyos
   items van en una línea (escalar o mapa/lista "de flujo"),
   mapas/listas de flujo {a: 1, b: [x, y]}, comillas y comentarios.
   ========================================================= */

function stripComment(line) {
  let inS = false, inD = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" && !inD) inS = !inS;
    else if (c === '"' && !inS) inD = !inD;
    else if (c === "#" && !inS && !inD && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i);
  }
  return line;
}

function splitTop(s) {
  const parts = []; let depth = 0, inS = false, inD = false, buf = "";
  for (const c of s) {
    if (c === "'" && !inD) inS = !inS;
    else if (c === '"' && !inS) inD = !inD;
    if (!inS && !inD) {
      if (c === "{" || c === "[") depth++;
      else if (c === "}" || c === "]") depth--;
      else if (c === "," && depth === 0) { parts.push(buf); buf = ""; continue; }
    }
    buf += c;
  }
  if (buf.trim() !== "") parts.push(buf);
  return parts;
}

function topColon(s) {
  let depth = 0, inS = false, inD = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "'" && !inD) inS = !inS;
    else if (c === '"' && !inS) inD = !inD;
    else if (!inS && !inD) {
      if (c === "{" || c === "[") depth++;
      else if (c === "}" || c === "]") depth--;
      else if (c === ":" && depth === 0) return i;
    }
  }
  return -1;
}

function parseScalar(v) {
  v = v.trim();
  if (v === "") return null;
  if ((v[0] === '"' && v.slice(-1) === '"') || (v[0] === "'" && v.slice(-1) === "'")) return v.slice(1, -1);
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+$/.test(v)) return parseInt(v, 10);
  if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
  return v; // incluye fechas YYYY-MM-DD como string
}

function parseValue(v) {
  v = v.trim();
  if (v[0] === "{") {
    const obj = {};
    for (const part of splitTop(v.slice(1, -1))) {
      const i = topColon(part);
      if (i < 0) continue;
      obj[part.slice(0, i).trim().replace(/^["']|["']$/g, "")] = parseValue(part.slice(i + 1));
    }
    return obj;
  }
  if (v[0] === "[") {
    return splitTop(v.slice(1, -1)).map(p => parseValue(p));
  }
  return parseScalar(v);
}

function parseYAML(text) {
  const lines = [];
  for (const raw of text.split(/\r?\n/)) {
    const s = stripComment(raw).replace(/\s+$/, "");
    if (s.trim() !== "") lines.push(s);
  }
  let idx = 0;
  const indentOf = s => s.match(/^ */)[0].length;

  function parseNode(minIndent) {
    const first = lines[idx];
    const result = first.slice(indentOf(first)).startsWith("- ") ? [] : {};
    while (idx < lines.length) {
      const line = lines[idx];
      const ind = indentOf(line);
      if (ind < minIndent) break;
      const content = line.slice(ind);
      if (content.startsWith("- ")) {
        const item = content.slice(2).trim();
        idx++;
        result.push(item === "" ? parseNode(indentOf(lines[idx])) : parseValue(item));
      } else {
        const i = topColon(content);
        const key = content.slice(0, i).trim();
        const val = content.slice(i + 1);
        idx++;
        if (val.trim() === "") {
          result[key] = (idx < lines.length && indentOf(lines[idx]) > minIndent) ? parseNode(indentOf(lines[idx])) : null;
        } else {
          result[key] = parseValue(val);
        }
      }
    }
    return result;
  }
  return lines.length ? parseNode(indentOf(lines[0])) : {};
}

function parseFrontmatter(text) {
  const m = text.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n([\s\S]*))?$/);
  if (!m) return { data: {}, body: text };
  return { data: parseYAML(m[1]), body: m[2] || "" };
}

/* =========================================================
   2 · Fechas: caminar el calendario saltando festivos/descansos
   ========================================================= */

const WEEKDAYS = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, "miércoles": 3, jueves: 4, viernes: 5, sabado: 6, "sábado": 6 };
const FMT = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });
const FMT_LONG = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" });
const FMT_MONTH = new Intl.DateTimeFormat("es-MX", { month: "short" });

function parseDate(s) {
  const [y, m, d] = String(s).split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
function keyOf(dt) {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function fmtDate(dt) { return FMT.format(dt).replace(".", ""); }
function fmtMonth(dt) { return FMT_MONTH.format(dt).replace(".", ""); }
function fmtRange(a, b) {
  const ma = fmtMonth(a), mb = fmtMonth(b);
  return ma === mb ? `${a.getDate()}–${b.getDate()} ${ma}` : `${a.getDate()} ${ma} – ${b.getDate()} ${mb}`;
}

function computeDates(cal, n) {
  if (!cal || !cal.inicio || !cal.dias) return [];
  const meetDays = (Array.isArray(cal.dias) ? cal.dias : [cal.dias])
    .map(d => WEEKDAYS[String(d).toLowerCase()]).filter(x => x !== undefined);
  if (!meetDays.length) return [];
  const holidays = new Set((cal.festivos || []).map(String));
  const breaks = (cal.descansos || []).map(b => ({ from: parseDate(b.de), to: parseDate(b.a) }));
  const inBreak = dt => breaks.some(b => dt >= b.from && dt <= b.to);
  const dates = [];
  let cur = parseDate(cal.inicio), guard = 0;
  while (dates.length < n && guard++ < 3000) {
    if (meetDays.includes(cur.getDay()) && !holidays.has(keyOf(cur)) && !inBreak(cur)) dates.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

// índice de la sesión "de hoy o la próxima"; -1 si el curso ya terminó
function todayIndex(dates) {
  if (!dates.length) return -1;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 0; i < dates.length; i++) {
    const d = new Date(dates[i]); d.setHours(0, 0, 0, 0);
    if (d >= today) return i;
  }
  return -1;
}

// ubica cada descanso en el hueco entre las dos sesiones que lo rodean
function computeBreaks(cal, sessions, dates) {
  if (!cal || !cal.descansos || !dates.length) return [];
  const out = [];
  (cal.descansos || []).forEach(b => {
    const from = parseDate(b.de), to = parseDate(b.a);
    for (let i = 0; i < dates.length - 1; i++) {
      if (dates[i] < from && dates[i + 1] > to) {
        out.push({
          etiqueta: b.etiqueta || "Receso", dateLabel: fmtRange(from, to),
          gapIndex: i, beforeN: sessions[i].n, afterN: sessions[i + 1].n
        });
        break;
      }
    }
  });
  return out;
}

/* =========================================================
   3 · Utilidades DOM
   ========================================================= */

const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(name, attrs) {
  const e = document.createElementNS(SVG_NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function h(tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
  if (html != null) e.innerHTML = html;
  return e;
}
const pad2 = n => String(n).padStart(2, "0");
const esc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

/* =========================================================
   4 · Render principal
   ========================================================= */

function render(cfg) {
  const app = document.getElementById("app");
  app.innerHTML = "";

  const sessions = (cfg.sesiones || []).slice().sort((a, b) => a.n - b.n);
  const iteraciones = (cfg.estructura && cfg.estructura.iteraciones) || [];
  const entregas = (cfg.estructura && cfg.estructura.entregas) || [];
  const entregaDe = {};
  entregas.forEach(e => { entregaDe[e.sesion] = e.etiqueta; });
  const dates = computeDates(cfg.calendario, sessions.length);
  const tIdx = todayIndex(dates);
  const breaks = computeBreaks(cfg.calendario, sessions, dates);

  document.title = [cfg.titulo, cfg.edicion].filter(Boolean).join(" · ") || "Curso";

  app.appendChild(h("div", { class: "grain", "aria-hidden": "true" }));
  app.appendChild(masthead(cfg, sessions.length));
  app.appendChild(mapSection(cfg, sessions, iteraciones, entregaDe, dates, tIdx, breaks));
  app.appendChild(sessionsSection(cfg, sessions, iteraciones, entregaDe, dates, tIdx, breaks));
  app.appendChild(colophon(cfg, entregas, dates));

  link();
}

function masthead(cfg, n) {
  const el = h("header", { class: "masthead" });
  const eyebrow = [cfg.programa, cfg.edicion].filter(Boolean).join(" · ") || cfg.universidad || "";
  el.appendChild(h("p", { class: "eyebrow" }, esc(eyebrow)));
  el.appendChild(h("h1", { class: "title" }, esc(cfg.titulo || "Curso")));
  if (cfg.intro) el.appendChild(h("p", { class: "lede" }, esc(cfg.intro)));

  const meta = h("ul", { class: "meta", role: "list" });
  const bits = [`${n} sesiones`];
  if ((cfg.estructura && cfg.estructura.iteraciones || []).length) bits.push(`${cfg.estructura.iteraciones.length} iteraciones`);
  if (cfg.universidad) bits.push(cfg.universidad);
  if (cfg.imparte) bits.push(cfg.imparte);
  if (cfg.grupos && cfg.grupos.length) bits.push(cfg.grupos.join(" · "));
  bits.forEach(b => meta.appendChild(h("li", null, esc(b))));
  el.appendChild(meta);
  return el;
}

/* ---------- cinta / doble diamante ---------- */

function mapSection(cfg, sessions, iteraciones, entregaDe, dates, tIdx, breaks) {
  const sec = h("section", { class: "map", "aria-label": "Mapa del curso" });
  const scroll = h("div", { class: "map-scroll" });
  scroll.appendChild(buildRibbon(sessions, iteraciones, entregaDe, dates, tIdx, breaks));
  sec.appendChild(scroll);
  const cap = cfg.caption || "El trazo se ensancha al explorar y se cierra al decidir. Las entregas caen donde el tramo se afina del todo.";
  sec.appendChild(h("p", { class: "map-caption" }, esc(cap)));
  return sec;
}

function buildRibbon(sessions, iteraciones, entregaDe, dates, tIdx, breaks) {
  const N = sessions.length;
  const VB_W = 1200, PAD_X = 56, TOP = 50, BOT = 66;
  const step = N > 1 ? (VB_W - 2 * PAD_X) / (N - 1) : 0;
  const xi = i => PAD_X + i * step;
  // Mantiene la caja de una etiqueta (mono, text-anchor middle) dentro del
  // viewBox: si no, el <svg> recorta las letras del borde (p. ej. la "L" de
  // "ENTREGA FINAL" en la última sesión).
  const clampLabelX = (x, text, fontPx, lsEm) => {
    const half = String(text).length * fontPx * (0.6 + lsEm) / 2, m = 6;
    return Math.max(m + half, Math.min(x, VB_W - m - half));
  };

  // diamantes: dos por iteración, alto = medio-ancho => cuadrado perfecto
  const diamonds = [];
  iteraciones.forEach(it => {
    const [s0, s1] = it.sesiones;
    const L = s0 - 1, R = s1 - 1, mid = (L + R) / 2;
    diamonds.push([L, mid], [mid, R]);
  });
  let maxH = 40;
  diamonds.forEach(([L, R]) => { maxH = Math.max(maxH, (xi(R) - xi(L)) / 2); });
  maxH = Math.min(maxH, 150);
  const CY = TOP + maxH;
  const VB_H = CY + maxH + BOT;
  const NUM_Y = CY + maxH + 26;
  const DATE_Y = NUM_Y + 17;
  const LABEL_Y = 22;

  const svg = svgEl("svg", { id: "ribbon", viewBox: `0 0 ${VB_W} ${VB_H}`, role: "img",
    "aria-label": "Diagrama de las sesiones: el trazo se ensancha al explorar y se cierra en cada entrega." });

  svg.appendChild(svgEl("line", { class: "spine", x1: PAD_X - 24, y1: CY, x2: VB_W - PAD_X + 24, y2: CY }));

  let d = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  diamonds.forEach(([L, R]) => {
    const xL = xi(L), xR = xi(R), xP = (xL + xR) / 2, H = Math.min((xR - xL) / 2, maxH);
    const path = `M ${xL} ${CY} L ${xP} ${CY - H} L ${xR} ${CY} L ${xP} ${CY + H} Z`;
    const dia = svgEl("path", { class: "diamond", d: path });
    if (!reduce) { dia.classList.add("animate"); dia.style.setProperty("--delay", (d * 0.16) + "s"); }
    svg.appendChild(dia);
    d++;
  });

  sessions.forEach((s, i) => {
    const isDeliver = entregaDe[s.n] != null;
    const isToday = i === tIdx;
    const g = svgEl("g", { class: "session-node" + (isToday ? " is-today" : ""), "data-n": s.n, tabindex: "0",
      role: "button", "aria-label": `Sesión ${s.n}: ${s.titulo || ""}${dates[i] ? " — " + FMT_LONG.format(dates[i]) : ""}` });

    if (isToday && !isDeliver) {
      svg.appendChild(svgEl("line", { class: "today-stem", x1: xi(i), y1: LABEL_Y + 6, x2: xi(i), y2: CY }));
      const lab = svgEl("text", { class: "today-label", x: clampLabelX(xi(i), "HOY", 12, 0.16), y: LABEL_Y }); lab.textContent = "HOY";
      svg.appendChild(lab);
    }
    if (isDeliver) {
      svg.appendChild(svgEl("line", { class: "deliver-stem", x1: xi(i), y1: LABEL_Y + 6, x2: xi(i), y2: CY }));
      const etiqueta = String(entregaDe[s.n]).toUpperCase();
      const lab = svgEl("text", { class: "deliver-label", x: clampLabelX(xi(i), etiqueta, 13, 0.18), y: LABEL_Y });
      lab.textContent = etiqueta;
      svg.appendChild(lab);
      g.appendChild(svgEl("circle", { class: "node deliver", cx: xi(i), cy: CY, r: 9 }));
    } else {
      g.appendChild(svgEl("circle", { class: "node", cx: xi(i), cy: CY, r: isToday ? 7 : 6 }));
    }

    const num = svgEl("text", { class: "node-num", x: xi(i), y: NUM_Y });
    num.textContent = pad2(s.n);
    g.appendChild(num);
    if (dates[i]) {
      const dt = svgEl("text", { class: "node-date", x: xi(i), y: DATE_Y });
      dt.textContent = fmtDate(dates[i]);
      g.appendChild(dt);
    }
    svg.appendChild(g);
  });

  // recesos: corte de eje (⁄⁄) sobre la espina + fechas
  (breaks || []).forEach(br => {
    const bx = (xi(br.gapIndex) + xi(br.gapIndex + 1)) / 2;
    svg.appendChild(svgEl("rect", { class: "break-mask", x: bx - 7, y: CY - 3, width: 14, height: 6 }));
    [-3, 3].forEach(off => svg.appendChild(svgEl("line", { class: "break-slash",
      x1: bx + off - 3.5, y1: CY + 8, x2: bx + off + 3.5, y2: CY - 8 })));
    const eb = svgEl("text", { class: "break-eyebrow", x: bx, y: CY + 23 });
    eb.textContent = br.etiqueta;
    svg.appendChild(eb);
    const dl = svgEl("text", { class: "break-dates", x: bx, y: CY + 38 });
    dl.textContent = br.dateLabel;
    svg.appendChild(dl);
  });

  return svg;
}

/* ---------- tarjetas ---------- */

function breakBand(br, inGrid) {
  const el = h("div", { class: "break-band" + (inGrid ? " in-grid" : "") });
  el.innerHTML = `<span>${esc(br.etiqueta)} · ${esc(br.dateLabel)} · sin clase</span>`;
  return el;
}

function sessionsSection(cfg, sessions, iteraciones, entregaDe, dates, tIdx, breaks) {
  const root = h("main", { id: "sessions" });
  const dateByN = {};
  sessions.forEach((s, i) => { if (dates[i]) dateByN[s.n] = dates[i]; });

  const groups = iteraciones.length ? iteraciones : [{ nombre: "Sesiones", sesiones: [1, sessions.length] }];
  const iterOf = n => groups.findIndex(it => n >= it.sesiones[0] && n <= it.sesiones[1]);

  groups.forEach((it, gi) => {
    const [s0, s1] = it.sesiones;
    const sec = h("section", { class: "iteration" });
    const head = h("div", { class: "iteration-head" });
    head.innerHTML = `<span class="iteration-index">${pad2(gi + 1)}</span>
      <div class="iteration-name"><h2>${iteraciones.length ? "Iteración — " : ""}${esc(it.nombre)}</h2>
      ${it.nota ? `<p>${esc(it.nota)}</p>` : ""}</div>`;
    sec.appendChild(head);

    const grid = h("div", { class: "cards" });
    sessions.filter(s => s.n >= s0 && s.n <= s1).forEach(s => {
      grid.appendChild(makeCard(s, entregaDe[s.n], dateByN[s.n], sessions[tIdx] && sessions[tIdx].n === s.n));
      // receso a media iteración → divisor a lo ancho de la rejilla
      const mid = (breaks || []).find(b => b.beforeN === s.n && iterOf(b.afterN) === gi);
      if (mid) grid.appendChild(breakBand(mid, true));
    });
    sec.appendChild(grid);
    root.appendChild(sec);

    // receso entre iteraciones → divisor entre secciones
    const seam = (breaks || []).find(b => iterOf(b.beforeN) === gi && iterOf(b.afterN) === gi + 1);
    if (seam) root.appendChild(breakBand(seam, false));
  });
  return root;
}

function makeCard(s, entrega, date, isToday) {
  const card = h("article", { class: "card" + (entrega ? " deliverable" : "") + (isToday ? " is-today" : ""), id: "s" + s.n });
  card.dataset.n = s.n;
  const dateStr = date ? fmtDate(date) : "";
  const topRight = entrega
    ? `<span class="badge">${esc(entrega)}</span>`
    : `<span>${dateStr || "Sesión"}${isToday ? ' · <span class="hoy">hoy</span>' : ""}</span>`;
  const numLine = entrega && dateStr ? `S${pad2(s.n)} · ${dateStr}` : `S${pad2(s.n)}`;
  card.innerHTML = `
    <div class="card-top"><span class="card-num">${numLine}</span>${topRight}</div>
    <h3>${esc(s.titulo)}</h3>
    ${s.desc ? `<p>${esc(s.desc)}</p>` : ""}
    ${s.tool && !entrega ? `<span class="tool">${esc(s.tool)}</span>` : ""}`;
  return card;
}

/* ---------- colofón ---------- */

function colophon(cfg, entregas, dates) {
  const foot = h("footer", { class: "colophon" });
  const sByN = {};
  (cfg.sesiones || []).slice().sort((a, b) => a.n - b.n).forEach((s, i) => { sByN[s.n] = dates[i]; });

  if (entregas.length) {
    const col = h("div", { class: "col" });
    col.appendChild(h("h2", null, "Entregas"));
    entregas.forEach(e => {
      const dt = sByN[e.sesion];
      col.appendChild(h("p", null, `<strong>${esc(e.etiqueta)}</strong> — S${pad2(e.sesion)}${dt ? " · " + fmtDate(dt) : ""}`));
    });
    foot.appendChild(col);
  }
  (cfg.colofon || []).forEach(c => {
    const col = h("div", { class: "col" });
    col.appendChild(h("h2", null, esc(c.titulo)));
    col.appendChild(h("p", null, esc(c.texto)));
    foot.appendChild(col);
  });
  if (cfg.grupos && cfg.grupos.length) {
    const col = h("div", { class: "col" });
    col.appendChild(h("h2", null, "Grupos"));
    col.appendChild(h("p", null, esc(cfg.grupos.join(" · ")) + (cfg.calendario ? " — mismo calendario." : "")));
    foot.appendChild(col);
  }
  return foot;
}

/* ---------- vínculo cinta <-> tarjetas ---------- */

function link() {
  const nodes = [...document.querySelectorAll(".session-node")];
  const cards = [...document.querySelectorAll(".card")];
  const byN = n => ({ node: nodes.find(e => e.dataset.n == n), card: cards.find(e => e.dataset.n == n) });
  const setActive = (n, on) => {
    const { node, card } = byN(n);
    node && node.classList.toggle("is-active", on);
    card && card.classList.toggle("is-active", on);
  };
  nodes.forEach(node => {
    const n = node.dataset.n;
    node.addEventListener("mouseenter", () => setActive(n, true));
    node.addEventListener("mouseleave", () => setActive(n, false));
    node.addEventListener("focus", () => setActive(n, true));
    node.addEventListener("blur", () => setActive(n, false));
    const go = () => byN(n).card.scrollIntoView({ behavior: "smooth", block: "center" });
    node.addEventListener("click", go);
    node.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  cards.forEach(card => {
    const n = card.dataset.n;
    card.addEventListener("mouseenter", () => setActive(n, true));
    card.addEventListener("mouseleave", () => setActive(n, false));
  });
}

/* =========================================================
   5 · Arranque
   ========================================================= */

(async function () {
  const src = window.CURSO_CONFIG || "curso.md";
  const app = document.getElementById("app");
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`No se pudo leer ${src} (${res.status})`);
    const { data } = parseFrontmatter(await res.text());
    if (!data || !data.sesiones) throw new Error("El archivo no tiene un frontmatter válido con 'sesiones'.");
    render(data);
  } catch (e) {
    app.innerHTML = `<div class="load-error"><h1>No se pudo cargar el curso</h1><p>${esc(e.message)}</p>
      <p class="fine">Revisa que <code>${esc(src)}</code> exista y tenga frontmatter <code>--- … ---</code>.</p></div>`;
  }
})();
