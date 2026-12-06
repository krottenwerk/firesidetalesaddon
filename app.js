(function () {
  "use strict";
  var ZONES = ["Durotar", "The Barrens", "Orgrimmar"];
  var TARGETS = ["Franky", "Vol'jin", "a stranger"];
  var MAX = 120;
  var state = { zi: 0, ti: 0, ch: "say", draft: "Fine night in {z}, {t}. Pull up a log, mon.", log: [] };
  var SEED = { text: "Coljin Tuskbane warms his hands at the fire.", cls: "c-emote" };

  function $(id) { return document.getElementById(id); }

  /* mobile menu */
  var burger = $("burger"), menu = $("ftmenu"), bpath = $("burgerpath");
  if (burger && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      bpath.setAttribute("d", open ? "M5 5L19 19M19 5L5 19" : "M3 6h18M3 12h18M3 18h18");
    };
    burger.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });
  }

  /* line editor (only on the home page) */
  var field = $("ftline");
  if (!field) return;

  function fill(s) {
    return s.split("{t}").join(TARGETS[state.ti]).split("{z}").join(ZONES[state.zi]).split("{p}").join("Coljin");
  }
  function fmt(ch, s) {
    var t = fill(s).trim() || "…";
    if (ch === "emote") return { text: "Coljin Tuskbane " + t, cls: "c-emote" };
    if (ch === "yell") return { text: "[Coljin Tuskbane] yells: " + t, cls: "c-yell" };
    return { text: "[Coljin Tuskbane] says: " + t, cls: "c-say" };
  }
  function pill(label, pressed, onClick, extra) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pill";
    b.textContent = label;
    if (pressed !== null) b.setAttribute("aria-pressed", pressed ? "true" : "false");
    if (extra) extra(b);
    b.addEventListener("click", onClick);
    return b;
  }
  function fillPills(id, items) {
    var host = $(id);
    host.textContent = "";
    items.forEach(function (b) { host.appendChild(b); });
  }
  function line(o) {
    var d = document.createElement("div");
    d.className = "cline " + o.cls;
    d.textContent = o.text;
    return d;
  }
  function renderPreview() {
    var p = fmt(state.ch, state.draft), el = $("preview");
    el.className = "cline " + p.cls;
    el.textContent = p.text;
    $("count").textContent = state.draft.length + " / " + MAX;
  }
  function renderLog() {
    var host = $("log");
    host.textContent = "";
    (state.log.length ? state.log : [SEED]).forEach(function (o) { host.appendChild(line(o)); });
  }
  function renderControls() {
    fillPills("chans", [["say", "Say"], ["emote", "Emote"], ["yell", "Yell"]].map(function (c) {
      return pill(c[1], state.ch === c[0], function () { state.ch = c[0]; renderControls(); renderPreview(); });
    }));
    fillPills("targets", TARGETS.map(function (t, i) {
      return pill(t, state.ti === i, function () { state.ti = i; renderControls(); renderPreview(); });
    }));
    fillPills("zones", ZONES.map(function (z, i) {
      return pill(z, state.zi === i, function () { state.zi = i; renderControls(); renderPreview(); });
    }));
  }
  function setDraft(text) {
    state.draft = text.slice(0, MAX);
    field.value = state.draft;
    renderPreview();
  }

  fillPills("examples", [
    ["Greet", "Well met, {t}! Da fire in {z} is warm tonight.", "say"],
    ["Emote", "grins at {t} and tosses a log onto the fire.", "emote"],
    ["Yell", "{z} will hear of dis, mon! FOR DA HORDE!", "yell"]
  ].map(function (e) {
    return pill(e[0], null, function () { state.ch = e[2]; setDraft(e[1]); renderControls(); });
  }));

  var tokHost = $("tokens");
  [["{t}", "target"], ["{z}", "zone"], ["{p}", "your name"]].forEach(function (k) {
    tokHost.appendChild(pill("+ " + k[0], null, function () {
      var d = state.draft;
      setDraft(d === "" || /\s$/.test(d) ? d + k[0] : d + " " + k[0]);
      field.focus();
    }, function (b) { b.classList.add("tok"); b.setAttribute("aria-label", "Add " + k[0] + ", " + k[1]); }));
  });

  field.addEventListener("input", function () { state.draft = field.value.slice(0, MAX); renderPreview(); });
  $("say").addEventListener("click", function () {
    var p = fmt(state.ch, state.draft);
    state.log = state.log.concat([p]).slice(-5);
    renderLog();
  });
  $("clear").addEventListener("click", function () { state.log = []; renderLog(); });

  field.value = state.draft;
  renderControls();
  renderPreview();
  renderLog();
})();
