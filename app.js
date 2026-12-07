(function () {
  "use strict";
  var ZONES = ["Durotar", "The Barrens", "Orgrimmar", "Elwynn Forest", "Westfall", "Thousand Needles"];
  var RACES = [["Bronzebeard", "Dwarf"], ["Coljin", "Troll"], ["Grukk", "Orc"], ["Aldric", "Human"], ["Sylrin", "Night Elf"]];
  var CLASSES = ["Hunter", "Priest", "Druid", "Warlock"];
  var GUILD = "Fireside Circle";
  var TARGETS = ["Franky", "Vol'jin", "a stranger"];
  var MAX = 120;
  var state = { ri: 1, ci: 0, zi: 0, ti: 0, ch: "say", draft: "Fine night in {z}, {t}. Pull up a log, mon.", log: [] };
  var seed = function () { return { text: RACES[state.ri][0] + " warms their hands at the fire.", cls: "c-emote" }; };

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
    return s.split("{t}").join(TARGETS[state.ti]).split("{z}").join(ZONES[state.zi]).split("{me}").join(RACES[state.ri][0]).split("{p}").join(RACES[state.ri][0]).split("{race}").join(RACES[state.ri][1]).split("{class}").join(CLASSES[state.ci]).split("{guild}").join(GUILD);
  }
  function fmt(ch, s) {
    var t = fill(s).trim() || "…";
    var me = RACES[state.ri][0];
    if (ch === "emote") return { text: me + " " + t, cls: "c-emote" };
    if (ch === "yell") return { text: "[" + me + "] yells: " + t, cls: "c-yell" };
    return { text: "[" + me + "] says: " + t, cls: "c-say" };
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
    (state.log.length ? state.log : [seed()]).forEach(function (o) { host.appendChild(line(o)); });
  }
  function renderControls() {
    fillPills("races", RACES.map(function (r, i) {
      return pill(r[0] + " (" + r[1] + ")", state.ri === i, function () { state.ri = i; renderControls(); renderPreview(); renderLog(); });
    }));
    fillPills("classes", CLASSES.map(function (c, i) {
      return pill(c, state.ci === i, function () { state.ci = i; renderControls(); renderPreview(); });
    }));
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
    ["Yell", "{z} will hear of dis, mon! Come to da fire, {t}!", "yell"],
    ["Intro", "I am {me}, a {race} {class} of {guild}. Well met, {t}!", "say"]
  ].map(function (e) {
    return pill(e[0], null, function () { state.ch = e[2]; setDraft(e[1]); renderControls(); });
  }));

  var tokHost = $("tokens");
  [["{t}", "target"], ["{z}", "zone"], ["{me}", "your name"], ["{race}", "your race"], ["{class}", "your class"], ["{guild}", "your guild"]].forEach(function (k) {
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

  /* screenshot lightbox */
  var lb = $("lightbox");
  var openFull = function (src, alt) {
    if (!lb || !lb.showModal) return;
    var im = lb.querySelector("img");
    im.src = src; im.alt = alt || "";
    lb.showModal();
  };
  if (lb) {
    lb.addEventListener("click", function () { lb.close(); });
  }

  /* screenshot carousel (coverflow) */
  var cf = $("cf"), stage = $("cfstage");
  if (cf && stage && "IntersectionObserver" in window) {
    var slides = Array.prototype.slice.call(stage.children), n = slides.length;
    var cap = $("cfcap"), dotsBox = $("cfdots"), cur = 0, timer = null, inView = false, held = false;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dots = slides.map(function (s, i) {
      var d = document.createElement("button");
      d.type = "button"; d.setAttribute("aria-label", "Screenshot " + (i + 1));
      d.addEventListener("click", function () { go(i); });
      dotsBox.appendChild(d); return d;
    });
    var off = function (i) { var d = ((i - cur) % n + n) % n; return d > n / 2 ? d - n : d; };
    var layout = function () {
      var w = [], byOff = {};
      slides.forEach(function (s, i) { w[i] = s.firstChild.offsetWidth || s.offsetWidth; byOff[off(i)] = i; });
      var x = {}; x[0] = 0;
      for (var k = 1; k <= 2; k++) {
        [1, -1].forEach(function (sg) {
          var i = byOff[sg * k], p = byOff[sg * (k - 1)];
          if (i === undefined || p === undefined) return;
          var base = k === 1 ? w[p] * 0.3 : w[p] * 0.2;
          x[sg * k] = x[sg * (k - 1)] + sg * (base + w[i] * 0.3 + (k === 1 ? 14 : 0));
        });
      }
      slides.forEach(function (s, i) {
        var d = off(i), a = Math.abs(d), sg = d < 0 ? -1 : 1, vis = a <= 2;
        var tx = vis ? x[d] : sg * (x[sg * 2] || 0);
        s.style.transform = "translate(-50%,-50%) translateX(" + tx + "px) translateZ(" + (-a * 170) + "px) rotateY(" + (-sg * Math.min(a, 2) * 34 * (a ? 1 : 0)) + "deg)";
        s.style.opacity = a === 0 ? 1 : a === 1 ? 0.9 : a === 2 ? 0.55 : 0;
        s.style.filter = a === 0 ? "none" : "brightness(" + (a === 1 ? 0.62 : 0.42) + ")";
        s.style.zIndex = 10 - a;
        s.style.pointerEvents = vis ? "auto" : "none";
        s.classList.toggle("front", a === 0);
        var b = s.firstChild;
        b.tabIndex = a === 0 ? 0 : -1;
        b.setAttribute("aria-hidden", vis ? "false" : "true");
        dots[i].setAttribute("aria-current", a === 0 ? "true" : "false");
      });
      var f = slides[cur].firstChild;
      cap.firstChild.textContent = f.getAttribute("data-t");
      cap.lastChild.textContent = f.getAttribute("data-c");
    };
    var go = function (i) { cur = ((i % n) + n) % n; layout(); restart(); };
    var restart = function () {
      if (timer) clearInterval(timer);
      timer = null;
      if (inView && !held && !reduce) timer = setInterval(function () { cur = (cur + 1) % n; layout(); }, 4200);
    };
    cf.classList.add("on");
    layout();
    $("cfprev").addEventListener("click", function () { go(cur - 1); });
    $("cfnext").addEventListener("click", function () { go(cur + 1); });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(cur - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { go(cur + 1); e.preventDefault(); }
    });
    var sx = null, moved = false;
    stage.addEventListener("pointerdown", function (e) { sx = e.clientX; moved = false; held = true; restart(); });
    stage.addEventListener("pointerup", function (e) {
      if (sx !== null && Math.abs(e.clientX - sx) > 40) { moved = true; go(cur + (e.clientX < sx ? 1 : -1)); }
      sx = null; if (e.pointerType !== "mouse") { held = false; restart(); }
    });
    stage.addEventListener("pointercancel", function () { sx = null; held = false; restart(); });
    stage.addEventListener("click", function (e) {
      var b = e.target.closest(".cfbtn");
      if (!b || moved) { moved = false; return; }
      var i = slides.indexOf(b.parentNode);
      if (i === cur) openFull(b.getAttribute("data-full"), b.firstChild.alt); else go(i);
    });
    cf.addEventListener("mouseenter", function () { held = true; restart(); });
    cf.addEventListener("mouseleave", function () { held = false; restart(); });
    cf.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches(":focus-visible")) { held = true; restart(); } });
    cf.addEventListener("focusout", function () { held = false; restart(); });
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; restart(); }, { threshold: 0.4 }).observe(cf);
    window.addEventListener("resize", layout);
  }
})();
