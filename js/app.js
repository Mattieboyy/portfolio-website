/* ============================================================
   MATTHEW HACKER — ENGINEERING ARCHIVE
   Constellation renderer, timeline, filters, detail panel.
   Content lives in js/data.js — this file rarely needs edits.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- derived data ---------- */

  const YEAR_NOW = new Date().getFullYear();
  const years = ITEMS.map((it) => it.year);
  const YEAR_MIN = Math.min(...years);
  const YEAR_MAX = Math.max(
    ...ITEMS.map((it) =>
      it.endYear === "present" ? YEAR_NOW : it.endYear || it.year
    )
  );

  // skill name -> items that use it
  const skillItems = {};
  SKILLS.forEach((s) => (skillItems[s] = []));
  ITEMS.forEach((it) =>
    it.tags.forEach((t) => {
      if (skillItems[t]) skillItems[t].push(it);
    })
  );

  /* ---------- constellation layout ---------- */

  const WORLD_W = Math.max(2400, (YEAR_MAX - YEAR_MIN + 2) * 340);
  const WORLD_H = 1500;
  const CY = WORLD_H / 2;

  // deterministic pseudo-random from a string, so layout is stable
  function hashRand(str, salt) {
    let h = 2166136261 >>> 0;
    const s = str + "|" + salt;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 8) % 10000) / 10000; // 0..1
  }

  function yearX(year) {
    return (
      170 + ((year - YEAR_MIN) / Math.max(1, YEAR_MAX - YEAR_MIN)) * (WORLD_W - 480)
    );
  }

  // place item cards: x by year (with jitter), y scattered around center band
  const positions = {}; // id -> {x, y}
  const yearLanes = {}; // year -> count placed so far, to spread vertically
  ITEMS.forEach((it) => {
    const lane = (yearLanes[it.year] = (yearLanes[it.year] || 0) + 1);
    const jx = (hashRand(it.id, "x") - 0.5) * 140;
    const dir = lane % 2 === 0 ? 1 : -1;
    const spread = Math.ceil(lane / 2) * 225;
    const jy = (hashRand(it.id, "y") - 0.5) * 90;
    positions[it.id] = {
      x: yearX(it.year) + jx,
      y: CY + dir * spread + jy - 110,
    };
  });

  // relaxation pass: nudge overlapping cards apart (deterministic)
  const CARD_W = 200, CARD_H = 175; // card footprint + breathing room
  for (let pass = 0; pass < 40; pass++) {
    let any = false;
    for (let i = 0; i < ITEMS.length; i++) {
      for (let j = i + 1; j < ITEMS.length; j++) {
        const a = positions[ITEMS[i].id], b = positions[ITEMS[j].id];
        const dx = b.x - a.x, dy = b.y - a.y;
        const ox = CARD_W - Math.abs(dx), oy = CARD_H - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          any = true;
          if (oy < ox) {
            const push = (oy / 2 + 4) * (dy >= 0 ? 1 : -1);
            a.y -= push; b.y += push;
          } else {
            const push = (ox / 2 + 4) * (dx >= 0 ? 1 : -1);
            a.x -= push; b.x += push;
          }
        }
      }
    }
    if (!any) break;
  }
  ITEMS.forEach((it) => {
    const p = positions[it.id];
    p.x = Math.max(140, Math.min(WORLD_W - 140, p.x));
    p.y = Math.max(140, Math.min(WORLD_H - 140, p.y));
  });

  // place skill nodes near the centroid of their connected items
  SKILLS.forEach((s) => {
    const conn = skillItems[s];
    let x, y;
    if (conn.length) {
      x = conn.reduce((a, it) => a + positions[it.id].x, 0) / conn.length;
      y = conn.reduce((a, it) => a + positions[it.id].y, 0) / conn.length;
    } else {
      x = WORLD_W / 2;
      y = CY;
    }
    // push away from the exact centroid so labels don't sit on cards
    x += (hashRand(s, "sx") - 0.5) * 260;
    y += (hashRand(s, "sy") - 0.5) * 300 + (hashRand(s, "sy2") > 0.5 ? 130 : -130);
    positions["skill:" + s] = {
      x: Math.max(120, Math.min(WORLD_W - 120, x)),
      y: Math.max(90, Math.min(WORLD_H - 90, y)),
    };
  });

  // nudge skill pills off cards and off each other (deterministic)
  for (let pass = 0; pass < 40; pass++) {
    let any = false;
    SKILLS.forEach((s) => {
      const p = positions["skill:" + s];
      ITEMS.forEach((it) => {
        const c = positions[it.id];
        const dx = p.x - c.x, dy = p.y - c.y;
        const ox = (86 + 100) - Math.abs(dx), oy = (88 + 26) - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          any = true;
          p.y += (oy + 6) * (dy >= 0 ? 1 : -1); // vertical escape is cheapest
        }
      });
      SKILLS.forEach((s2) => {
        if (s2 === s) return;
        const q = positions["skill:" + s2];
        const dx = p.x - q.x, dy = p.y - q.y;
        if (Math.abs(dx) < 170 && Math.abs(dy) < 34) {
          any = true;
          p.y += (34 - Math.abs(dy) + 4) * (dy >= 0 ? 1 : -1);
        }
      });
      p.y = Math.max(60, Math.min(WORLD_H - 60, p.y));
    });
    if (!any) break;
  }

  /* ---------- DOM refs ---------- */

  const $ = (id) => document.getElementById(id);
  const viewport = $("viewport");
  const world = $("world");
  const edgesSvg = $("edges");
  const nodesEl = $("nodes");
  const panel = $("detail-panel");
  const panelBody = $("panel-body");
  const scrim = $("panel-scrim");

  /* ---------- build constellation DOM ---------- */

  world.style.width = WORLD_W + "px";
  world.style.height = WORLD_H + "px";
  edgesSvg.setAttribute("width", WORLD_W);
  edgesSvg.setAttribute("height", WORLD_H);

  // year watermarks
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) {
    const mark = document.createElement("div");
    mark.className = "year-mark";
    mark.textContent = y;
    mark.style.left = yearX(y) + "px";
    mark.style.top = CY + "px";
    nodesEl.appendChild(mark);
  }

  // edges: item <-> skill
  const edgeEls = []; // {el, itemId, skill}
  ITEMS.forEach((it) => {
    it.tags.forEach((t) => {
      if (!positions["skill:" + t]) return;
      const a = positions[it.id];
      const b = positions["skill:" + t];
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", a.x);
      line.setAttribute("y1", a.y);
      line.setAttribute("x2", b.x);
      line.setAttribute("y2", b.y);
      edgesSvg.appendChild(line);
      edgeEls.push({ el: line, itemId: it.id, skill: t });
    });
  });

  function glyphFor(it) {
    // simple engineering glyphs per type for the placeholder thumbnails
    return { project: "▣", research: "◎", leadership: "△", work: "◍", education: "✦" }[it.type] || "◆";
  }

  function yearLabel(it) {
    if (it.endYear === "present") return it.year + " — present";
    if (it.endYear) return it.year + " — " + it.endYear;
    return String(it.year);
  }

  // item cards
  const cardEls = {}; // id -> element
  ITEMS.forEach((it) => {
    const meta = TYPE_META[it.type];
    const card = document.createElement("div");
    card.className = "node-card";
    card.dataset.id = it.id;
    card.style.setProperty("--type-color", meta.color);
    card.style.left = positions[it.id].x + "px";
    card.style.top = positions[it.id].y + "px";
    card.innerHTML =
      '<div class="node-thumb">' +
      (it.image
        ? '<img src="' + it.image + '" alt="">'
        : '<span class="node-glyph">' + glyphFor(it) + "</span>") +
      "</div>" +
      '<div class="node-body">' +
      '<span class="node-type">' + meta.label + "</span>" +
      '<div class="node-title">' + it.title + "</div>" +
      '<div class="node-year">' + yearLabel(it) + "</div>" +
      "</div>";
    card.addEventListener("click", () => openItem(it));
    nodesEl.appendChild(card);
    cardEls[it.id] = card;
  });

  // skill pills
  const skillEls = {};
  SKILLS.forEach((s) => {
    const el = document.createElement("button");
    el.className = "node-skill";
    el.textContent = s;
    el.style.left = positions["skill:" + s].x + "px";
    el.style.top = positions["skill:" + s].y + "px";
    el.addEventListener("click", () => openSkill(s));
    el.addEventListener("mouseenter", () => litEdges((e) => e.skill === s));
    el.addEventListener("mouseleave", () => litEdges(null));
    nodesEl.appendChild(el);
    skillEls[s] = el;
  });

  function litEdges(pred) {
    edgeEls.forEach((e) => e.el.classList.toggle("lit", !!(pred && pred(e))));
  }

  /* ---------- pan & zoom ---------- */

  let scale = 1, tx = 0, ty = 0;

  function applyTransform() {
    world.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
  }

  function resetView() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    scale = Math.min(1, vw / WORLD_W + 0.35, 0.95);
    scale = Math.max(0.45, Math.min(scale, 1));
    // center on the most recent cluster (right side of the world)
    const focusX = yearX(Math.min(YEAR_MAX, YEAR_NOW)) - 200;
    tx = vw / 2 - focusX * scale;
    ty = vh / 2 - CY * scale;
    applyTransform();
  }

  function zoomAt(cx, cy, factor) {
    const ns = Math.max(0.3, Math.min(2.2, scale * factor));
    const k = ns / scale;
    tx = cx - k * (cx - tx);
    ty = cy - k * (cy - ty);
    scale = ns;
    applyTransform();
  }

  viewport.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const r = viewport.getBoundingClientRect();
    zoomAt(ev.clientX - r.left, ev.clientY - r.top, ev.deltaY < 0 ? 1.12 : 0.89);
  }, { passive: false });

  /* NOTE: no setPointerCapture here — capturing on the viewport makes the
     browser retarget the resulting click away from the cards, silently
     breaking every card's click handler. Window listeners cover drags that
     leave the viewport instead. */
  let dragging = false, lastX = 0, lastY = 0, moved = 0, suppressClick = false;
  viewport.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0) return;
    dragging = true;
    moved = 0;
    suppressClick = false;
    lastX = ev.clientX;
    lastY = ev.clientY;
    viewport.classList.add("dragging");
  });
  window.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - lastX, dy = ev.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    tx += dx;
    ty += dy;
    lastX = ev.clientX;
    lastY = ev.clientY;
    applyTransform();
  });
  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("dragging");
    if (moved > 6) {
      fadeHint();
      suppressClick = true; // the pointerup will emit a click — swallow it
    }
  });
  // suppress card clicks that were really drags
  nodesEl.addEventListener("click", (ev) => {
    if (suppressClick) {
      ev.stopPropagation();
      ev.preventDefault();
      suppressClick = false;
    }
  }, true);

  /* ---------- ambient drift & mouse interaction ---------- */
  /* Nodes slowly float on individual sine paths (like the Nokia archive)
     and ease away from the cursor. Edges follow their endpoints. */

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function makeDrifter(id, el) {
    const r = (salt) => hashRand(id, salt);
    return {
      id, el,
      base: positions[id],
      a1: 5 + r("a1") * 8,                        // drift amplitude px
      a2: 5 + r("a2") * 8,
      w1: (Math.PI * 2) / (16 + r("w1") * 16),    // period 16–32 s
      w2: (Math.PI * 2) / (16 + r("w2") * 16),
      p1: r("p1") * Math.PI * 2,                  // phase
      p2: r("p2") * Math.PI * 2,
      ox: 0, oy: 0,                               // current smoothed offset
    };
  }

  const drifters = [];
  const offsets = {}; // id -> drifter (for edge endpoints)
  ITEMS.forEach((it) => {
    const d = makeDrifter(it.id, cardEls[it.id]);
    drifters.push(d);
    offsets[it.id] = d;
  });
  SKILLS.forEach((s) => {
    const d = makeDrifter("skill:" + s, skillEls[s]);
    drifters.push(d);
    offsets["skill:" + s] = d;
  });

  let mouseWorld = null;
  viewport.addEventListener("pointermove", (ev) => {
    const r = viewport.getBoundingClientRect();
    mouseWorld = {
      x: (ev.clientX - r.left - tx) / scale,
      y: (ev.clientY - r.top - ty) / scale,
    };
  });
  viewport.addEventListener("pointerleave", () => { mouseWorld = null; });

  const REPEL_R = 260;   // cursor influence radius (world px)
  const REPEL_MAX = 20;  // max push (world px); force fades to 0 at cursor
                         // center so cards never flee a direct click

  function tick(nowMs) {
    requestAnimationFrame(tick);
    if (viewMode !== "constellation" || document.hidden) return;
    const t = nowMs / 1000;

    for (const d of drifters) {
      let dx = d.a1 * Math.sin(d.w1 * t + d.p1);
      let dy = d.a2 * Math.sin(d.w2 * t + d.p2);

      if (mouseWorld && !dragging) {
        const rx = d.base.x - mouseWorld.x;
        const ry = d.base.y - mouseWorld.y;
        const dist = Math.hypot(rx, ry);
        if (dist > 0.001 && dist < REPEL_R) {
          // bell-shaped: zero at the cursor and at the radius, peak between
          const f = Math.sin(Math.PI * (1 - dist / REPEL_R)) * REPEL_MAX;
          dx += (rx / dist) * f;
          dy += (ry / dist) * f;
        }
      }

      d.ox += (dx - d.ox) * 0.04; // ease toward target — slow, weightless
      d.oy += (dy - d.oy) * 0.04;
      d.el.style.transform =
        "translate(-50%,-50%) translate3d(" + d.ox.toFixed(2) + "px," + d.oy.toFixed(2) + "px,0)";
    }

    for (const e of edgeEls) {
      const a = positions[e.itemId], da = offsets[e.itemId];
      const b = positions["skill:" + e.skill], db = offsets["skill:" + e.skill];
      e.el.setAttribute("x1", (a.x + da.ox).toFixed(1));
      e.el.setAttribute("y1", (a.y + da.oy).toFixed(1));
      e.el.setAttribute("x2", (b.x + db.ox).toFixed(1));
      e.el.setAttribute("y2", (b.y + db.oy).toFixed(1));
    }
  }

  if (!prefersReduced) requestAnimationFrame(tick);

  $("zoom-in").addEventListener("click", () =>
    zoomAt(viewport.clientWidth / 2, viewport.clientHeight / 2, 1.25));
  $("zoom-out").addEventListener("click", () =>
    zoomAt(viewport.clientWidth / 2, viewport.clientHeight / 2, 0.8));
  $("zoom-reset").addEventListener("click", resetView);
  window.addEventListener("resize", () => { if (!viewMode || viewMode === "constellation") resetView(); });

  let hintFaded = false;
  function fadeHint() {
    if (hintFaded) return;
    hintFaded = true;
    $("canvas-hint").classList.add("fade");
  }
  setTimeout(fadeHint, 9000);

  /* ---------- filters, search, timeline state ---------- */

  let activeType = null;   // e.g. "project"
  let activeYear = null;   // number
  let query = "";

  function isActiveInYear(it, y) {
    const end = it.endYear === "present" ? YEAR_NOW : it.endYear || it.year;
    return y >= it.year && y <= end;
  }

  function itemVisible(it) {
    if (activeType && it.type !== activeType) return false;
    if (activeYear !== null && !isActiveInYear(it, activeYear)) return false;
    if (query) {
      const hay = (it.title + " " + it.org + " " + it.summary + " " +
        it.details.join(" ") + " " + it.tags.join(" ")).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }

  function applyFilters() {
    const visible = new Set(ITEMS.filter(itemVisible).map((it) => it.id));
    const filtering = activeType || activeYear !== null || query;

    ITEMS.forEach((it) =>
      cardEls[it.id].classList.toggle("dimmed", filtering && !visible.has(it.id)));

    SKILLS.forEach((s) => {
      const connected = skillItems[s].some((it) => visible.has(it.id));
      skillEls[s].classList.toggle("dimmed", !!filtering && !connected);
    });

    edgeEls.forEach((e) => {
      const on = !filtering || visible.has(e.itemId);
      e.el.style.opacity = on ? "" : "0.06";
    });

    const n = filtering ? visible.size : ITEMS.length;
    $("archive-count").textContent =
      n + " of " + ITEMS.length + " entries · " + YEAR_MIN + "–" + YEAR_MAX;

    renderGrid();
  }

  /* filter chips */
  const chipsWrap = $("filter-chips");
  const allChip = document.createElement("button");
  allChip.className = "chip active";
  allChip.innerHTML = "<span>All</span>";
  allChip.addEventListener("click", () => setType(null));
  chipsWrap.appendChild(allChip);

  const typeChips = {};
  Object.keys(TYPE_META).forEach((type) => {
    if (type === "skill") return;
    const meta = TYPE_META[type];
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.style.setProperty("--chip-color", meta.color);
    chip.innerHTML = '<span class="dot"></span><span>' + meta.label + "</span>";
    chip.addEventListener("click", () => setType(activeType === type ? null : type));
    chipsWrap.appendChild(chip);
    typeChips[type] = chip;
  });

  function setType(type) {
    activeType = type;
    allChip.classList.toggle("active", !type);
    Object.keys(typeChips).forEach((t) =>
      typeChips[t].classList.toggle("active", t === type));
    applyFilters();
  }

  /* search */
  $("search-input").addEventListener("input", (ev) => {
    query = ev.target.value.trim().toLowerCase();
    applyFilters();
  });

  /* timeline */
  const tlYears = $("timeline-years");
  const tlBars = $("timeline-bars");
  const yearBtns = {};
  const countsPerYear = {};
  let maxCount = 1;
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) {
    const c = ITEMS.filter((it) => isActiveInYear(it, y)).length;
    countsPerYear[y] = c;
    maxCount = Math.max(maxCount, c);
  }
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) {
    const cell = document.createElement("div");
    cell.className = "bar-cell";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = Math.round((countsPerYear[y] / maxCount) * 100) + "%";
    cell.appendChild(bar);
    tlBars.appendChild(cell);

    const btn = document.createElement("button");
    btn.className = "timeline-year" + (countsPerYear[y] === 0 ? " empty" : "");
    btn.textContent = y;
    btn.addEventListener("click", () => setYear(activeYear === y ? null : y));
    tlYears.appendChild(btn);
    yearBtns[y] = btn;
  }

  function setYear(y) {
    activeYear = y;
    Object.keys(yearBtns).forEach((k) =>
      yearBtns[k].classList.toggle("active", Number(k) === y));
    if (y !== null && (viewMode === "constellation" || !viewMode)) {
      // glide the canvas toward that year's column
      const vw = viewport.clientWidth, vh = viewport.clientHeight;
      tx = vw / 2 - yearX(y) * scale;
      ty = vh / 2 - CY * scale;
      world.style.transition = "transform .45s cubic-bezier(.2,.8,.2,1)";
      applyTransform();
      setTimeout(() => (world.style.transition = ""), 480);
    }
    applyFilters();
  }

  /* ---------- views ---------- */

  let viewMode = "constellation";
  const stages = {
    constellation: $("stage-constellation"),
    grid: $("stage-grid"),
    about: $("stage-about"),
  };

  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      document.querySelectorAll(".view-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      Object.keys(stages).forEach((k) =>
        stages[k].classList.toggle("hidden", k !== viewMode));
    });
  });

  /* ---------- grid view ---------- */

  function renderGrid() {
    const wrap = $("grid-wrap");
    wrap.innerHTML = "";
    const visible = ITEMS.filter(itemVisible).sort((a, b) => b.year - a.year);
    if (!visible.length) {
      wrap.innerHTML = '<div class="grid-empty">Nothing in the archive matches — try clearing filters.</div>';
      return;
    }
    let curYear = null, cardsEl = null;
    visible.forEach((it) => {
      if (it.year !== curYear) {
        curYear = it.year;
        const label = document.createElement("div");
        label.className = "grid-year-label";
        label.textContent = curYear;
        wrap.appendChild(label);
        cardsEl = document.createElement("div");
        cardsEl.className = "grid-cards";
        wrap.appendChild(cardsEl);
      }
      const meta = TYPE_META[it.type];
      const card = document.createElement("button");
      card.className = "grid-card";
      card.style.setProperty("--type-color", meta.color);
      card.innerHTML =
        '<div class="node-thumb">' +
        (it.image
          ? '<img src="' + it.image + '" alt="">'
          : '<span class="node-glyph">' + glyphFor(it) + "</span>") +
        "</div>" +
        '<div class="node-body">' +
        '<span class="node-type">' + meta.label + "</span>" +
        '<div class="node-title">' + it.title + "</div>" +
        '<div class="node-year">' + yearLabel(it) + "</div>" +
        '<div class="node-summary">' + it.summary + "</div>" +
        "</div>";
      card.addEventListener("click", () => openItem(it));
      cardsEl.appendChild(card);
    });
  }

  /* ---------- about view ---------- */

  $("about-tagline").textContent =
    PROFILE.tagline + (PROFILE.location ? " · " + PROFILE.location : "");
  $("about-goal").textContent = PROFILE.goal;
  $("about-interests").textContent = PROFILE.interests || "";
  $("about-contact").innerHTML =
    '<a href="mailto:' + PROFILE.email + '">' + PROFILE.email + "</a>" +
    "<a href=\"tel:" + PROFILE.phone.replace(/[^0-9+]/g, "") + '">' + PROFILE.phone + "</a>" +
    '<a href="' + PROFILE.linkedin + '" target="_blank" rel="noopener">LinkedIn ↗</a>';
  $("about-skill-tags").innerHTML = SKILLS.map((s) => "<span>" + s + "</span>").join("");

  /* ---------- detail panel ---------- */

  function openPanel() {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    scrim.classList.remove("hidden");
  }

  function closePanel() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    scrim.classList.add("hidden");
  }

  $("panel-close").addEventListener("click", closePanel);
  scrim.addEventListener("click", closePanel);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closePanel();
  });

  function openItem(it) {
    const meta = TYPE_META[it.type];
    panelBody.innerHTML =
      '<div class="panel-hero" style="--type-color:' + meta.color + '">' +
      (it.image
        ? '<img src="' + it.image + '" alt="">'
        : '<span class="panel-glyph">' + glyphFor(it) + "</span>") +
      "</div>" +
      '<div class="panel-content" style="--type-color:' + meta.color + '">' +
      '<span class="panel-type">' + meta.label + "</span>" +
      '<h2 class="panel-title">' + it.title + "</h2>" +
      (it.org ? '<p class="panel-org">' + it.org + "</p>" : "") +
      '<p class="panel-date">' + (it.date || yearLabel(it)) + "</p>" +
      '<ul class="panel-details">' +
      it.details.map((d) => "<li>" + d + "</li>").join("") +
      "</ul>" +
      (it.tags.length
        ? '<p class="panel-section-label">Skills used</p><div class="panel-tags">' +
          it.tags.map((t) => "<button data-skill=\"" + t + '">' + t + "</button>").join("") +
          "</div>"
        : "") +
      (it.links && it.links.length
        ? '<p class="panel-section-label">Links</p><div class="panel-links">' +
          it.links.map((l) => '<a href="' + l.url + '" target="_blank" rel="noopener">' + l.label + " ↗</a>").join("") +
          "</div>"
        : "") +
      "</div>";
    panelBody.querySelectorAll("[data-skill]").forEach((b) =>
      b.addEventListener("click", () => openSkill(b.dataset.skill)));
    openPanel();
  }

  function openSkill(s) {
    const meta = TYPE_META.skill;
    const rel = skillItems[s];
    panelBody.innerHTML =
      '<div class="panel-hero" style="--type-color:' + meta.color + '">' +
      '<span class="panel-glyph">◆</span></div>' +
      '<div class="panel-content" style="--type-color:' + meta.color + '">' +
      '<span class="panel-type">Skill</span>' +
      '<h2 class="panel-title">' + s + "</h2>" +
      '<p class="panel-date">Used in ' + rel.length + " archive " +
      (rel.length === 1 ? "entry" : "entries") + "</p>" +
      '<p class="panel-section-label">Appears in</p>' +
      '<ul class="panel-related">' +
      rel
        .map((it) => {
          const m = TYPE_META[it.type];
          return (
            '<li><button data-item="' + it.id + '" style="--rel-color:' + m.color + '">' +
            '<span class="rel-type">' + m.label + " · " + yearLabel(it) + "</span>" +
            it.title + "</button></li>"
          );
        })
        .join("") +
      "</ul></div>";
    panelBody.querySelectorAll("[data-item]").forEach((b) =>
      b.addEventListener("click", () => {
        const it = ITEMS.find((x) => x.id === b.dataset.item);
        if (it) openItem(it);
      }));
    openPanel();
  }

  /* ---------- init ---------- */

  resetView();
  applyFilters();
})();
