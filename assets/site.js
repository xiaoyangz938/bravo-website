/* BRAVO — shared behaviour + page renderers (no dependencies) */
(function () {
  "use strict";
  var P = window.BRAVO_PROJECTS || [];
  var IMG = "assets/img/";
  var page = (document.querySelector("[data-page]") || document.body).getAttribute("data-page");

  /* Event dates read from the posters (used by the journal + ticker) */
  var DATES = {
    "gemgeneve-2026": ["2026-05-07", "GemGenève, Genève"],
    "black-stone-cherry": ["2024-11-06", "L'Olympia, Paris"],
    "bryan-adams-2026": ["2026-12-03", "Zénith, Paris"],
    "theodora-2026": ["2026-03-17", "Zénith, Nantes"],
    "tyler-the-creator-2025": ["2025-04-27", "Accor Arena, Paris"],
    "veronique-sanson-2024": ["2024-04-22", "Le Grand Rex, Paris"],
    "harlem-globetrotters-2027": ["2027-01-01", "Tournée 2027"],
    "keziah-jones-2026": ["2026-09-01", "Tournée 2026–27"],
    "richard-ashcroft-2026": ["2026-06-24", "Zénith, Paris"],
    "cypress-hill-2026": ["2026-06-18", "Accor Arena, Paris"],
    "deftones-2026": ["2026-01-29", "Adidas Arena, Paris"],
    "keren-ann-2026": ["2026-02-01", "Amour Tour 2026"],
    "lusaint-2026": ["2026-10-01", "Tournée octobre 2026"],
    "lusaint-2024": ["2024-05-29", "L'Archipel, Paris"],
    "axelle-red-2027": ["2027-02-01", "L'Olympia, Paris"],
    "rock-en-seine-2025": ["2025-08-20", "Domaine national de Saint-Cloud"],
    "rock-en-seine-2026": ["2026-08-26", "Domaine national de Saint-Cloud"]
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function bySlug(s) { for (var i = 0; i < P.length; i++) if (P[i].slug === s) return P[i]; return null; }
  function idx(p) { return P.indexOf(p) + 1; }
  function num(n) { return (n < 10 ? "0" : "") + n; }
  function ratio(img) { return img[1] / img[2]; }
  function ph(n) { var out = []; for (var i = 0; i < n; i++) out.push("XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"); return out.join(" "); }
  function frame(img, cls, eager) {
    return '<figure class="frame zoomable ' + (cls || "") + '" style="--ar:' + ratio(img).toFixed(4) + '" data-full="' + IMG + img[0] + '.jpg" data-cap="' + esc(img[3]) + '">' +
      '<img src="' + IMG + img[0] + '.jpg" width="' + img[1] + '" height="' + img[2] + '" alt="' + esc(img[3] || "") + '"' + (eager ? "" : ' loading="lazy"') + ' decoding="async">' +
      (img[3] ? '<span class="fmt">' + esc(img[3]) + "</span>" : "") + "</figure>";
  }

  /* ---------- portfolio model: tiers, what BRAVO did, credits, cross-filter facets ---------- */
  var TIERS = { "case": "Case study", "project": "Project" };
  var EVENT = { "Concert": "Concert", "Tournée": "Tour", "Festival": "Festival", "Salon international": "Trade show", "Spectacle sportif": "Live sport show" };
  var NOT_FORMAT = { "Photo sur site": 1, "Mockup": 1, "Stand GemGenève": 1 };
  function uniq(a) { return a.filter(function (v, k) { return v && a.indexOf(v) === k; }); }
  function formatsOf(p) { return uniq(p.imgs.map(function (im) { return im[3]; }).filter(function (f) { return !NOT_FORMAT[f]; })); }
  function cred(p, k) { return (p.credits && p.credits[k]) || []; }
  function tierOf(p) { return p.tier === "case" ? "case" : "project"; }
  function eventOf(p) { return EVENT[p.sector] || p.sector; }
  var FACETS = [
    ["artist", "Artist", function (p) { return cred(p, "artists"); }],
    ["event", "Event type", function (p) { return [eventOf(p)]; }],
    ["expertise", "Expertise", function (p) { return p.expertise || []; }],
    ["format", "Format", formatsOf],
    ["production", "Production", function (p) { return cred(p, "production"); }],
    ["type", "Case study / project", function (p) { return [TIERS[tierOf(p)]]; }],
    ["year", "Year", function (p) { return [p.year]; }]
  ];
  function filterHref(key, val) { return "projects.html?" + key + "=" + encodeURIComponent(val); }
  function linkList(key, vals) {
    return vals.map(function (v) { return '<a class="xlink" href="' + filterHref(key, v) + '">' + esc(v) + "</a>"; }).join("<br>");
  }

  /* "What BRAVO did": deliverables and expertise, shared by case studies and simple project pages */
  function contribution(p) {
    var f = formatsOf(p);
    return '<section class="contrib reveal"><div class="contrib-head"><span class="label">What BRAVO did</span></div>' +
      '<div class="contrib-body"><div><ul class="did">' + (p.did || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul></div>" +
      '<div><span class="label">Expertise</span><p>' + linkList("expertise", p.expertise || []) + "</p></div>" +
      '<div><span class="label">' + f.length + " formats</span><p>" + linkList("format", f) + "</p></div></div></section>";
  }

  /* credits: artists and production first; empty fields are left out */
  function creditsBlock(p) {
    var arts = cred(p, "artists"), prod = cred(p, "production");
    var cells = [
      [arts.length > 1 ? "Artists" : "Artist", arts.length ? linkList("artist", arts) : ""],
      ["Production", prod.length ? linkList("production", prod) : ""],
      ["Event", '<a class="xlink" href="' + filterHref("event", eventOf(p)) + '">' + esc(eventOf(p)) + "</a><br>" + esc(p.sub)],
      ["Venue", esc(p.venue)]
    ].filter(function (x) { return x[1]; });
    return '<section class="credits"><span class="label">Project credits</span><dl class="credits-grid">' +
      cells.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("") + "</dl></section>";
  }

  /* ---------- shared chrome ---------- */
  var SPK_ON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var SPK_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  var NAV = [["projects.html", "Projects", "projects"], ["journal.html", "Journal", "journal"], ["about.html", "About", "about"], ["contact.html", "Contact", "contact"]];
  var header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = '<div class="wrap"><a class="logo" href="index.html" aria-label="Bravo, accueil"><span class="logo-lockup"></span></a>' +
    '<nav class="nav" aria-label="Navigation principale">' + NAV.map(function (n) {
      return '<a class="nav-' + n[2] + '" href="' + n[0] + '"' + (page === n[2] || (page === "project" && n[2] === "projects") ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    }).join("") + '<button class="hdr-sound" type="button" id="hdr-sound" aria-pressed="false" aria-label="Sound"><span class="ico-on">' + SPK_ON + '</span><span class="ico-off">' + SPK_OFF + '</span></button>' +
    '<button class="theme-toggle" type="button" aria-label="Basculer thème clair / sombre"></button></nav></div>';
  document.body.insertBefore(header, document.body.firstChild);

  /* scroll memory: every page (and every project hash, every filter set) remembers where the visitor was */
  try { history.scrollRestoration = "manual"; } catch (e) {}
  function posKey() { return "bravo-pos:" + location.pathname + location.search + location.hash; }
  function savePos() { try { sessionStorage.setItem(posKey(), String(Math.round(scrollY))); } catch (e) {} }
  function savedPos() { try { return +sessionStorage.getItem(posKey()) || 0; } catch (e) { return 0; } }
  var saveT;
  addEventListener("scroll", function () { clearTimeout(saveT); saveT = setTimeout(savePos, 100); }, { passive: true });
  addEventListener("pagehide", savePos);
  document.addEventListener("click", function (e) { if (e.target.closest("a")) savePos(); }, true);

  /* back button on every page except home: previous page if it was on this site, otherwise the parent page */
  if (page !== "home") {
    var parent = page === "project" ? "projects.html" : "index.html";
    var logo = header.querySelector(".logo"), left = document.createElement("div");
    left.className = "hdr-left"; logo.parentNode.insertBefore(left, logo); left.appendChild(logo);
    left.insertAdjacentHTML("beforeend", '<a class="back" href="' + parent + '" aria-label="Back to the previous page"><span aria-hidden="true">←</span> Back</a>');
    left.querySelector(".back").addEventListener("click", function (e) {
      var internal = false;
      try { internal = document.referrer && new URL(document.referrer).origin === location.origin; } catch (er) {}
      if ((internal || window.__bravoHashNavs) && history.length > 1) { e.preventDefault(); e.stopPropagation(); history.back(); }
    }, true);
  }

  var footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = '<div class="wrap"><div class="foot-word" role="img" aria-label="Bravo"></div>' +
    '<div class="foot-grid"><div><span class="label">Social media</span><div class="socials"><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/" target="_blank" rel="noopener">LinkedIn</a></div></div>' +
    '<div class="mails"><div><span class="label">New business &amp; general inquiries</span><a href="mailto:hello@bravo.company">hello@BRAVO.company</a></div>' +
    '<div><span class="label">Editorial illustration commissions</span><a href="mailto:editorial@bravo.company">editorial@BRAVO.company</a></div>' +
    '<div><span class="label">Job applications</span><a href="mailto:apply@bravo.company">apply@BRAVO.company</a></div></div></div>' +
    '<div class="foot-base"><span>BRAVO © 2026</span><span>Paris</span></div></div>';
  document.body.appendChild(footer);

  /* ---------- theme ---------- */
  var root = document.documentElement;
  try { var saved = localStorage.getItem("bravo-theme"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  }
  $(".theme-toggle").addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("bravo-theme", next); } catch (e) {}
  });

  /* ---------- header hides on scroll down ---------- */
  var lastY = 0;
  addEventListener("scroll", function () {
    var y = scrollY;
    header.classList.toggle("is-hidden", y > 120 && y > lastY);
    lastY = y;
  }, { passive: true });

  /* ---------- renderers ---------- */
  function card(p, cls, opts) {
    opts = opts || {};
    var img = p.imgs[opts.imgIndex || 0];
    return '<a class="card ' + (cls || "") + '" href="project.html#' + p.slug + '" data-slug="' + p.slug + '">' +
      '<div style="position:relative">' + (opts.pill ? '<span class="pill">' + TIERS[tierOf(p)] + " " + num(idx(p)) + "</span>" : "") +
      frame(img, "", opts.eager).replace("zoomable", "") + "</div>" +
      '<div class="card-meta"><span class="card-title">' + esc(p.title) + '</span><span class="card-sub">' + esc(p.year) + "</span></div>" +
      '<div class="card-sub card-tags"><span>' + esc(eventOf(p)) + "</span><span>" + esc(p.sector === "Festival" ? p.client : (cred(p, "artists")[0] || p.client)) + "</span></div></a>";
  }

  var GATE = ""; /* sound is offered once per visitor by a small prompt, not over the hero (see wireSound) */
  function cellOf(im) { return '<div class="cell" style="flex:' + ratio(im).toFixed(4) + '">' + frame(im) + "</div>"; }
  function statementCell(text, plain) { return '<div class="cell statement' + (plain ? " plain" : "") + '" style="flex:.9"><p>' + esc(text) + "</p></div>"; }
  function textCell(text) { return '<div class="cell copy" style="flex:1.1"><p>' + esc(text) + "</p></div>"; }

  if (page === "home") {
    var H = window.BRAVO_HOME || [];
    var out = [];
    H.forEach(function (b) {
      if (b.t === "hero") out.push('<section class="hero">' + frame(b.img, "", true).replace("zoomable", "") + GATE + "</section>");
      else if (b.t === "intro") out.push('<section class="intro"><h1 class="kt kt-intro" data-fx="weight">' + b.title + '</h1><p class="lede">' + esc(b.text) + "</p></section>");
      else if (b.t === "full") out.push('<div class="row reveal full">' + cellOf(b.img) + "</div>");
      else if (b.t === "pair" || b.t === "row") out.push('<div class="row reveal">' + b.imgs.map(cellOf).join("") + "</div>");
      else if (b.t === "textcarousel") {
        out.push('<div class="row reveal text-img text-carousel">' + textCell(b.text) +
          '<div class="cell carousel" style="flex:1.25" data-carousel><div class="car-track">' +
          b.slides.map(function (im, k) {
            return '<figure class="car-slide frame zoomable" style="--ar:' + ratio(im).toFixed(4) + '" data-full="' + IMG + im[0] + '.jpg" data-cap="' + esc(im[3]) + '">' +
              '<img src="' + IMG + im[0] + '.jpg" alt="' + esc(im[3]) + '" loading="' + (k < 2 ? "eager" : "lazy") + '" draggable="false"><span class="car-cap">' + esc(im[3]) + "</span></figure>";
          }).join("") + '</div><div class="car-ui"><span class="label">' + esc(b.label || "On site") + '</span><span class="car-count">01 / ' + num(b.slides.length) + '</span>' +
          '<button type="button" class="car-btn" data-dir="-1" aria-label="Previous photo">←</button><button type="button" class="car-btn" data-dir="1" aria-label="Next photo">→</button></div></div></div>');
      }
      else if (b.t === "textimg") out.push('<div class="row reveal text-img">' + (b.side === "img-left" ? cellOf(b.img) + textCell(b.text) : textCell(b.text) + cellOf(b.img)) + "</div>");
      else if (b.t === "split") {
        var st = statementCell(b.statement, b.side.indexOf("plain") === 0);
        out.push('<div class="row reveal split">' + (/left$/.test(b.side) ? st + cellOf(b.img) : cellOf(b.img) + st) + "</div>");
      }
      else if (b.t === "caption") out.push('<p class="caption">' + esc(b.text) + "</p>");
      else if (b.t === "reel") {
        out.push('<div class="row reveal full"><div class="cell" style="flex:1"><div class="frame reel" style="--ar:1.7778">' +
          b.imgs.map(function (im, k) { return '<img src="' + IMG + im[0] + '.jpg" alt="' + esc(im[3]) + '" loading="lazy" class="' + (k === 0 ? "on" : "") + '">'; }).join("") +
          '<span class="reel-count">01 / ' + num(b.imgs.length) + "</span></div></div></div>");
      }
      else if (b.t === "work") {
        var p = bySlug(b.slug);
        out.push('<a class="work-head reveal" href="project.html#' + p.slug + '"><span class="pill">Work ' + b.n + '</span><span class="work-title">' + esc(p.title) + '</span><span class="work-sub">' + esc(p.sub) + '</span><span class="work-link">View project →</span></a>');
      }
      else if (b.t === "all") {
        out.push('<a class="all-projects reveal" href="projects.html"><span class="label">Index</span><span class="all-title">All projects <sup>' + P.length + '</sup></span><span class="all-strip">' +
          P.map(function (p) { var im = p.imgs[0]; return '<img src="' + IMG + im[0] + '.jpg" alt="" loading="lazy">'; }).join("") + "</span></a>");
      }
    });
    var works = H.filter(function (b) { return b.t === "work"; }).map(function (b) { return bySlug(b.slug); });
    var venues = works.map(function (p) { return p.venue; }).filter(function (v, k, a) { return a.indexOf(v) === k; });
    out.push('<section class="credits"><span class="label">Credits</span><dl class="credits-grid">' +
      "<div><dt>Clients</dt><dd>" + works.map(function (p) { return esc(p.client) + " (" + esc(p.year) + ")"; }).join("<br>") + "</dd></div>" +
      "<div><dt>Sector / Discipline</dt><dd>Salon international<br>Festival de musique<br>Identité, affiche, signalétique</dd></div>" +
      "<div><dt>Bravo team</dt><dd>Creative direction<br>Design, Motion<br>Development</dd></div>" +
      "<div><dt>Venues</dt><dd>" + venues.map(esc).join("<br>") + "</dd></div></dl></section>");
    var rel = P.filter(function (p) { return works.indexOf(p) < 0; });
    out.push('<section class="related"><div class="related-head"><span class="label">More projects</span><span class="label">Drag / swipe →</span></div><div class="rail" id="rail">' +
      rel.map(function (o) {
        var im = o.imgs[0];
        for (var j = 0; j < o.imgs.length; j++) if (ratio(o.imgs[j]) < 1) { im = o.imgs[j]; break; }
        return '<a class="card" href="project.html#' + o.slug + '"><div style="position:relative"><span class="pill">Project ' + num(idx(o)) + '</span><figure class="frame"><img src="' + IMG + im[0] + '.jpg" alt="" loading="lazy"></figure></div><div class="card-meta"><span class="card-title">' + esc(o.title) + '</span><span class="card-sub">' + esc(o.year) + "</span></div></a>";
      }).join("") + "</div></section>");
    $("#home").innerHTML = out.join("");
    /* reel: crossfade every 2.6s */
    $$(".reel").forEach(function (r) {
      var imgs = $$("img", r), k = 0, c = $(".reel-count", r);
      setInterval(function () {
        imgs[k].classList.remove("on"); k = (k + 1) % imgs.length; imgs[k].classList.add("on");
        c.textContent = num(k + 1) + " / " + num(imgs.length);
      }, 2600);
    });
    wireGate();
    wireRail();
    wireCarousels();
    runSplash();
  }

  if (page === "projects") {
    /* cross-filtering: OR inside one facet, AND across facets; counts follow the other active filters */
    var sel = {}, openKey = null, view = "grid";
    try { view = localStorage.getItem("bravo-view") || "grid"; } catch (e) {}
    var qs = new URLSearchParams(location.search);
    FACETS.forEach(function (f) { var v = qs.getAll(f[0]); if (v.length) sel[f[0]] = v; });
    if (qs.get("view")) view = qs.get("view");
    var facets = FACETS.filter(function (f) { return P.some(function (p) { return f[2](p).length; }); });
    function hit(p, except) {
      return facets.every(function (f) {
        var s = sel[f[0]]; if (!s || !s.length || f[0] === except) return true;
        var v = f[2](p); return s.some(function (x) { return v.indexOf(x) > -1; });
      });
    }
    function options(f) {
      var n = {};
      P.forEach(function (p) { if (hit(p, f[0])) f[2](p).forEach(function (v) { n[v] = (n[v] || 0) + 1; }); });
      (sel[f[0]] || []).forEach(function (v) { if (!(v in n)) n[v] = 0; });
      var all = uniq([].concat.apply([], P.map(f[2])));
      all.forEach(function (v) { if (!(v in n)) n[v] = 0; });
      return Object.keys(n).sort(function (a, b) {
        if (f[0] === "year") return b < a ? -1 : 1;
        return (n[b] - n[a]) || a.localeCompare(b);
      }).map(function (v) { return [v, n[v]]; });
    }
    function sync() {
      var q = new URLSearchParams();
      Object.keys(sel).forEach(function (k) { sel[k].forEach(function (v) { q.append(k, v); }); });
      var s = q.toString();
      try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "")); } catch (e) {}
    }
    function draw() {
      var list = P.filter(function (p) { return hit(p); });
      $("#facets").innerHTML = facets.map(function (f) {
        var n = (sel[f[0]] || []).length;
        return '<button class="facet" type="button" data-k="' + f[0] + '" aria-expanded="' + (openKey === f[0]) + '"' + (n ? ' data-on="true"' : "") + ">" +
          esc(f[1]) + (n ? " <sup>" + n + "</sup>" : "") + '<span class="caret" aria-hidden="true">▾</span></button>';
      }).join("");
      var panel = $("#facet-panel");
      var of = facets.filter(function (f) { return f[0] === openKey; })[0];
      panel.hidden = !of;
      if (of) {
        panel.innerHTML = options(of).map(function (o) {
          var on = (sel[of[0]] || []).indexOf(o[0]) > -1;
          return '<button class="chip" type="button" data-k="' + of[0] + '" data-v="' + esc(o[0]) + '" aria-pressed="' + on + '"' + (!o[1] && !on ? " disabled" : "") + ">" + esc(o[0]) + ' <span class="n">' + o[1] + "</span></button>";
        }).join("");
      }
      var act = [];
      facets.forEach(function (f) { (sel[f[0]] || []).forEach(function (v) { act.push('<button class="chip" type="button" aria-pressed="true" data-k="' + f[0] + '" data-v="' + esc(v) + '" aria-label="Remove ' + esc(f[1] + ": " + v) + '"><span class="muted-on">' + esc(f[1]) + ":</span> " + esc(v) + " ×</button>"); }); });
      $("#active").innerHTML = '<span class="label result-count">' + list.length + " / " + P.length + " projects</span>" + act.join("") +
        (act.length ? '<button class="clear" type="button" id="clear">Clear all</button>' : "");
      $$(".view-switch button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === view ? "true" : "false"); });
      var out = $("#index");
      if (!list.length) { out.className = "empty"; out.innerHTML = '<p class="lede">No project matches all these filters. <button class="clear" type="button" id="clear2">Clear filters</button></p>'; return; }
      if (view === "grid") {
        out.className = "grid";
        out.innerHTML = list.map(function (p, i) { return card(p, "span-4", { pill: true, eager: i < 6 }); }).join("");
      } else {
        out.className = "list";
        out.innerHTML = list.map(function (p) {
          return '<a class="list-row" href="project.html#' + p.slug + '" data-peek="' + IMG + p.imgs[0][0] + '.jpg"><span class="t">' + esc(p.title) + '</span><span class="s">' + esc(p.sub) + '</span><span class="d">' + esc(eventOf(p) + ", " + TIERS[tierOf(p)].toLowerCase()) + '</span><span class="y">' + esc(p.year) + "</span></a>";
        }).join("");
      }
    }
    function toggle(k, v) {
      var s = sel[k] = sel[k] || [], i = s.indexOf(v);
      if (i > -1) s.splice(i, 1); else s.push(v);
      if (!s.length) delete sel[k];
      sync(); draw();
    }
    $("#facets").addEventListener("click", function (e) {
      var b = e.target.closest(".facet"); if (!b) return;
      var k = b.getAttribute("data-k"); openKey = openKey === k ? null : k; draw();
    });
    document.addEventListener("click", function (e) {
      var c = e.target.closest("#facet-panel .chip, #active .chip"); if (c) { toggle(c.getAttribute("data-k"), c.getAttribute("data-v")); return; }
      if (e.target.closest("#clear, #clear2")) { sel = {}; sync(); draw(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openKey) { openKey = null; draw(); } });
    $(".view-switch").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      view = b.getAttribute("data-v"); try { localStorage.setItem("bravo-view", view); } catch (er) {}
      draw();
    });
    draw();
    /* cursor-following preview in list view */
    var peek = document.createElement("div"); peek.className = "peek"; peek.innerHTML = '<img alt="">'; document.body.appendChild(peek);
    var pimg = $("img", peek);
    $("#index").addEventListener("mousemove", function (e) {
      var row = e.target.closest(".list-row");
      if (!row) { peek.classList.remove("on"); return; }
      if (pimg.getAttribute("src") !== row.getAttribute("data-peek")) pimg.src = row.getAttribute("data-peek");
      peek.style.left = e.clientX + 140 + "px"; peek.style.top = e.clientY + "px";
      peek.classList.add("on");
    });
    $("#index").addEventListener("mouseleave", function () { peek.classList.remove("on"); });
  }

  if (page === "project") {
    function relatedBlock(p) {
      var html = "";
      var others = P.filter(function (o) { return o !== p; });
      /* related = shares an artist, client or production first, then same BRAVO role / industry */
      function score(o) {
        var n = 0;
        ["artists", "production"].forEach(function (k) { cred(o, k).forEach(function (v) { if (cred(p, k).indexOf(v) > -1) n += 4; }); });
        if (o.sector === p.sector) n += 1;
        if (o.industry === p.industry) n += 1;
        return n;
      }
      var rel = others.map(function (o, k) { return [o, score(o), k]; }).sort(function (a, b) { return (b[1] - a[1]) || (a[2] - b[2]); }).map(function (x) { return x[0]; });
      html += '<section class="related"><div class="related-head"><span class="label">Related projects</span><span class="label">Drag / swipe →</span></div><div class="rail" id="rail">' +
        rel.map(function (o) {
          var im = o.imgs[0];
          for (var j = 0; j < o.imgs.length; j++) if (ratio(o.imgs[j]) < 1) { im = o.imgs[j]; break; }
          return '<a class="card" href="project.html#' + o.slug + '"><div style="position:relative"><span class="pill">' + TIERS[tierOf(o)] + " " + num(idx(o)) + "</span>" +
            '<figure class="frame"><img src="' + IMG + im[0] + '.jpg" alt="" loading="lazy"></figure></div><div class="card-meta"><span class="card-title">' + esc(o.title) + '</span><span class="card-sub">' + esc(o.year) + "</span></div></a>";
        }).join("") + "</div></section>";

      return html;
    }
    function introBlock(p) {
      return '<section class="intro"><span class="label">' + TIERS[tierOf(p)] + " " + num(idx(p)) + " / " + num(P.length) + '</span><h1 class="h1">' + esc(p.title) + '</h1><p class="lede"><strong>' + esc(p.sub) + '</strong></p><p class="lede">' + esc(p.intro) + '</p><div class="facts">' +
        [[eventOf(p), "event"], [p.city], [p.year, "year"]].filter(function (f) { return f[0]; }).map(function (f) {
          return f[1] ? '<a class="pill" href="' + filterHref(f[1], f[0]) + '">' + esc(f[0]) + "</a>" : '<span class="pill">' + esc(f[0]) + "</span>";
        }).join("") + "</div></section>";
    }
    /* simple presentation: title, short text, BRAVO's contribution, then every format uncropped in justified rows */
    function renderSimple(p) {
      var rows = [], cur = [], sum = 0;
      p.imgs.forEach(function (im) {
        var r = ratio(im);
        if (cur.length && (sum + r > 2.9 || cur.length === 3)) { rows.push(cur); cur = []; sum = 0; }
        cur.push(im); sum += r;
      });
      if (cur.length) rows.push(cur);
      /* a lone leftover visual keeps the row height of the others instead of filling the full width */
      var target = 2.4, last = rows[rows.length - 1], lastSum = last.reduce(function (a, im) { return a + ratio(im); }, 0);
      if (rows.length > 1 && lastSum < target * .75) last.pad = target - lastSum;
      var html = introBlock(p) + contribution(p) +
        '<section class="formats"><div class="contrib-head"><span class="label">Formats delivered</span><span class="label">' + formatsOf(p).length + " formats, " + p.imgs.length + " visuals</span></div>" +
        '<div class="case">' + rows.map(function (r) {
          return '<div class="reveal row' + (r.length === 1 && !r.pad ? " full" : "") + '">' + (r.pad ? '<div class="cell" style="flex:' + (r.pad / 2).toFixed(4) + '" aria-hidden="true"></div>' : "") + r.map(function (im) { return '<div class="cell" style="flex:' + ratio(im).toFixed(4) + '">' + frame(im) + "</div>"; }).join("") +
            (r.pad ? '<div class="cell" style="flex:' + (r.pad / 2).toFixed(4) + '" aria-hidden="true"></div>' : "") + "</div>";
        }).join("") + "</div>" +
        '<p class="caption">' + esc(p.caption) + "</p></section>" +
        creditsBlock(p) + relatedBlock(p);
      $("#project").innerHTML = html;
      landProject();
      wireRail();
      wireReveal();
    }
    /* a click on another project goes to the top; Back / Forward lands where the visitor was */
    var hashNavs = 0, fwdClick = false, firstRender = true;
    document.addEventListener("click", function (e) { var a = e.target.closest('a[href^="project.html#"]'); if (a) fwdClick = true; }, true);
    function landProject() {
      if (firstRender) { firstRender = false; return; } /* initial load is handled by the page-wide restore */
      var y = fwdClick ? 0 : savedPos(); fwdClick = false;
      scrollTo(0, y);
      requestAnimationFrame(function () { scrollTo(0, y); });
    }
    var renderProject = function () {
      var slug = (location.hash || "").replace("#", "") || P[0].slug;
      var p = bySlug(slug) || P[0];
      document.title = p.title + " — Bravo";
      if (tierOf(p) !== "case") { renderSimple(p); return; }
      var imgs = p.imgs.slice();
      var heroI = 0;
      for (var i = 0; i < imgs.length; i++) if (ratio(imgs[i]) > 1.2) { heroI = i; break; }
      var hero = imgs.splice(heroI, 1)[0];
      var html = "";
      html += '<section class="hero">' + frame(hero, "", true).replace("zoomable", "") +
        GATE + '</section>';
      html += introBlock(p) + contribution(p);

      /* image rhythm: justified rows that keep every poster uncropped */
      var L = [], Pt = [];
      imgs.forEach(function (im) { (ratio(im) > 1.15 ? L : Pt).push(im); });
      var steps = ["full", "textimg", "statement", "pair", "full", "trio", "pair", "statement-r"];
      var rows = [], s = 0, guard = 0, statements = 0;
      function row(items, extra) { return '<div class="row ' + (extra || "") + '">' + items.join("") + "</div>"; }
      function cell(im) { return '<div class="cell" style="flex:' + ratio(im).toFixed(4) + '">' + frame(im) + "</div>"; }
      var sentences = p.body.split(/(?<=\.)\s+/), half = Math.ceil(sentences.length / 2), copies = 0;
      function copy() {
        var t = copies++ === 0 ? sentences.slice(0, half).join(" ") : (sentences.slice(half).join(" ") || p.caption);
        return '<div class="cell copy" style="flex:1.1"><p>' + esc(t) + "</p></div>";
      }
      function statement(dark) { return '<div class="cell statement" style="flex:.85"><p>' + esc(p.statement) + "</p></div>"; }
      while ((L.length || Pt.length) && guard++ < 60) {
        var st = steps[s++ % steps.length];
        if (st === "full" && L.length) rows.push(row([cell(L.shift())], "full"));
        else if (st === "textimg" && Pt.length) rows.push(row([copy(), cell(Pt.shift())], "text-img"));
        else if (st.indexOf("statement") === 0 && statements < 2 && (Pt.length || L.length)) {
          var im = Pt.length ? Pt.shift() : L.shift();
          statements++;
          rows.push(row(st === "statement" ? [cell(im), statement()] : [statement(), cell(im)], "split"));
          rows.push('<p class="caption">' + esc(p.caption) + "</p>");
        }
        else if (st === "pair" && Pt.length >= 2) rows.push(row([cell(Pt.shift()), cell(Pt.shift())], "pair"));
        else if (st === "trio" && Pt.length >= 3) rows.push(row([cell(Pt.shift()), cell(Pt.shift()), cell(Pt.shift())], "trio"));
        else if (!L.length && Pt.length === 1) rows.push(row([copy(), cell(Pt.shift())], "text-img"));
        else if (!Pt.length && L.length >= 2 && st === "pair") rows.push(row([cell(L.shift()), cell(L.shift())], "pair"));
      }
      if (statements === 0) rows.splice(Math.min(2, rows.length), 0, row([statement()], "solo"));
      html += '<section class="case">' + rows.map(function (r) { return r.replace('class="row', 'class="reveal row'); }).join("") + "</section>";

      html += creditsBlock(p);

      html += relatedBlock(p);

      $("#project").innerHTML = html;
      landProject();
      wireGate();
      wireRail();
      wireReveal();
      if (window.__bravoStatements) window.__bravoStatements();
      if (window.__bravoKinetic) window.__bravoKinetic();
    };
    addEventListener("hashchange", function () { hashNavs++; window.__bravoHashNavs = hashNavs; renderProject(); });
    renderProject();
  }

  if (page === "journal") {
    var entries = P.map(function (p) { return { p: p, d: DATES[p.slug] }; }).filter(function (e) { return e.d; })
      .sort(function (a, b) { return a.d[0] < b.d[0] ? 1 : -1; });
    var nd = new Date(), today = nd.getFullYear() + "-" + num(nd.getMonth() + 1) + "-" + num(nd.getDate());
    $("#journal").innerHTML = entries.map(function (e) {
      var d = e.d[0].split("-"), upcoming = e.d[0] > today;
      var img = e.p.imgs[0];
      return '<a class="entry reveal" href="project.html#' + e.p.slug + '"><span class="date">' + d[2] + "." + d[1] + "." + d[0] + "</span>" +
        '<div><span class="pill">' + (upcoming ? "Upcoming" : "Project") + '</span><h3>' + esc(e.p.title) + " — " + esc(e.d[1]) + '</h3><p>' + esc(e.p.journal) + "</p></div>" +
        '<figure class="frame"><img src="' + IMG + img[0] + '.jpg" alt="" loading="lazy"></figure></a>';
    }).join("");
  }

  /* ---------- interactions ---------- */
  var audioCtx = null, gainNode = null, soundOn = false, soundReady = false;
  function setSound(on) {
    soundOn = on;
    var hb = $("#hdr-sound");
    if (hb) { hb.hidden = false; hb.setAttribute("aria-pressed", on ? "true" : "false"); hb.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on"); hb.classList.toggle("is-on", on); }
    /* Placeholder ambience until the studio supplies a project track:
       a soft drone built with Web Audio, started only from a click. */
    try {
      if (on && !audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        audioCtx = new AC(); gainNode = audioCtx.createGain(); gainNode.gain.value = 0; gainNode.connect(audioCtx.destination);
        [110, 164.81, 220.5].forEach(function (f, i) {
          var o = audioCtx.createOscillator(); o.type = i === 2 ? "triangle" : "sine"; o.frequency.value = f;
          var g = audioCtx.createGain(); g.gain.value = i === 2 ? 0.05 : 0.12;
          var lfo = audioCtx.createOscillator(); lfo.frequency.value = 0.08 + i * 0.05;
          var lg = audioCtx.createGain(); lg.gain.value = 0.06; lfo.connect(lg); lg.connect(g.gain); lfo.start();
          o.connect(g); g.connect(gainNode); o.start();
        });
      }
      if (audioCtx) { audioCtx.resume && audioCtx.resume(); gainNode.gain.setTargetAtTime(on ? 0.18 : 0, audioCtx.currentTime, 0.4); }
    } catch (e) {}
  }
  /* Sound: one small prompt per visitor (bottom corner), the answer is remembered;
     afterwards only the speaker in the header. Browsers need a gesture before audio,
     so a remembered "on" resumes at the visitor's first click or key press. */
  function pref(v) { try { if (v === undefined) return localStorage.getItem("bravo-sound"); localStorage.setItem("bravo-sound", v); } catch (e) {} return null; }
  function wireGate() {}
  function wireSound() {
    var hb = $("#hdr-sound");
    hb.addEventListener("click", function () { setSound(!soundOn); pref(soundOn ? "on" : "off"); var t = $(".sound-prompt"); if (t) t.remove(); });
    var p = pref();
    if (p === "on") {
      hb.classList.add("is-on"); hb.setAttribute("aria-pressed", "true");
      var resume = function (e) { if (e.target.closest && e.target.closest("#hdr-sound")) return; removeEventListener("pointerdown", resume, true); removeEventListener("keydown", resume, true); setSound(true); };
      addEventListener("pointerdown", resume, true); addEventListener("keydown", resume, true);
      return;
    }
    if (p === "off") return;
    var t = document.createElement("div");
    t.className = "sound-prompt"; t.setAttribute("role", "dialog"); t.setAttribute("aria-label", "Sound");
    t.innerHTML = '<div class="gate-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p>BRAVO designs for music.<br>Browse with sound?</p>' +
      '<button class="btn" type="button" data-s="on">Play</button><button class="sp-no" type="button" data-s="off">No thanks</button>';
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("in"); }, 1200);
    t.addEventListener("click", function (e) {
      var b = e.target.closest("[data-s]"); if (!b) return;
      var on = b.getAttribute("data-s") === "on"; pref(on ? "on" : "off"); setSound(on);
      t.classList.remove("in"); setTimeout(function () { t.remove(); }, 400);
    });
  }
  wireSound();

  function wireRail() {
    var rail = $("#rail"); if (!rail) return;
    var down = false, x0 = 0, s0 = 0, moved = false;
    rail.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft; });
    addEventListener("pointermove", function (e) {
      if (!down) return; var dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { moved = true; rail.classList.add("dragging"); }
      rail.scrollLeft = s0 - dx;
    });
    addEventListener("pointerup", function () { if (!down) return; down = false; setTimeout(function () { rail.classList.remove("dragging"); }, 0); });
    rail.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  }

  function wireReveal() {
    var els = $$(".reveal:not(.seen)");
    if (!("IntersectionObserver" in window)) return;
    var vh = innerHeight;
    els.forEach(function (el) { if (el.getBoundingClientRect().top > vh) el.classList.add("below"); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove("below"); en.target.classList.add("seen"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }
  wireReveal();

  /* lightbox */
  document.addEventListener("click", function (e) {
    var f = e.target.closest(".zoomable"); if (!f || f.closest("a")) return;
    var lb = document.createElement("figure"); lb.className = "lightbox";
    lb.innerHTML = '<div><img src="' + f.getAttribute("data-full") + '" alt=""><figcaption>' + esc(f.getAttribute("data-cap") || "") + '<span class="lb-esc">Esc to close</span></figcaption></div>';
    document.body.appendChild(lb);
    function close() { lb.remove(); removeEventListener("keydown", key); }
    function key(ev) { if (ev.key === "Escape") close(); }
    lb.addEventListener("click", close); addEventListener("keydown", key);
  });

  /* page transition: orange curtain on internal navigation */
  var curtain = document.createElement("div"); curtain.className = "curtain"; document.body.appendChild(curtain);
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var href = a.getAttribute("href") || "";
    if (!/^[a-z-]+\.html/.test(href) || a.target) return;
    var samePage = href.split("#")[0] === (location.pathname.split("/").pop() || "index.html");
    if (samePage) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault(); curtain.classList.add("in");
    setTimeout(function () { location.href = href; }, 420);
  });
  addEventListener("pageshow", function () { curtain.classList.remove("in"); });

  /* came back (browser Back or our Back button): return to the remembered position */
  var navEntry = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
  if (navEntry && navEntry.type === "back_forward") {
    var backY = savedPos();
    if (backY) {
      scrollTo(0, backY);
      requestAnimationFrame(function () { scrollTo(0, backY); });
      addEventListener("load", function () { if (Math.abs(scrollY - backY) > 4) scrollTo(0, backY); });
    }
  }

  /* copy buttons (contact) */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]"); if (!b) return;
    var t = b.getAttribute("data-copy");
    var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy address"; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
  });

  /* ---------- split-screen type: words anchor (sticky) and gain weight as the row scrolls through ---------- */
  function wireStatements() {
    var items = $$(".statement p").filter(function (p) { return !p.getAttribute("data-split"); });
    items.forEach(function (p) {
      p.setAttribute("data-split", "1");
      p.setAttribute("aria-label", p.textContent);
      p.innerHTML = p.textContent.split(/\s+/).map(function (w) { return '<span class="w" aria-hidden="true">' + esc(w) + "</span>"; }).join(" ");
    });
    tickStatements();
  }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tickStatements() {
    var vh = innerHeight;
    $$(".statement p[data-split]").forEach(function (p) {
      var cell = p.parentNode, r = cell.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      /* 0 when the row's top enters the lower third, 1 when it reaches the upper third */
      var t = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.55)));
      if (reduce) t = 1;
      var ws = $$(".w", p), n = ws.length;
      ws.forEach(function (w, i) {
        var k = Math.max(0, Math.min(1, t * (n + 1) - i));
        w.style.fontWeight = Math.round(250 + 550 * k);
        w.style.opacity = (0.28 + 0.72 * k).toFixed(3);
        w.style.transform = "translateX(" + ((1 - k) * 0.35).toFixed(3) + "em)";
      });
      cell.style.setProperty("--fill", t.toFixed(3));
    });
  }
  var ticking = false;
  addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; tickStatements(); });
  }, { passive: true });
  addEventListener("resize", tickStatements);
  wireStatements();
  window.__bravoStatements = wireStatements;

  /* ---------- opening screen: the four pieces of the mark assemble, the figure bows, the wordmark follows ---------- */
  function runSplash() {
    var seen = false;
    try { seen = sessionStorage.getItem("bravo-splash") === "1"; } catch (e) {}
    if (seen || reduce) return;
    try { sessionStorage.setItem("bravo-splash", "1"); } catch (e) {}
    var PIECES = { /* left, top, width, height in % of the mark box */
      body: [1.842, 8.887, 53.07, 89.618, -60, 40, -38],
      leg: [33.158, 36.213, 40.0, 62.126, 10, 70, 24],
      foot: [65.526, 51.993, 32.895, 46.429, 70, 40, 30],
      head: [43.333, 1.661, 50.614, 36.794, 40, -70, -45]
    };
    var sp = document.createElement("div");
    sp.className = "splash"; sp.setAttribute("aria-hidden", "true");
    var html = '<div class="splash-stage"><div class="s-mark">';
    Object.keys(PIECES).forEach(function (k, i) {
      var v = PIECES[k];
      html += '<span class="s-piece s-' + k + '" style="left:' + v[0] + "%;top:" + v[1] + "%;width:" + v[2] + "%;height:" + v[3] + "%;--dx:" + v[4] + "vw;--dy:" + v[5] + "vh;--rot:" + v[6] + "deg;--d:" + (i * 90) + 'ms;-webkit-mask-image:url(assets/brand/piece-' + k + '.png);mask-image:url(assets/brand/piece-' + k + '.png)"></span>';
    });
    html += '</div><div class="s-word"></div></div><div class="splash-count"><span>Bravo</span><span class="splash-pct">000</span></div>';
    sp.innerHTML = html;
    document.body.appendChild(sp);
    document.documentElement.classList.add("splash-on");
    var pct = $(".splash-pct", sp), t0 = performance.now();
    (function count() {
      var k = Math.min(1, (performance.now() - t0) / 2100);
      pct.textContent = ("00" + Math.round(k * 100)).slice(-3);
      if (k < 1) requestAnimationFrame(count);
    })();
    requestAnimationFrame(function () { requestAnimationFrame(function () { sp.classList.add("go"); }); });
    var done = false;
    function finish() {
      if (done) return; done = true;
      /* fly the lockup into the header logo */
      var stage = $(".splash-stage", sp), logo = $(".logo-lockup");
      if (stage && logo) {
        var a = stage.getBoundingClientRect(), b = logo.getBoundingClientRect();
        var s = b.width / a.width;
        stage.style.transform = "translate(" + (b.left - a.left) + "px," + (b.top - a.top) + "px) scale(" + s + ")";
      }
      sp.classList.add("out");
      document.documentElement.classList.remove("splash-on");
      setTimeout(function () { sp.remove(); }, 1100);
    }
    sp.addEventListener("click", finish);
    setTimeout(finish, 2900);
  }

  /* ---------- on-site photo carousel: drag, buttons, autoplay; the next photo peeks in ---------- */
  function wireCarousels() {
    $$("[data-carousel]").forEach(function (c) {
      var track = $(".car-track", c), slides = $$(".car-slide", c), count = $(".car-count", c), i = 0, timer;
      function go(n, smooth) {
        i = (n + slides.length) % slides.length;
        track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: smooth === false ? "auto" : "smooth" });
        count.textContent = num(i + 1) + " / " + num(slides.length);
      }
      function play() { stop(); if (!reduceMotion()) timer = setInterval(function () { go(i + 1); }, 3200); }
      function stop() { clearInterval(timer); }
      $$(".car-btn", c).forEach(function (b) { b.addEventListener("click", function () { go(i + +b.getAttribute("data-dir")); play(); }); });
      var down = false, x0 = 0, s0 = 0, moved = false;
      track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft; stop(); });
      addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; c.classList.add("dragging"); } track.scrollLeft = s0 - dx; });
      addEventListener("pointerup", function () {
        if (!down) return; down = false; c.classList.remove("dragging");
        if (moved) {
          var best = 0, d = 1e9;
          slides.forEach(function (sl, k) { var dd = Math.abs(sl.offsetLeft - track.offsetLeft - track.scrollLeft); if (dd < d) { d = dd; best = k; } });
          go(best);
        }
        play();
      });
      track.addEventListener("click", function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
      track.addEventListener("scroll", function () {
        var best = 0, d = 1e9;
        slides.forEach(function (sl, k) { var dd = Math.abs(sl.offsetLeft - track.offsetLeft - track.scrollLeft); if (dd < d) { d = dd; best = k; } });
        if (best !== i) { i = best; count.textContent = num(i + 1) + " / " + num(slides.length); }
      }, { passive: true });
      c.addEventListener("mouseenter", stop); c.addEventListener("mouseleave", play);
      play();
    });
  }
  function reduceMotion() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }

  /* ---------- kinetic titles: each project has its own type behaviour (data-fx) ----------
     weight  – letters near the pointer go heavy, a slow wave sweeps through when idle
     wave    – letters ride a sine wave that swells around the pointer
     bounce  – letters jump in turn, like a festival crowd
     stretch – letters near the pointer stretch tall, like a condensed poster face
     split   – the title tears apart from the middle as you scroll
     scatter – letters scatter away from the pointer and drift as you scroll
     skew    – the title slants with scroll speed and pointer position
     track   – letter spacing opens up as you scroll
     rotate  – every letter turns to face the pointer */
  var KT = [], ptr = { x: -9999, y: -9999, on: false }, lastScroll = scrollY, vel = 0, t0 = performance.now();
  function seed(i) { var x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }
  function initKinetic() {
    $$(".kt[data-fx]:not([data-kt])").forEach(function (el) {
      el.setAttribute("data-kt", "1");
      var label = el.textContent;
      el.setAttribute("aria-label", label);
      var lines = el.innerHTML.split(/<br\s*\/?>/i);
      var idx = 0;
      el.innerHTML = lines.map(function (line) {
        var tmp = document.createElement("div"); tmp.innerHTML = line;
        return '<span class="kt-line" aria-hidden="true">' + tmp.textContent.split(" ").map(function (word) {
          return '<span class="kt-word">' + word.split("").map(function (ch) { return '<span class="kt-ch" data-i="' + (idx++) + '">' + esc(ch) + "</span>"; }).join("") + "</span>";
        }).join(" ") + "</span>";
      }).join("");
      KT.push({ el: el, fx: el.getAttribute("data-fx"), chars: $$(".kt-ch", el) });
    });
    KT = KT.filter(function (k) { return document.body.contains(k.el); });
  }
  addEventListener("resize", function () { KT.forEach(function (k) { k.chars.forEach(function (c) { c._o = null; }); }); });
  addEventListener("pointermove", function (e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = e.pointerType === "mouse"; }, { passive: true });
  document.addEventListener("pointerleave", function () { ptr.on = false; });
  function ktFrame(now) {
    var t = (now - t0) / 1000, vh = innerHeight;
    var dy = scrollY - lastScroll; lastScroll = scrollY; vel += (dy - vel) * 0.15;
    var calm = reduce;
    KT.forEach(function (k) {
      var r = k.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      /* sp: 0 while the title sits in the upper part of the screen, rising to 1 as it scrolls away */
      var sp = Math.max(0, Math.min(1, (vh * 0.45 - r.top) / (vh * 0.9)));
      var n = k.chars.length, mid = (n - 1) / 2;
      k.chars.forEach(function (c, i) {
        if (!c._o) c._o = [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2];
        var cx = r.left + c._o[0], cy = r.top + c._o[1];
        var dx = ptr.on ? cx - ptr.x : 9999, dyp = ptr.on ? cy - ptr.y : 9999;
        var d = Math.sqrt(dx * dx + dyp * dyp), near = Math.exp(-(d * d) / (2 * 160 * 160));
        var tf = "", wght = null;
        if (calm) { c.style.transform = ""; c.style.fontWeight = ""; return; }
        switch (k.fx) {
          case "weight":
            var idle = 0.5 + 0.5 * Math.sin(t * 1.6 - i * 0.35);
            wght = 160 + 740 * Math.max(near, ptr.on ? 0 : idle * 0.85);
            break;
          case "wave":
            tf = "translateY(" + (Math.sin(t * 2.2 + i * 0.55) * (0.04 + 0.16 * near + 0.1 * sp)).toFixed(3) + "em)";
            break;
          case "bounce":
            var ph = (t * 1.4 - i * 0.12) % 2.2; var hop = ph > 0 && ph < 0.5 ? Math.sin(ph / 0.5 * Math.PI) : 0;
            tf = "translateY(" + (-(hop * 0.12 + near * 0.18)).toFixed(3) + "em) rotate(" + ((seed(i) - 0.5) * 16 * near).toFixed(2) + "deg)";
            break;
          case "stretch":
            var sy = 0.82 + 0.95 * near + 0.25 * sp;
            tf = "scaleY(" + sy.toFixed(3) + ")";
            break;
          case "split":
            var side = i < mid ? -1 : 1, far = Math.abs(i - mid) / (mid || 1);
            tf = "translateX(" + (side * sp * (6 + 18 * far)).toFixed(2) + "vw) rotate(" + (side * sp * 8 * far).toFixed(2) + "deg)";
            break;
          case "scatter":
            var push = near * 0.9, ang = Math.atan2(dyp, dx);
            var sx = Math.cos(ang) * push + (seed(i) - 0.5) * sp * 3, syy = Math.sin(ang) * push + (seed(i + 7) - 0.5) * sp * 2.4;
            tf = "translate(" + sx.toFixed(3) + "em," + syy.toFixed(3) + "em) rotate(" + ((seed(i + 3) - 0.5) * 70 * (sp + near * 0.6)).toFixed(1) + "deg)";
            break;
          case "skew":
            var sk = Math.max(-28, Math.min(28, -vel * 0.9)) + (ptr.on ? (ptr.x / innerWidth - 0.5) * -18 : 0);
            tf = "skewX(" + sk.toFixed(2) + "deg)";
            break;
          case "track":
            tf = "translateX(" + ((i - mid) * (0.02 + sp * 0.28 + near * 0.12)).toFixed(3) + "em)";
            break;
          case "rotate":
            var a = ptr.on ? Math.atan2(dyp, dx) * 180 / Math.PI + 90 : Math.sin(t + i) * 8;
            tf = "rotate(" + (a * (ptr.on ? 0.35 * (0.4 + near) : 1)).toFixed(1) + "deg)";
            break;
        }
        c.style.transform = tf;
        if (wght !== null) c.style.fontWeight = Math.round(wght);
      });
    });
    requestAnimationFrame(ktFrame);
  }
  initKinetic();
  requestAnimationFrame(ktFrame);
  window.__bravoKinetic = initKinetic;

  /* ---------- custom cursor (mouse only): a dot that trails the pointer and turns into a labelled ring ---------- */
  (function () {
    if (!window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var dot = document.createElement("div"), ring = document.createElement("div");
    dot.className = "cur-dot"; ring.className = "cur-ring"; ring.innerHTML = '<span class="cur-label"></span>';
    dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring); document.body.appendChild(dot);
    document.documentElement.classList.add("has-cursor");
    var label = ring.firstChild, x = -100, y = -100, rx = -100, ry = -100, shown = false;
    function mode(t) {
      if (!t || !t.closest) return ["", ""];
      if (t.closest("input, textarea, select")) return ["text", ""];
      if (t.closest("#enter")) return ["play", "Play"];
      if (t.closest(".rail, .car-track")) return ["drag", "Drag"];
      if (t.closest(".zoomable")) return ["view", "View"];
      if (t.closest(".card, .work-head, .list-row, .entry, .press-card, .all-projects")) return ["open", "Open"];
      if (t.closest("a, button, .chip, [role=button]")) return ["link", ""];
      return ["", ""];
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!shown) { rx = x; ry = y; shown = true; document.documentElement.classList.add("cur-on"); }
      var m = mode(e.target);
      ring.className = "cur-ring" + (m[0] ? " is-" + m[0] : "");
      dot.className = "cur-dot" + (m[0] ? " is-" + m[0] : "");
      if (label.textContent !== m[1]) label.textContent = m[1];
    }, { passive: true });
    document.addEventListener("pointerleave", function () { shown = false; document.documentElement.classList.remove("cur-on"); });
    addEventListener("pointerdown", function () { ring.classList.add("is-down"); });
    addEventListener("pointerup", function () { ring.classList.remove("is-down"); });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();
  })();
})();
