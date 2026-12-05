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
})();
