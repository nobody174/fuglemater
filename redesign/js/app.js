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

  // ---------- Model choice ----------
  var modelBtns = Array.prototype.slice.call(document.querySelectorAll(".model__btn"));

  function setModel(m) {
    modelBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-model") === m ? "true" : "false");
    });
    if (m) document.body.setAttribute("data-model", m);
    else document.body.removeAttribute("data-model");
  }

  modelBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-model");
      store.set("fm-model", m);
      setModel(m);
    });
  });
  setModel(store.get("fm-model"));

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
    c.addEventListener("change", function () { store.set(k, c.checked ? "1" : "0"); });
  });
})();
