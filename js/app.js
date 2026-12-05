// Fuglemater redesign: task tabs, model choice and saved checkboxes.
// Without JS every panel stays visible and the tab links scroll to their section.
(function () {
  "use strict";

  var TABS = ["handle", "bygg", "kveld"];
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  document.documentElement.classList.add("js");

  // ---------- Tabs ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function showTab(id, focus) {
    if (TABS.indexOf(id) < 0) id = "handle";
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
    document.body.setAttribute("data-tab", id);
    store.set("fm-tab", id);
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function (e) {
      e.preventDefault();
      var id = t.getAttribute("aria-controls");
      history.replaceState(null, "", "#" + id);
      showTab(id, false);
      window.scrollTo(0, 0);
    });
    t.addEventListener("keydown", function (e) {
      var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      var next = tabs[(i + step + tabs.length) % tabs.length];
      history.replaceState(null, "", "#" + next.getAttribute("aria-controls"));
      showTab(next.getAttribute("aria-controls"), true);
    });
  });

  function tabFromHash() {
    var h = location.hash.replace("#", "");
    if (TABS.indexOf(h) >= 0) return h;
    // Deep links to old section anchors open the tab that contains them.
    var el = h && document.getElementById(h);
    var panel = el && el.closest && el.closest('[role="tabpanel"]');
    return panel ? panel.id : null;
  }

  window.addEventListener("hashchange", function () {
    var id = tabFromHash();
    if (id) showTab(id, false);
  });
  showTab(tabFromHash() || store.get("fm-tab") || "handle", false);

  // ---------- Model choice and list filtering ----------
  var modelBtns = Array.prototype.slice.call(document.querySelectorAll(".model__btn"));
  var groups = Array.prototype.slice.call(document.querySelectorAll(".group[data-models]"));
  var buildParts = Array.prototype.slice.call(document.querySelectorAll("#bygg [data-models], #kveld [data-models]"));
  var pickFirst = document.querySelector(".pick-first");
  var showAllBtn = document.querySelector(".show-all");
  var showAll = false;
  var currentModel = null;

  function inModel(el, m) {
    return (" " + el.getAttribute("data-models") + " ").indexOf(" " + m + " ") >= 0;
  }

  function applyFilter() {
    groups.forEach(function (g) {
      g.hidden = !!currentModel && !showAll && !inModel(g, currentModel);
      if (!g.hidden && currentModel && inModel(g, currentModel)) g.open = true;
    });
    // The build panel always follows the chosen model ("Vis alle" only affects the shopping list).
    buildParts.forEach(function (el) {
      el.hidden = !!currentModel && !inModel(el, currentModel);
    });
    if (pickFirst) pickFirst.hidden = !!currentModel;
    if (showAllBtn) {
      showAllBtn.hidden = !currentModel;
      showAllBtn.textContent = showAll ? "Vis bare valgt modell" : "Vis alle varer";
      showAllBtn.setAttribute("aria-pressed", showAll ? "true" : "false");
    }
    updateBasket();
  }

  function setModel(m) {
    currentModel = m || null;
    modelBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-model") === m ? "true" : "false");
    });
    if (m) document.body.setAttribute("data-model", m);
    else document.body.removeAttribute("data-model");
    applyFilter();
  }

  modelBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-model");
      store.set("fm-model", m);
      showAll = false;
      setModel(m);
      // Jump to the list so the user sees what to buy.
      if (document.body.getAttribute("data-tab") === "handle") {
        var target = document.querySelector("#handle h2");
        if (target) target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      }
    });
  });

  if (showAllBtn) {
    showAllBtn.addEventListener("click", function () {
      showAll = !showAll;
      applyFilter();
    });
  }

  // ---------- Basket bar ----------
  var basket = document.querySelector(".basket");

  function formatKr(n) {
    return n.toFixed(2).replace(".", ",") + " kr";
  }

  function updateBasket() {
    if (!basket) return;
    if (!currentModel) { basket.hidden = true; return; }
    var rows = [];
    groups.forEach(function (g) {
      if (inModel(g, currentModel)) rows = rows.concat(Array.prototype.slice.call(g.querySelectorAll(".item")));
    });
    var done = 0, sum = 0, unknown = false;
    rows.forEach(function (r) {
      if (r.querySelector("input").checked) done++;
      var p = r.getAttribute("data-price");
      if (p) sum += parseFloat(p);
      else unknown = true;
    });
    if (currentModel === "ferdig") unknown = true;
    basket.querySelector(".basket__count").textContent = done + " av " + rows.length + " krysset av";
    basket.querySelector(".basket__sum").textContent =
      (unknown ? "Sum ca. " : "Sum ") + formatKr(sum) + (unknown ? " + brett" : "");
    basket.setAttribute("data-total-all", formatKr(sum));
    basket.hidden = false;
  }

  setModel(store.get("fm-model"));

  // ---------- "Tømt i kveld": a daily tick that resets itself the next day ----------
  var doneBtn = document.querySelector(".done-today__btn");
  var doneStatus = document.querySelector(".done-today__status");

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function renderDone() {
    if (!doneBtn) return;
    var saved = store.get("fm-emptied") || "";
    var parts = saved.split("|");
    var isToday = parts[0] === today();
    doneBtn.setAttribute("aria-pressed", isToday ? "true" : "false");
    doneBtn.textContent = isToday ? "✓ Tømt i kveld" : "Tømt i kveld";
    doneStatus.textContent = isToday
      ? "Tømt i dag kl. " + parts[1] + ". Trykk igjen for å angre."
      : "Trykk når presenningen er tømt.";
  }

  if (doneBtn) {
    doneBtn.addEventListener("click", function () {
      if (doneBtn.getAttribute("aria-pressed") === "true") {
        store.set("fm-emptied", "");
      } else {
        var d = new Date();
        var hm = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
        store.set("fm-emptied", today() + "|" + hm);
      }
      renderDone();
    });
    renderDone();
    document.addEventListener("visibilitychange", renderDone);
  }

  // ---------- Full-screen diagram viewer (no new tab) ----------
  var viewer = document.createElement("div");
  viewer.className = "viewer";
  viewer.hidden = true;
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Tegning i fullskjerm");
  viewer.innerHTML = '<button type="button" class="viewer__close" aria-label="Lukk">✕</button>';
  document.body.appendChild(viewer);
  var viewerClose = viewer.querySelector(".viewer__close");
  var lastOpener = null;

  function closeViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    var old = viewer.querySelector(".dg");
    if (old) old.remove();
    document.body.classList.remove("viewer-open");
    if (lastOpener) lastOpener.focus();
  }

  document.querySelectorAll(".figure__open").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var svg = a.closest(".figure").querySelector(".dg");
      if (!svg) return;
      e.preventDefault();
      lastOpener = a;
      var copy = svg.cloneNode(true);
      copy.removeAttribute("aria-labelledby");
      copy.setAttribute("aria-label", svg.querySelector("title").textContent);
      viewer.appendChild(copy);
      viewer.hidden = false;
      document.body.classList.add("viewer-open");
      viewerClose.focus();
    });
  });
  viewerClose.addEventListener("click", closeViewer);
  viewer.addEventListener("click", function (e) { if (e.target === viewer) closeViewer(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeViewer(); });

  // ---------- Printing: open every disclosure, restore afterwards ----------
  var closedForPrint = [];
  window.addEventListener("beforeprint", function () {
    closedForPrint = Array.prototype.filter.call(document.querySelectorAll("details:not([open])"), function (d) { return true; });
    closedForPrint.forEach(function (d) { d.open = true; });
  });
  window.addEventListener("afterprint", function () {
    closedForPrint.forEach(function (d) { d.open = false; });
  });

  // ---------- Saved checkboxes ----------
  document.querySelectorAll("input[data-k]").forEach(function (c) {
    var k = "fm-" + c.getAttribute("data-k");
    c.checked = store.get(k) === "1";
    c.addEventListener("change", function () {
      store.set(k, c.checked ? "1" : "0");
      updateBasket();
    });
  });

  // ---------- Reset: two taps, no dialog ----------
  var resetBtn = document.querySelector(".reset");
  var resetTimer = null;
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (!resetTimer) {
        resetBtn.textContent = "Trykk igjen for å nullstille";
        resetTimer = setTimeout(function () {
          resetBtn.textContent = "Nullstill listen";
          resetTimer = null;
        }, 4000);
        return;
      }
      clearTimeout(resetTimer);
      resetTimer = null;
      document.querySelectorAll("#handle input[data-k]").forEach(function (c) {
        c.checked = false;
        store.set("fm-" + c.getAttribute("data-k"), "0");
      });
      resetBtn.textContent = "Nullstill listen";
      updateBasket();
    });
  }
  updateBasket();


  // ---------- Welcome gift (Christmas) ----------
  // Shown once per day, Dec 1 - Jan 6. Tapping it unwraps, bursts confetti and reveals the page.
  // The same tap starts the music (see the music block's first-tap listener).
  (function () {
    var gift = document.querySelector(".gift");
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    var today = d.getFullYear() + "-" + (m + 1) + "-" + day;
    if (!gift || !(m === 11 || (m === 0 && day <= 6))) return;
    if (navigator.webdriver || store.get("fm-gift") === today) return;
    gift.hidden = false;
    document.documentElement.style.overflow = "hidden";
    var btn = gift.querySelector(".gift__btn");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function confetti() {
      var c = gift.querySelector(".gift__confetti"), x = c.getContext("2d");
      var w = c.width = innerWidth * devicePixelRatio, h = c.height = innerHeight * devicePixelRatio;
      var colors = ["#A8322A", "#E9A23B", "#2F5D50", "#3E6A8A", "#F7E3B8", "#FFFFFF"];
      var bits = [];
      for (var i = 0; i < 180; i++) {
        var a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 10) * devicePixelRatio;
        bits.push({ x: w / 2, y: h * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6 * devicePixelRatio,
          s: (5 + Math.random() * 7) * devicePixelRatio, r: Math.random() * 6, vr: Math.random() * .3 - .15,
          c: colors[i % colors.length] });
      }
      var start = performance.now();
      (function frame(now) {
        x.clearRect(0, 0, w, h);
        bits.forEach(function (b) {
          b.vy += .35 * devicePixelRatio; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
          x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c;
          x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore();
        });
        if (now - start < 2600) requestAnimationFrame(frame);
      })(start);
    }
    function close() {
      gift.classList.add("is-leaving");
      document.documentElement.style.overflow = "";
      setTimeout(function () { gift.hidden = true; }, 650);
    }
    btn.addEventListener("click", function () {
      store.set("fm-gift", today);
      if (reduce) { close(); return; }
      gift.classList.add("is-open");
      confetti();
      setTimeout(close, 1600);
    }, { once: true });
  })();

  // ---------- Christmas music (Dec 1 - Jan 6) ----------
  // "Glade jul" (Stille Nacht, Gruber 1818, public domain), synthesized as a music box.
  // Browsers block sound until the first tap, so it starts on the first touch anywhere.
  (function () {
    var btn = document.querySelector(".music");
    var AC = window.AudioContext || window.webkitAudioContext;
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    if (!btn || !AC || !(m === 11 || (m === 0 && day <= 6))) return;
    btn.hidden = false;
    var MIDI = { C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77 };
    var tune = "G4 3 A4 1 G4 2 E4 6 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 B4 6 C5 4 C5 2 G4 6 " +
      "A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 " +
      "D5 4 D5 2 F5 3 D5 1 B4 2 C5 6 E5 6 C5 3 G4 1 E4 2 G4 3 F4 1 D4 2 C4 12";
    var notes = [], parts = tune.split(" ");
    for (var i = 0; i < parts.length; i += 2) notes.push([MIDI[parts[i]], +parts[i + 1]]);
    var EIGHTH = 0.3, ctx = null, gain = null, timer = null, playing = false;

    function tone(midi, at, len) {
      var f = 440 * Math.pow(2, (midi - 69) / 12);
      [[1, 0.5], [2, 0.18], [3, 0.06]].forEach(function (h) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f * h[0];
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(h[1], at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(len, 0.6) + 0.8);
        o.connect(g); g.connect(gain);
        o.start(at); o.stop(at + Math.max(len, 0.6) + 0.9);
      });
    }
    function loop() {
      var t = ctx.currentTime + 0.1;
      notes.forEach(function (n) { tone(n[0], t, n[1] * EIGHTH); t += n[1] * EIGHTH; });
      var total = notes.reduce(function (a, n) { return a + n[1]; }, 0) * EIGHTH;
      timer = setTimeout(loop, (total + 2) * 1000);
    }
    function start() {
      if (!ctx) { ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0.25; gain.connect(ctx.destination); }
      ctx.resume(); playing = true; loop(); setUi();
    }
    function stop() {
      playing = false; clearTimeout(timer);
      if (ctx) { ctx.close(); ctx = null; }
      setUi();
    }
    function setUi() {
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.setAttribute("aria-label", playing ? "Stopp julemusikken" : "Spill julemusikk");
      btn.classList.toggle("is-on", playing);
    }
    setUi();
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (playing) { stop(); store.set("fm-music", "off"); } else { start(); store.set("fm-music", "on"); }
    });
    if (store.get("fm-music") !== "off") {
      var first = function (e) {
        document.removeEventListener("pointerdown", first, true);
        if (e.target.closest && e.target.closest(".music")) return;
        if (!playing) start();
      };
      document.addEventListener("pointerdown", first, true);
    }
  })();
})();
