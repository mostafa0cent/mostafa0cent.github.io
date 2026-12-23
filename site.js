(function () {
  var FA = "۰۱۲۳۴۵۶۷۸۹";
  var MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  var SLIDE_MS = 5500;

  function toFa(value) {
    return String(value).replace(/[0-9]/g, function (digit) {
      return FA[Number(digit)] || digit;
    });
  }

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function setupDate() {
    var node = document.querySelector(".utility time");
    if (!node) return;
    function tick() {
      var now = new Date();
      var parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Tehran",
      }).formatToParts(now);
      function read(type) {
        var part = parts.find(function (item) { return item.type === type; });
        return toFa(part ? part.value : "");
      }
      node.textContent = read("weekday") + " " + read("day") + " " + read("month") + " " + read("year");
      node.setAttribute("datetime", now.toISOString());
    }
    tick();
    window.setInterval(tick, 60000);
  }

  function setupTheme() {
    var button = document.querySelector('.utility button[type="button"]');
    if (!button) return;
    function current() {
      return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    }
    function paint() {
      button.textContent = current() === "dark" ? "حالت روشن" : "حالت تیره";
    }
    paint();
    button.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("sepehr-theme", next); } catch (e) {}
      paint();
    });
  }

  function setupMobileNav() {
    var wrap = document.querySelector(".mobile-nav");
    if (!wrap) return;
    var button = wrap.querySelector(".mobile-nav-toggle");
    var menu = wrap.querySelector("#mobile-menu");
    if (!button || !menu) return;
    function setOpen(open) {
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.textContent = open ? "بستن فهرست" : "فهرست بخش‌ها";
      if (open) menu.removeAttribute("hidden");
      else menu.setAttribute("hidden", "");
    }
    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
  }

  function setupSlider() {
    var root = document.querySelector(".news-slider");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll(".slider-slide"));
    if (!slides.length) return;
    var dots = Array.prototype.slice.call(root.querySelectorAll(".slider-dot"));
    var countNode = root.querySelector(".slider-count");
    var index = Math.max(0, slides.findIndex(function (slide) { return slide.classList.contains("is-active"); }));
    var hovered = false;
    var focused = false;
    var hidden = document.hidden;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = 0;
    var labelId = root.getAttribute("aria-labelledby") || "slider-heading";

    function titleNode(slide, active) {
      var body = slide.querySelector(".lead-story-body");
      var link = slide.querySelector(".lead-story-body a");
      var current = slide.querySelector("h1, .slider-slide-title");
      if (!body || !link || !current) return;
      var next = document.createElement(active ? "h1" : "p");
      if (active) {
        next.id = labelId;
        next.setAttribute("aria-live", "polite");
      } else {
        next.className = "slider-slide-title";
      }
      var anchor = link.cloneNode(true);
      anchor.tabIndex = active ? 0 : -1;
      next.appendChild(anchor);
      current.replaceWith(next);
    }

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        var active = slideIndex === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        titleNode(slide, active);
        var cta = slide.querySelector(".btn");
        if (cta) cta.tabIndex = active ? 0 : -1;
        slide.querySelectorAll("a").forEach(function (anchor) {
          if (!anchor.closest("h1, .slider-slide-title, .btn")) return;
          anchor.tabIndex = active ? 0 : -1;
        });
      });
      dots.forEach(function (dot, dotIndex) {
        dot.setAttribute("aria-selected", dotIndex === index ? "true" : "false");
      });
      if (countNode) countNode.textContent = toFa(index + 1) + " / " + toFa(slides.length);
      schedule();
    }

    function paused() {
      return hovered || focused || hidden || reduced || slides.length < 2;
    }

    function schedule() {
      window.clearTimeout(timer);
      if (paused()) return;
      timer = window.setTimeout(function () { show(index + 1); }, SLIDE_MS);
    }

    root.addEventListener("mouseenter", function () { hovered = true; schedule(); });
    root.addEventListener("mouseleave", function () { hovered = false; schedule(); });
    root.addEventListener("focusin", function () { focused = true; schedule(); });
    root.addEventListener("focusout", function (event) {
      if (!root.contains(event.relatedTarget)) {
        focused = false;
        schedule();
      }
    });
    root.addEventListener("keydown", function (event) {
      if (slides.length < 2) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index + 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index - 1);
      }
    });
    var prev = root.querySelector(".slider-nav");
    var buttons = root.querySelectorAll(".slider-nav");
    if (buttons[0]) buttons[0].addEventListener("click", function () { show(index - 1); });
    if (buttons[1]) buttons[1].addEventListener("click", function () { show(index + 1); });
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () { show(dotIndex); });
    });
    document.addEventListener("visibilitychange", function () {
      hidden = document.hidden;
      schedule();
    });
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncMotion() {
      reduced = motion.matches;
      schedule();
    }
    if (motion.addEventListener) motion.addEventListener("change", syncMotion);
    schedule();
  }

  function setupArticleActions() {
    var toolbar = document.querySelector(".toolbar");
    if (!toolbar) return;
    var title = (document.querySelector(".article h1") || {}).textContent || document.title;
    var buttons = toolbar.querySelectorAll("button");
    function pageUrl() { return window.location.href; }
    function share(base) {
      var url = encodeURIComponent(pageUrl());
      var text = encodeURIComponent(title.trim());
      window.open(base + (base.indexOf("?") >= 0 ? "&" : "?") + "url=" + url + "&text=" + text, "_blank", "noopener,noreferrer");
    }
    if (buttons[0]) buttons[0].addEventListener("click", function () { share("https://t.me/share/url"); });
    if (buttons[1]) buttons[1].addEventListener("click", function () { share("https://eitaa.com/share/url"); });
    if (buttons[2]) buttons[2].addEventListener("click", function () { share("https://ble.ir/share/url"); });
    if (buttons[3]) buttons[3].addEventListener("click", function () {
      var button = buttons[3];
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(pageUrl()).then(function () {
        button.textContent = "پیوند رونوشت شد";
        window.setTimeout(function () { button.textContent = "رونوشت پیوند"; }, 2000);
      }).catch(function () {});
    });
    if (buttons[4]) buttons[4].addEventListener("click", function () { window.print(); });
  }

  function loadIndex() {
    return fetch("/search-index.json").then(function (response) {
      if (!response.ok) throw new Error("index");
      return response.json();
    });
  }

  function setupSearch() {
    var main = document.querySelector("main.page");
    if (!main || !document.querySelector("form.search-page")) return;
    var params = new URLSearchParams(window.location.search);
    var query = (params.get("q") || "").trim().slice(0, 80);
    var input = document.querySelector("form.search-page input[name=q]");
    if (input) input.value = query;
    var slot = document.getElementById("search-results");
    if (!slot) return;
    if (query.length < 2) {
      slot.innerHTML = "<p>برای جست‌وجو دست‌کم دو نویسه وارد کنید.</p>";
      return;
    }
    loadIndex().then(function (items) {
      var needle = query.toLowerCase();
      var hits = items.filter(function (item) {
        return (item.title + " " + item.lead + " " + item.section + " " + item.body).toLowerCase().indexOf(needle) >= 0;
      });
      var html = '<p class="muted">' + toFa(hits.length) + " نتیجه برای «" + query.replace(/[<>&]/g, "") + "»</p>";
      if (!hits.length) html += "<p>نتیجه‌ای برای این جست‌وجو پیدا نشد.</p>";
      else {
        html += '<section><h2>اخبار</h2><div class="news-list">';
        hits.forEach(function (item) {
          html += '<a class="news-row" href="' + item.url + '"><img src="' + item.cover + '" alt=""/><span class="news-row-body"><span class="kicker">' + item.section + (item.sample ? " · نمونه" : "") + "</span><strong>" + item.title + '</strong><span class="muted">' + item.date + "</span></span></a>";
        });
        html += "</div></section>";
      }
      slot.innerHTML = html;
    }).catch(function () {
      slot.innerHTML = "<p>جست‌وجو در این نسخهٔ موقت در دسترس نیست.</p>";
    });
  }

  function setupArchive() {
    var form = document.querySelector("form.archive-filters");
    if (!form) return;
    var params = new URLSearchParams(window.location.search);
    ["bakhsh", "sal", "mah"].forEach(function (name) {
      var field = form.elements[name];
      if (field && params.get(name)) field.value = params.get(name);
    });
    var section = (form.elements.bakhsh && form.elements.bakhsh.value) || "";
    var year = (form.elements.sal && form.elements.sal.value) || "";
    var month = (form.elements.mah && form.elements.mah.value) || "";
    if (!section && !year && !month) return;
    loadIndex().then(function (items) {
      var byUrl = {};
      items.forEach(function (item) { byUrl[item.url] = item; });
      var rows = Array.prototype.slice.call(document.querySelectorAll("main .news-list .news-row"));
      var shown = 0;
      rows.forEach(function (row) {
        var item = byUrl[row.getAttribute("href")];
        var ok = !!item;
        if (ok && section && item.sectionSlug !== section) ok = false;
        if (ok && year && String(item.year) !== String(year)) ok = false;
        if (ok && month && String(item.month) !== String(month)) ok = false;
        row.hidden = !ok;
        if (ok) shown += 1;
      });
      var count = document.querySelector("main > p.muted");
      var counts = document.querySelectorAll("main > p.muted");
      if (counts[1]) counts[1].textContent = toFa(shown) + " خبر";
      else if (count) count.textContent = toFa(shown) + " خبر";
      var empty = document.getElementById("archive-empty");
      if (shown === 0) {
        if (!empty) {
          empty = document.createElement("p");
          empty.id = "archive-empty";
          empty.textContent = "خبری با این فیلتر پیدا نشد.";
          form.parentNode.insertBefore(empty, form.nextSibling.nextSibling);
        }
      } else if (empty) empty.remove();
    }).catch(function () {});
  }

  ready(function () {
    setupDate();
    setupTheme();
    setupMobileNav();
    setupSlider();
    setupArticleActions();
    setupSearch();
    setupArchive();
  });
})();
