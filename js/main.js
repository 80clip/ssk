/* SSK — small helpers: SSK loops + live clock */
(function () {
  "use strict";

  /* ---------- vertical strip (desktop top page) ----------
     30 rows x 40px = 1200px per cycle, row 12 is the highlighted one.
     Enough cycles are rendered to fill the window even at the start of the CSS loop. */
  var track = document.querySelector(".strip__track");
  function drawStrip(cycles) {
    var ROWS = 30, HL = 12, html = "";
    for (var c = 0; c < cycles; c++) {
      for (var i = 0; i < ROWS; i++) {
        if (i === HL) {
          html += '<div class="strip__row strip__row--hl"><span class="hl-shadow">SSK</span><span class="hl-face">SSK</span></div>';
        } else {
          html += '<div class="strip__row"><span>SSK</span></div>';
        }
      }
    }
    track.innerHTML = html;
    track.setAttribute("aria-hidden", "true");
  }

  /* ---------- horizontal band (mobile top page) ----------
     5 items x 97px = 485px per cycle, item 1 is the highlighted one. */
  var band = document.querySelector(".band__track");
  function drawBand(cycles) {
    var PERIOD = 485, out = "";
    for (var k = 0; k < cycles; k++) {
      var o = k * PERIOD;
      [0, 194, 291, 388].forEach(function (x) {
        out += '<span class="band__item" style="left:' + (o + x) + 'px">SSK</span>';
      });
      out += '<span class="band__item band__item--hl band__item--shadow" style="left:' + (o + 95) + 'px">SSK</span>';
      out += '<span class="band__item band__item--hl band__item--face" style="left:' + (o + 99) + 'px">SSK</span>';
    }
    band.innerHTML = out;
    band.setAttribute("aria-hidden", "true");
  }

  /* the loops start 1358px / 532px before the edge (see strip-down / band-right in style.css);
     redraw only when a bigger window needs more cycles */
  var stripCycles = 0, bandCycles = 0;
  function fillLoops() {
    var s = Math.max(2, Math.ceil((window.innerHeight + 1358) / 1200));
    var b = Math.max(2, Math.ceil((window.innerWidth + 532 + 12) / 485));
    if (track && s > stripCycles) drawStrip(stripCycles = s);
    if (band && b > bandCycles) drawBand(bandCycles = b);
  }
  if (track || band) {
    fillLoops();
    window.addEventListener("resize", fillLoops);
  }

  /* ---------- live clock (Japan time) ---------- */
  var clock = document.querySelector("[data-clock]");
  if (clock) {
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Tokyo",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false
    });
    var tick = function () {
      var p = {};
      fmt.formatToParts(new Date()).forEach(function (part) { p[part.type] = part.value; });
      var hh = p.hour === "24" ? "00" : p.hour;
      clock.textContent = p.month + "/" + p.day + "/" + p.year + " " + hh + ":" + p.minute + " JST";
    };
    tick();
    setInterval(tick, 1000 * 15);
  }
})();

/* news: on phones, entries are one line; ones that overflow scroll sideways */
(function () {
  "use strict";
  var items = document.querySelectorAll(".news-text");
  if (!items.length) return;
  var mq = window.matchMedia("(max-width: 767px)");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");   /* text wraps instead, see style.css */
  var lastWidth = window.innerWidth;
  function setup() {
    items.forEach(function (box) {
      var track = box.querySelector(".news-track");
      var first = track && track.firstElementChild;
      if (!first) return;
      while (track.children.length > 1) track.removeChild(track.lastElementChild);
      box.classList.remove("is-marquee");
      if (!mq.matches || still.matches) return;
      if (first.offsetWidth <= box.clientWidth) return;
      var copy = first.cloneNode(true); copy.setAttribute("aria-hidden", "true");
      track.appendChild(copy);
      var shift = first.offsetWidth + 40;
      box.style.setProperty("--marquee-shift", shift + "px");
      box.style.setProperty("--marquee-dur", (shift / 40).toFixed(1) + "s");
      box.classList.add("is-marquee");
    });
  }
  setup();
  /* phones fire resize whenever the address bar slides; only a new width should restart the scroll */
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    setup();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
})();

/* looping videos: respect reduced motion (stopped, with controls to play them) */
(function () {
  if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("video[autoplay]").forEach(function (v) {
    v.removeAttribute("autoplay"); v.pause(); v.controls = true;
  });
})();
