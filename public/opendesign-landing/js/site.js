/* Creeper & Co — shared interactions
   Scroll reveal · topbar hide/show · mobile menu · route tabs · pricing toggle · form validation */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    els.forEach(function (el) {
      var delay = el.getAttribute("data-reveal-delay");
      if (delay) el.style.setProperty("--reveal-delay", delay);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Topbar is-scrolled shadow ---------- */
  function initTopbar() {
    var bar = document.querySelector("[data-topbar]");
    if (!bar) return;
    function update() { bar.classList.toggle("is-scrolled", window.pageYOffset > 8); }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    var bar = document.querySelector("[data-topbar]");
    var toggle = document.querySelector("[data-nav-toggle]");
    if (!bar || !toggle) return;
    toggle.addEventListener("click", function () {
      var open = bar.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) bar.classList.remove("is-hidden");
    });
    bar.querySelectorAll(".nav a[href]").forEach(function (a) {
      a.addEventListener("click", function () {
        bar.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Route tabs (services, docs, etc.) ---------- */
  function initRouteTabs() {
    function setIndicator(group) {
      var selected = group.querySelector("button[aria-selected='true']") || group.querySelector("button");
      if (!selected) return;
      group.style.setProperty("--route-indicator-x", selected.offsetLeft + "px");
      group.style.setProperty("--route-indicator-w", selected.offsetWidth + "px");
    }
    document.querySelectorAll("[data-route-tabs]").forEach(function (group) {
      var groupName = group.getAttribute("data-route-tabs");
      var tabs = Array.prototype.slice.call(group.querySelectorAll("button"));
      setIndicator(group);
      window.addEventListener("resize", function () { setIndicator(group); });
      tabs.forEach(function (tab) {
        function move() { group.style.setProperty("--route-indicator-x", tab.offsetLeft + "px"); group.style.setProperty("--route-indicator-w", tab.offsetWidth + "px"); }
        tab.addEventListener("mouseenter", move);
        tab.addEventListener("focus", move);
        tab.addEventListener("click", function () {
          var id = tab.getAttribute("data-route-id");
          tabs.forEach(function (item) { item.setAttribute("aria-selected", item === tab ? "true" : "false"); });
          document.querySelectorAll("[data-route-group='" + groupName + "']").forEach(function (panel) {
            panel.classList.toggle("active", panel.getAttribute("data-route-panel") === id);
          });
          setIndicator(group);
        });
      });
      group.addEventListener("mouseleave", function () { setIndicator(group); });
      group.addEventListener("focusout", function () { window.setTimeout(function () { setIndicator(group); }, 0); });
    });
  }

  /* ---------- Pricing month / year toggle ---------- */
  function initPricingToggle() {
    var sw = document.querySelector("[data-price-switch]");
    if (!sw) return;
    function setIndicator(btn) {
      sw.style.setProperty("--route-indicator-x", btn.offsetLeft + "px");
      sw.style.setProperty("--route-indicator-w", btn.offsetWidth + "px");
    }
    function apply(period) {
      document.querySelectorAll("[data-price]").forEach(function (el) {
        var v = el.getAttribute(period === "yearly" ? "data-yearly" : "data-monthly");
        if (v != null) el.textContent = v;
      });
      document.querySelectorAll("[data-price-note]").forEach(function (el) {
        var v = el.getAttribute(period === "yearly" ? "data-note-year" : "data-note-month");
        if (v != null) el.textContent = v;
      });
    }
    var initial = sw.querySelector("button[aria-selected='true']") || sw.querySelector("button");
    if (initial) { window.requestAnimationFrame(function () { setIndicator(initial); }); }
    window.addEventListener("resize", function () {
      var cur = sw.querySelector("button[aria-selected='true']") || sw.querySelector("button");
      if (cur) setIndicator(cur);
    });
    sw.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("mouseenter", function () { setIndicator(btn); });
      btn.addEventListener("focus", function () { setIndicator(btn); });
      btn.addEventListener("click", function () {
        var period = btn.getAttribute("data-period");
        sw.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        setIndicator(btn);
        apply(period);
      });
    });
    sw.addEventListener("mouseleave", function () {
      var cur = sw.querySelector("button[aria-selected='true']") || sw.querySelector("button");
      if (cur) setIndicator(cur);
    });
  }

  /* ---------- Docs: active section highlight + mobile nav ---------- */
  function initDocs() {
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-docs-link]"));
    if (!links.length) return;
    var map = {};
    links.forEach(function (l) { var id = l.getAttribute("href").slice(1); var s = document.getElementById(id); if (s) map[id] = l; });
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            links.forEach(function (l) { l.classList.remove("is-active"); });
            var active = map[entry.target.id];
            if (active) active.classList.add("is-active");
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });
      sections.forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- Form validation helper ---------- */
  function initForms() {
    document.querySelectorAll("form[data-validate]").forEach(function (form) {
      var status = form.querySelector("[data-form-status]");
      function fieldError(input, msg) {
        var wrap = input.closest(".field");
        var err = wrap && wrap.querySelector(".field-error");
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (err) err.textContent = msg || "";
      }
      function validate() {
        var ok = true; var firstBad = null;
        form.querySelectorAll("input, textarea, select").forEach(function (input) {
          if (!input.hasAttribute("required")) return;
          var val = (input.value || "").trim();
          var msg = "";
          if (!val) msg = "此项为必填。";
          else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = "请填写有效的邮箱地址。";
          else if (input.getAttribute("data-min") && val.length < +input.getAttribute("data-min")) msg = "至少 " + input.getAttribute("data-min") + " 个字符。";
          else if (input.getAttribute("data-match")) {
            var other = form.querySelector("#" + input.getAttribute("data-match"));
            if (other && other.value !== input.value) msg = "两次输入不一致。";
          }
          fieldError(input, msg);
          if (msg && !firstBad) firstBad = input;
          if (msg) ok = false;
        });
        if (firstBad) firstBad.focus();
        return ok;
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = validate();
        if (!status) return;
        if (!ok) { status.textContent = "请检查标红的字段后再继续。"; status.className = "form-status is-error"; return; }
        var done = form.getAttribute("data-success") || "已收到，我们会尽快回复。";
        status.textContent = done; status.className = "form-status is-ok";
        var mailto = form.getAttribute("data-mailto");
        if (mailto) {
          var parts = [];
          form.querySelectorAll("input, textarea, select").forEach(function (input) {
            if (input.type === "password" || input.type === "checkbox") return;
            var label = input.getAttribute("data-label") || input.name;
            if (label && (input.value || "").trim()) parts.push(label + "：" + input.value.trim());
          });
          var href = "mailto:" + mailto + "?subject=" + encodeURIComponent(form.getAttribute("data-subject") || "Creeper & Co") + "&body=" + encodeURIComponent(parts.join("\n"));
          window.setTimeout(function () { window.location.href = href; }, 250);
        }
      });
    });
  }

  function init() {
    initReveal(); initTopbar(); initMobileMenu(); initRouteTabs();
    initPricingToggle(); initDocs(); initForms();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
