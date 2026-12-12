/* SSK — small helpers: SSK loops + live clock */
(function () {
  "use strict";

  /* ---------- vertical strip (desktop top page) ----------
     30 rows x 40px = 1200px per cycle, row 12 is the highlighted one.
     Two cycles are rendered so the CSS loop is seamless. */
  var track = document.querySelector(".strip__track");
  if (track) {
    var ROWS = 30, HL = 12, html = "";
    for (var c = 0; c < 2; c++) {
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
  if (band) {
    var PERIOD = 485, out = "";
    for (var k = 0; k < 2; k++) {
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
  function setup() {
    items.forEach(function (box) {
      var track = box.querySelector(".news-track");
      var first = track && track.firstElementChild;
      if (!first) return;
      while (track.children.length > 1) track.removeChild(track.lastElementChild);
      box.classList.remove("is-marquee");
      if (!mq.matches) return;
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
  window.addEventListener("resize", setup);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
})();

/* about video: 0–13s loops back to the start; respect reduced motion */
(function () {
  var v = document.querySelector(".about-video video");
  if (v && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); v.controls = true; }
})();
