(async () => {
  const KEY = "xmas-reading-2026";
  const cal = document.getElementById("cal");
  const read = document.getElementById("read");
  const status = document.getElementById("status");

  let PLAN;
  try {
    const r = await fetch("data/readings.json");
    if (!r.ok) throw new Error(String(r.status));
    PLAN = await r.json();
  } catch {
    read.innerHTML =
      '<p class="err">The readings could not be loaded. If you opened this file directly, serve the folder instead (for example <code>python3 -m http.server</code>).</p>';
    return;
  }

  let done = new Set();
  try {
    done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    // Storage unavailable (private mode, blocked site data): progress just isn't saved.
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...done]));
    } catch {
      // See above.
    }
  };

  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const now = new Date();
  const todayDay = now.getMonth() === 11 && now.getDate() <= 25 ? now.getDate() : null;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let sel = 1;

  const fromHash = () => {
    const m = /^#day-(\d+)$/.exec(location.hash);
    const n = m && +m[1];
    return n >= 1 && n <= 25 ? n : null;
  };

  function drawCal() {
    cal.innerHTML = PLAN.map((p) => {
      const c = ["door"];
      if (p.day === todayDay) c.push("today");
      if (done.has(p.day)) c.push("done");
      if (p.day === sel) c.push("sel");
      if (p.day === 25) c.push("d25");
      const label = [
        p.day === 25 ? "25 · Christmas Day" : `Day ${p.day}`,
        p.day === todayDay ? "today" : "",
        esc(p.ref),
        done.has(p.day) ? "read" : "",
      ]
        .filter(Boolean)
        .join(", ");
      return `<button class="${c.join(" ")}" data-d="${p.day}" aria-label="${label}"${p.day === sel ? ' aria-current="true"' : ""}>${p.day === 25 ? "25 · Christmas Day" : p.day}</button>`;
    }).join("");
    const n = done.size;
    document.getElementById("pbar").style.width = (n / 25) * 100 + "%";
    document.getElementById("ptext").textContent = `${n} of 25 read`;
    document.getElementById("ptoday").textContent = todayDay
      ? `Today is Day ${todayDay}`
      : now.getMonth() === 11
        ? "Merry Christmas!"
        : "Starts December 1";
  }

  function drawRead() {
    const p = PLAN[sel - 1];
    const on = done.has(sel);
    const q = encodeURIComponent(p.ref.replace("–", "-"));
    read.innerHTML = `<p class="sec">${esc(p.section)}</p>
      <h2 tabindex="-1">Day ${p.day} · ${esc(p.ref)}</h2>
      <p class="date">December ${p.day}${p.day === todayDay ? " · Today" : ""}</p>
      <div class="text"><p>${p.verses.map(([v, t]) => `<sup>${v}</sup>${esc(t)}`).join(" ")}</p></div>
      <div class="acts">
        <button class="b mark${on ? " on" : ""}" id="mark" aria-pressed="${on}">${on ? "✓ Read" : "Mark as read"}</button>
        <a class="b" href="https://www.biblegateway.com/passage/?search=${q}&amp;version=NIV" target="_blank" rel="noopener">Other translations <span aria-hidden="true">↗</span><span class="sr-only">(opens in a new tab)</span></a>
      </div>
      <div class="nav">
        <button class="b" id="prev" ${sel === 1 ? "disabled" : ""}>← Day ${Math.max(1, sel - 1)}</button>
        <button class="b" id="next" ${sel === 25 ? "disabled" : ""}>Day ${Math.min(25, sel + 1)} →</button>
      </div>`;
  }

  // Both panes are rebuilt with innerHTML, which destroys the focused element.
  // `focus` says where keyboard focus should land afterwards so it isn't lost.
  function restoreFocus(focus) {
    const heading = read.querySelector("h2");
    let el = null;
    if (focus === "door") el = cal.querySelector(`[data-d="${sel}"]`);
    else if (focus && focus !== "heading") el = document.getElementById(focus);
    if (!el || el.disabled) el = heading;
    el.focus({ preventScroll: focus !== "heading" });
  }

  function go(d, { push = false, focus = null, announce = false } = {}) {
    sel = d;
    drawCal();
    drawRead();
    if (push) {
      try {
        history.replaceState(null, "", "#day-" + d);
      } catch {
        location.hash = "day-" + d;
      }
    }
    if (focus) restoreFocus(focus);
    if (announce) status.textContent = `Day ${d}, ${PLAN[d - 1].ref}`;
  }

  cal.addEventListener("click", (e) => {
    const b = e.target.closest(".door");
    if (!b) return;
    go(+b.dataset.d, { push: true });
    read.querySelector("h2").focus({ preventScroll: true });
    read.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
  });

  read.addEventListener("click", (e) => {
    const id = e.target.closest("button")?.id;
    if (id === "mark") {
      if (done.has(sel)) done.delete(sel);
      else done.add(sel);
      save();
      go(sel, { focus: "mark" });
    } else if (id === "prev" && sel > 1) go(sel - 1, { push: true, focus: "prev", announce: true });
    else if (id === "next" && sel < 25) go(sel + 1, { push: true, focus: "next", announce: true });
  });

  document.getElementById("reset").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.c) {
      done.clear();
      save();
      go(sel);
      b.textContent = "Reset progress";
      delete b.dataset.c;
      status.textContent = "Progress reset";
    } else {
      b.dataset.c = "1";
      b.textContent = "Tap again to reset";
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest("input, textarea, select")) return;
    const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    const d = sel + delta;
    if (!delta || d < 1 || d > 25) return;
    const active = document.activeElement;
    const focus = active?.classList.contains("door")
      ? "door"
      : read.contains(active)
        ? active.id || "heading"
        : null;
    go(d, { push: true, focus, announce: true });
  });

  addEventListener("hashchange", () => {
    const d = fromHash();
    if (d && d !== sel) go(d, { announce: true });
  });

  const firstUnread = PLAN.find((p) => !done.has(p.day))?.day || 25;
  go(fromHash() || todayDay || firstUnread);
})();
