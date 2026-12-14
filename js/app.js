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

  // Money is summed in integer ore to avoid floating-point errors.
  function formatKr(ore) {
    return (ore / 100).toFixed(2).replace(".", ",") + " kr";
  }

  // A "checked so far" line under each group total ("Sum med presenninger").
  var checkedLines = Array.prototype.map.call(document.querySelectorAll(".group .total"), function (total) {
    var line = document.createElement("p");
    line.className = "total-checked";
    line.hidden = true;
    total.parentNode.insertBefore(line, total.nextSibling);
    return { el: line, group: total.closest(".group") };
  });

  function updateBasket() {
    if (!basket) return;
    if (!currentModel) {
      basket.hidden = true;
      checkedLines.forEach(function (l) { l.el.hidden = true; });
      return;
    }
    var rows = [];
    groups.forEach(function (g) {
      if (inModel(g, currentModel)) rows = rows.concat(Array.prototype.slice.call(g.querySelectorAll(".item")));
    });
    var done = 0, sum = 0, checkedSum = 0, unknown = false;
    rows.forEach(function (r) {
      var checked = r.querySelector("input").checked;
      if (checked) done++;
      // data-price is the price of the whole line, quantity included ("2 x ...").
      var p = r.getAttribute("data-price");
      if (!p) { unknown = true; return; }
      var ore = Math.round(parseFloat(p) * 100);
      sum += ore;
      if (checked) checkedSum += ore;
    });
    var approx = currentModel === "ferdig"; // Fyndiq prices vary, so the sum is approximate
    basket.querySelector(".basket__count").textContent = done + " av " + rows.length + " krysset av";
    var checkedText = "Krysset av: " + formatKr(checkedSum);
    basket.querySelector(".basket__sum").textContent = checkedText;
    basket.querySelector(".basket__total").textContent =
      (unknown || approx ? "av totalt ca. " : "av totalt ") + formatKr(sum) + (unknown ? " + varer uten pris" : "");
    checkedLines.forEach(function (l) {
      l.el.hidden = !inModel(l.group, currentModel);
      l.el.textContent = checkedText;
    });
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
  // Shown on every new visit (each scan of the QR code opens a new tab/session), Dec 1 - Jan 6;
  // not again after a reload in the same tab. Tapping it unwraps, bursts confetti and reveals the page.
  // The same tap starts the music (see the music block's first-tap listener).
  (function () {
    var gift = document.querySelector(".gift");
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    var today = d.getFullYear() + "-" + (m + 1) + "-" + day;
    if (!gift || !(m === 11 || (m === 0 && day <= 6))) return;
    // "?gave" in the URL always shows the gift (for testing and showing it off).
    var force = /[?&]gave\b/.test(location.search);
    var seen = false;
    try { seen = sessionStorage.getItem("fm-gift-seen") === "1"; } catch (e) {}
    if (!force && (navigator.webdriver || seen)) return;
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
      try { sessionStorage.setItem("fm-gift-seen", "1"); } catch (e) {}
      if (window.fmMusic) window.fmMusic.fadeOut(); // opening the gift ends the music
      if (reduce) { close(); return; }
      gift.classList.add("is-open");
      confetti();
      setTimeout(close, 1600);
    }, { once: true });
  })();

  // ---------- Christmas music (Dec 1 - Jan 6) ----------
  // "Glade jul" (Stille Nacht, Gruber 1818, public domain), arranged in code:
  // bell melody, bass, chord plucks and sleigh bells. No audio files.
  // iOS only allows sound to start inside a "click"/"touchend" handler, so it starts
  // from the gift tap, the first click anywhere, or the ♪ button.
  (function () {
    var btn = document.querySelector(".music");
    var AC = window.AudioContext || window.webkitAudioContext;
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    if (!btn || !AC || !(m === 11 || (m === 0 && day <= 6))) return;
    btn.hidden = false;

    var N = { C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67,
      A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, "F#3": 54, "F#4": 66 };
    // "We Wish You a Merry Christmas" (traditional English carol, public domain), 3/4 time in G.
    // Durations are in eighth notes; one bar = 6 eighths.
    var tune = ("D4 2 G4 2 G4 1 A4 1 G4 1 F#4 1 E4 2 E4 2 E4 2 A4 2 A4 1 B4 1 A4 1 G4 1 F#4 2 D4 2 D4 2 " +
      "B4 2 B4 1 C5 1 B4 1 A4 1 G4 2 E4 2 D4 1 D4 1 E4 2 A4 2 F#4 2 G4 6").split(" ");
    var PICKUP = 2;
    var bars = "G C D D G G D G".split(" ");
    var CH = { G: ["G3", "D4", "G4", "B4"], C: ["C3", "E4", "G4", "C5"], D: ["F#3", "F#4", "A4", "D5"] };
    var FIFTH = { G: "D4", C: "G3", D: "A3" };
    var E = 0.17; // seconds per eighth note (lively)
    var ctx = null, out = null, noise = null, timer = null, playing = false;

    function hz(n) { return 440 * Math.pow(2, (N[n] - 69) / 12); }
    function env(g, at, peak, len) {
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    }
    function bell(n, at, len) { // FM bell / glockenspiel
      var f = hz(n), car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
      car.frequency.value = f; mod.frequency.value = f * 3.5;
      mg.gain.setValueAtTime(f * 2.5, at); mg.gain.exponentialRampToValueAtTime(f * 0.1, at + len);
      mod.connect(mg); mg.connect(car.frequency); car.connect(g); g.connect(out);
      env(g, at, 0.32, Math.max(len, 0.5) + 0.6);
      car.start(at); mod.start(at); car.stop(at + len + 1.2); mod.stop(at + len + 1.2);
      var o = ctx.createOscillator(), g2 = ctx.createGain(); // octave sparkle
      o.type = "sine"; o.frequency.value = f * 2; o.connect(g2); g2.connect(out);
      env(g2, at, 0.08, 0.6); o.start(at); o.stop(at + 0.7);
    }
    function pluck(n, at, peak, len, type) {
      var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = type || "triangle"; o.frequency.value = hz(n);
      lp.type = "lowpass"; lp.frequency.value = 1800;
      o.connect(lp); lp.connect(g); g.connect(out);
      env(g, at, peak, len); o.start(at); o.stop(at + len + 0.05);
    }
    function sleigh(at, peak) {
      var s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; hp.type = "highpass"; hp.frequency.value = 7000;
      s.connect(hp); hp.connect(g); g.connect(out);
      env(g, at, peak, 0.12); s.start(at); s.stop(at + 0.15);
    }
    function song(t0) {
      var t = t0;
      for (var i = 0; i < tune.length; i += 2) { bell(tune[i], t, +tune[i + 1] * E); t += +tune[i + 1] * E; }
      bars.forEach(function (c, b) {
        var bt = t0 + (PICKUP + b * 6) * E;
        pluck(CH[c][0], bt, 0.35, 5 * E, "sine");            // bass on 1
        pluck(FIFTH[c], bt + 3 * E, 0.25, 2.5 * E, "sine");   // bass on 4
        [1, 2, 4, 5].forEach(function (k) {                    // chord plucks
          CH[c].slice(1).forEach(function (n) { pluck(n, bt + k * E, 0.05, 1.5 * E); });
        });
        for (var k = 0; k < 6; k++) sleigh(bt + k * E, k % 3 === 0 ? 0.22 : 0.1);
      });
      return (PICKUP + bars.length * 6) * E;
    }
    function loop() {
      var len = song(ctx.currentTime + 0.1);
      timer = setTimeout(loop, (len + 1.2) * 1000);
    }
    // Real recording first (US Army Chorus, "Silent Night", public domain US government work);
    // the synthesized music box is the fallback if the file cannot play.
    var rec = new Audio("audio/glade-jul.m4a");
    rec.loop = true; rec.preload = "none"; rec.volume = 0.8;
    var useRec = true; // real recording first; the synth is only a fallback if the file cannot play
    function startSynth() {
      if (!ctx) {
        ctx = new AC();
        out = ctx.createGain(); out.gain.value = 0.5;
        var comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
        var dta = noise.getChannelData(0); for (var i = 0; i < dta.length; i++) dta[i] = Math.random() * 2 - 1;
      }
      ctx.resume(); loop();
    }
    function start() {
      if (playing) return;
      playing = true; setUi();
      if (useRec) {
        var p = rec.play();
        if (p && p.catch) p.catch(function () { useRec = false; if (playing) startSynth(); });
      } else startSynth();
    }
    function stop() {
      playing = false; clearTimeout(timer);
      rec.pause();
      if (ctx) { ctx.close(); ctx = null; }
      setUi();
    }
    function setUi() {
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.setAttribute("aria-label", playing ? "Stopp julemusikken" : "Spill julemusikk");
      btn.classList.toggle("is-on", playing);
      var g = document.querySelector(".gift"); if (g) g.classList.toggle("music-on", playing);
    }
    setUi();
    var fadeTimer = null, stopTimer = null;
    function cancelFade() {
      clearInterval(fadeTimer); fadeTimer = null; clearTimeout(stopTimer); rec.volume = 0.8;
      if (out) out.gain.cancelScheduledValues(0), (out.gain.value = 0.5);
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      cancelFade();
      if (playing) stop(); else start();
    });
    // The note button starts the song (also on the gift screen); tapping the gift fades it out.
    function fadeOut() {
      if (!playing) return;
      cancelFade();
      if (!useRec && ctx) {
        out.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
        stopTimer = setTimeout(function () { cancelFade(); stop(); }, 1600);
        return;
      }
      fadeTimer = setInterval(function () {
        if (rec.volume > 0.08) { rec.volume = Math.max(0, rec.volume - 0.08); return; }
        cancelFade(); stop();
      }, 100);
    }
    window.fmMusic = { fadeOut: fadeOut };
  })();
})();
