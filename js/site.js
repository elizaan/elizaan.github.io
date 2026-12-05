(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- UpSet plot of the publications ----------
     Built from each paper's data-sets attribute, so a new paper only needs that attribute. */
  const SETS = [
    ["vis", "Visualization"],
    ["llm", "LLMs and agents"],
    ["scale", "Large-scale data"],
    ["access", "Accessibility"],
    ["study", "User studies"],
    ["health", "Health and society"],
  ];
  const label = Object.fromEntries(SETS);
  const papers = $$(".pub").map((el) => ({ el, sets: el.dataset.sets.split(" ") }));
  const groups = new Map();
  papers.forEach((p) => {
    const keys = SETS.map((s) => s[0]).filter((k) => p.sets.includes(k));
    const id = keys.join("+");
    if (!groups.has(id)) groups.set(id, { id, keys, papers: [] });
    groups.get(id).papers.push(p);
  });
  const columns = [...groups.values()].sort((a, b) => b.papers.length - a.papers.length || b.keys.length - a.keys.length);

  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.append(el);
    return el;
  };
  const LEFT = 150, COL = 46, ROW = 21, TOP = 58;
  const max = Math.max(...columns.map((c) => c.papers.length));
  const width = LEFT + columns.length * COL, height = TOP + SETS.length * ROW;
  const svg = make("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "group", "aria-label": "UpSet plot of publications by topic. Select a topic or a combination to filter the list." });

  let selected = null; // {type: "set" | "group", id}
  const controls = [];
  function control(el, type, id, name) {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", name);
    const go = () => select(type, id);
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
    controls.push({ el, type, id });
  }

  SETS.forEach(([key, name], i) => {
    const n = papers.filter((p) => p.sets.includes(key)).length;
    const g = make("g", { class: "row" }, svg);
    make("rect", { x: 0, y: TOP + i * ROW, width: LEFT - 6, height: ROW, fill: "transparent" }, g);
    make("text", { x: 0, y: TOP + i * ROW + 14 }, g).textContent = `${name} (${n})`;
    control(g, "set", key, `${name}, ${n} papers`);
  });
  columns.forEach((c, i) => {
    const x = LEFT + i * COL + COL / 2;
    const g = make("g", { class: "col" }, svg);
    make("rect", { class: "hit", x: x - COL / 2 + 2, y: 0, width: COL - 4, height }, g);
    const h = (c.papers.length / max) * 32;
    make("rect", { class: "bar", x: x - 8, y: TOP - 8 - h, width: 16, height: h }, g);
    make("text", { x, y: TOP - 12 - h, "text-anchor": "middle" }, g).textContent = c.papers.length;
    const rows = c.keys.map((k) => SETS.findIndex((s) => s[0] === k));
    if (rows.length > 1) make("line", { class: "link", x1: x, x2: x, y1: TOP + Math.min(...rows) * ROW + 10, y2: TOP + Math.max(...rows) * ROW + 10 }, g);
    SETS.forEach((s, r) => make("circle", { class: rows.includes(r) ? "dot in" : "dot", cx: x, cy: TOP + r * ROW + 10, r: 5.5 }, g));
    control(g, "group", c.id, `${c.keys.map((k) => label[k]).join(" and ")}, ${c.papers.length} papers`);
  });

  const figure = $(".upset"), text = $(".upset-text"), clear = $(".upset-clear");
  $(".upset-plot").append(svg);
  figure.hidden = false;

  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  function describe(shown) {
    if (!selected) {
      const top = SETS.map(([k, n]) => [n, papers.filter((p) => p.sets.includes(k)).length]).sort((a, b) => b[1] - a[1])[0];
      return `An UpSet plot of my ${papers.length} papers across ${SETS.length} topics. ${top[0]} is the largest set, with ${top[1]}. Click a topic or a column to filter. This text updates too, in the spirit of our UpSet description work.`;
    }
    const what = selected.type === "set" ? `include ${label[selected.id]}` : `fall exactly in ${list(groups.get(selected.id).keys.map((k) => label[k]))}`;
    return `${shown} of ${papers.length} papers ${what}.`;
  }
  function render() {
    let shown = 0;
    papers.forEach((p) => {
      const ok = !selected || (selected.type === "set" ? p.sets.includes(selected.id) : groups.get(selected.id).papers.includes(p));
      p.el.hidden = !ok;
      if (ok) shown += 1;
    });
    controls.forEach((c) => {
      const on = !!selected && selected.type === c.type && selected.id === c.id;
      c.el.classList.toggle("sel", on);
      c.el.setAttribute("aria-pressed", String(on));
    });
    $$(".topic").forEach((b) => b.setAttribute("aria-pressed", String(!!selected && selected.type === "set" && selected.id === b.dataset.set)));
    $(".extra").hidden = !!selected;
    text.textContent = describe(shown);
    clear.hidden = !selected;
  }
  function select(type, id) {
    selected = selected && selected.type === type && selected.id === id ? null : { type, id };
    render();
  }
  clear.addEventListener("click", () => { selected = null; render(); });
  $$(".topic").forEach((b) =>
    b.addEventListener("click", () => {
      select("set", b.dataset.set);
      if (selected) $("#publications").scrollIntoView();
    }),
  );
  render();

  // A link to a paper that is filtered out brings the full list back.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#pub-"]');
    if (a && selected) { selected = null; render(); }
  });

  /* ---------- figures: zoom toward the pointer on hover, open the viewer on click ---------- */
  $$(".pub-fig[data-figs]").forEach((frame) => {
    const img = $("img", frame);
    frame.addEventListener("pointermove", (e) => {
      const r = frame.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    });
  });
  const viewer = $(".viewer");
  if (typeof viewer.showModal === "function") {
    const stage = $(".stage", viewer), big = $("img", stage), tabs = $(".tabs", viewer), caption = $(".caption", viewer);
    let figs = [], at = 0;
    const show = (i) => {
      at = (i + figs.length) % figs.length;
      const f = figs[at];
      stage.classList.remove("full");
      big.src = f.src;
      big.alt = f.cap;
      big.width = f.w;
      big.height = f.h;
      caption.textContent = f.cap;
      $$("button", tabs).forEach((b, n) => b.setAttribute("aria-pressed", String(n === at)));
    };
    $$("[data-figs]").forEach((link) =>
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        figs = JSON.parse(link.dataset.figs);
        tabs.replaceChildren(
          ...figs.map((f, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = f.label;
            b.addEventListener("click", () => show(i));
            return b;
          }),
        );
        viewer.showModal();
        show(Number(link.dataset.at || 0));
      }),
    );
    big.addEventListener("click", () => stage.classList.toggle("full"));
    $(".close", viewer).addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
    });
  }

  /* ---------- BibTeX copy ---------- */
  if (navigator.clipboard) {
    $$(".copy").forEach((b) => {
      b.hidden = false;
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText($("pre", b.parentElement).textContent);
          b.textContent = "Copied";
        } catch {
          b.textContent = "Select the text to copy";
        }
      });
    });
  }

  /* ---------- publication figures: switch in place ---------- */
  $$(".fig-tabs").forEach((bar) => {
    const frame = $(".pub-fig", bar.parentElement), img = $("img", frame);
    const figs = JSON.parse(frame.dataset.figs);
    bar.hidden = false;
    $$("button", bar).forEach((b) =>
      b.addEventListener("click", () => {
        const f = figs[Number(b.dataset.i)];
        img.src = f.src;
        img.alt = f.cap;
        frame.href = f.src;
        frame.dataset.at = b.dataset.i;
        $$("button", bar).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      }),
    );
  });

  /* ---------- research mockups ---------- */
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const agent = $(".mock-agent");
  let timers = [];
  function ask(button) {
    $$(".asks button", agent).forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    $("[data-text]", agent).textContent = button.dataset.q;
    $("[data-reply]", agent).textContent = button.dataset.r;
    agent.dataset.view = button.dataset.view;
    timers.forEach(clearTimeout);
    const steps = $$(".steps li", agent);
    steps.forEach((li) => li.classList.toggle("done", still));
    timers = steps.map((li, i) => setTimeout(() => li.classList.add("done"), 250 + i * 380));
  }
  $$(".asks button", agent).forEach((b) => b.addEventListener("click", () => ask(b)));
  ask($(".asks button", agent));

  const slide = $(".mock-slide"), trace = $(".trace", slide);
  const region = (id) => {
    $$(".rois path", slide).forEach((p) => p.classList.toggle("on", p.dataset.roi === id));
    $$(".panel [data-roi]", slide).forEach((b) => b.classList.toggle("on", b.dataset.roi === id));
  };
  $$("[data-roi]", slide).forEach((el) => ["pointerenter", "focus", "click"].forEach((t) => el.addEventListener(t, () => region(el.dataset.roi))));
  const replay = () => {
    trace.classList.remove("play");
    trace.getBoundingClientRect();
    trace.classList.add("play");
  };
  $(".replay", slide).addEventListener("click", replay);
  slide.addEventListener("pointerenter", replay);

  const claims = $(".mock-claims"), chart = $(".chart", claims);
  const claim = (button) => {
    const lit = button.dataset.on.split(" ");
    chart.classList.add("focus");
    $$("rect", chart).forEach((r) => r.classList.toggle("lit", lit.includes(r.getAttribute("class").split(" ")[0])));
    $$(".claims button", claims).forEach((b) => b.classList.toggle("on", b === button));
  };
  $$(".claims button", claims).forEach((b) => ["pointerenter", "focus", "click"].forEach((t) => b.addEventListener(t, () => claim(b))));

  const upm = $(".mock-upset");
  $$(".ucol", upm).forEach((col) => {
    const pick = () => {
      $$(".ucol", upm).forEach((c) => c.classList.toggle("sel", c === col));
      $(".upm-text", upm).textContent = col.dataset.text;
    };
    ["pointerenter", "focus", "click"].forEach((t) => col.addEventListener(t, pick));
  });

  /* ---------- photo filter ---------- */
  const chips = $(".chips");
  chips.hidden = false;
  $$("button", chips).forEach((b) =>
    b.addEventListener("click", () => {
      $$("button", chips).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$(".strip a").forEach((a) => (a.hidden = b.dataset.kind !== "all" && a.dataset.kind !== b.dataset.kind));
    }),
  );

  /* ---------- top tabs: mark the section being read ---------- */
  const nav = $(".top nav"), links = $$('a[href^="#"]', nav), sections = links.map((a) => $(a.hash));
  let waiting = false, last = -1;
  function mark() {
    waiting = false;
    let current = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < window.innerHeight * 0.35) current = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    if (current === last) return;
    last = current;
    links.forEach((a, i) => a.classList.toggle("on", i === current));
    nav.scrollLeft = links[current].offsetLeft - nav.offsetLeft - 16;
  }
  window.addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
})();
