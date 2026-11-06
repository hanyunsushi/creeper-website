/* Creeper & Co — shared interactions
   Scroll reveal · topbar hide/show · mobile menu · route tabs · pricing toggle · form validation */
(function () {
  "use strict";

  /* 组件绘制动画：逐帧响应尺寸变化，拆行完成后释放临时自然换行。 */
  if (!window.__kreeperViewportResizeReady) {
    window.__kreeperViewportResizeReady = true;
    var viewportResizeTimer = 0;
    window.addEventListener("resize", function () {
      document.documentElement.setAttribute("data-viewport-resizing", "true");
      window.clearTimeout(viewportResizeTimer);
      viewportResizeTimer = window.setTimeout(function () {
        document.documentElement.removeAttribute("data-viewport-resizing");
      }, 280);
    }, { passive: true });
  }

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var activeKreeperBrand = null;
  var activeKreeperBrandCleanup = null;
  var kreeperBrandRetryTimer = 0;
  var activeHeroInkTitle = null;
  var activeHeroInkTitleCleanup = null;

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
    var pending = els.filter(function (el) {
      var rect = el.getBoundingClientRect();
      var visible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (visible) el.classList.add("is-visible");
      return !visible;
    });
    if (!pending.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    pending.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Topbar is-scrolled shadow ---------- */
  function initTopbar() {
    var bar = document.querySelector("[data-topbar]");
    if (!bar) return;
    function update() { bar.classList.toggle("is-scrolled", window.pageYOffset > 8); }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Collaboration action menu ---------- */
  function initActionMenus() {
    document.querySelectorAll("[data-split-menu]").forEach(function (menu) {
      if (menu.getAttribute("data-split-menu-ready") === "true") return;
      var control = menu.querySelector("[data-split-menu-control]");
      var trigger = menu.querySelector(".split-trigger");
      var panel = menu.querySelector(".split-menu-panel");
      var items = panel ? Array.prototype.slice.call(panel.querySelectorAll("[role='menuitem']")) : [];
      var pointerInteraction = false;
      var suppressFocusOpen = false;
      if (!control || !trigger || !panel) return;
      menu.setAttribute("data-split-menu-ready", "true");

      function setOpen(open, focusFirst) {
        menu.classList.toggle("is-open", open);
        trigger.setAttribute("aria-expanded", open ? "true" : "false");
        panel.setAttribute("aria-hidden", open ? "false" : "true");
        items.forEach(function (item) { item.setAttribute("tabindex", open ? "0" : "-1"); });
        if (open) window.dispatchEvent(new Event("od-action-menu-open"));
        if (open && focusFirst && items[0]) items[0].focus();
      }

      trigger.addEventListener("pointerdown", function () {
        pointerInteraction = true;
      });
      trigger.addEventListener("pointercancel", function () {
        pointerInteraction = false;
      });
      trigger.addEventListener("click", function () {
        if (pointerInteraction) setOpen(!menu.classList.contains("is-open"), false);
        else setOpen(true, false);
        pointerInteraction = false;
      });
      control.addEventListener("mouseenter", function () { setOpen(true, false); });
      control.addEventListener("mouseleave", function () { setOpen(false, false); });
      trigger.addEventListener("focus", function () {
        if (!pointerInteraction && !suppressFocusOpen) setOpen(true, false);
      });
      control.addEventListener("focusout", function () {
        window.requestAnimationFrame(function () {
          if (!control.contains(document.activeElement)) setOpen(false, false);
        });
      });
      trigger.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setOpen(true, true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false, false);
        }
      });
      panel.addEventListener("keydown", function (event) {
        var index = items.indexOf(document.activeElement);
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false, false);
          suppressFocusOpen = true;
          trigger.focus();
          suppressFocusOpen = false;
        } else if (event.key === "ArrowDown" && items[index + 1]) {
          event.preventDefault();
          items[index + 1].focus();
        } else if (event.key === "ArrowUp" && items[index - 1]) {
          event.preventDefault();
          items[index - 1].focus();
        } else if (event.key === "Tab") {
          setOpen(false, false);
        }
      });
      document.addEventListener("pointerdown", function (event) {
        if (!menu.contains(event.target)) {
          setOpen(false, false);
        }
      });
      items.forEach(function (item) {
        item.addEventListener("click", function () { setOpen(false, false); });
      });
      window.addEventListener("od-account-menu-open", function () { setOpen(false, false); });
      window.addEventListener("od-mobile-nav-open", function () { setOpen(false, false); });
      setOpen(false, false);
    });
  }

  /* ---------- Bilingual hero ink title ---------- */
  function initHeroInkTitle() {
    var title = document.querySelector("[data-hero-ink-title]");
    if (!title) {
      if (activeHeroInkTitleCleanup) activeHeroInkTitleCleanup();
      return;
    }
    if (activeHeroInkTitle === title) return;
    if (activeHeroInkTitleCleanup) activeHeroInkTitleCleanup();

    var phrases = title.querySelectorAll(".hero-ink-title__phrase");
    Array.prototype.forEach.call(phrases, function (phrase) {
      var lines = phrase.textContent.replace(/\r\n?/g, "\n").split("\n");
      if (lines.length !== 2 || lines.some(function (lineText) { return !lineText.trim(); })) return;
      phrase.setAttribute("aria-label", lines.join(" "));
      phrase.textContent = "";
      var characterIndex = 0;
      lines.forEach(function (lineText, index) {
        var line = document.createElement("span");
        line.className = "hero-ink-title__line hero-ink-title__line--" + (index === 0 ? "one" : "two");
        line.setAttribute("aria-hidden", "true");
        Array.from(lineText).forEach(function (character) {
          var characterSpan = document.createElement("span");
          characterSpan.className = "hero-ink-title__char";
          characterSpan.style.setProperty("--char-index", String(characterIndex));
          characterSpan.textContent = character === " " ? "\u00a0" : character;
          line.appendChild(characterSpan);
          characterIndex += 1;
        });
        phrase.appendChild(line);
      });
    });

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncPlayback() {
      title.classList.toggle("is-paused", document.hidden);
      title.classList.toggle("is-reduced-motion", reducedMotion.matches);
    }

    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);
    activeHeroInkTitle = title;
    activeHeroInkTitleCleanup = function () {
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", syncPlayback);
      title.classList.remove("is-paused", "is-reduced-motion");
      if (activeHeroInkTitle === title) activeHeroInkTitle = null;
      if (activeHeroInkTitleCleanup) activeHeroInkTitleCleanup = null;
    };
    syncPlayback();
  }

  /* ---------- Kreeper compact wordmark ---------- */
  function initKreeperBrand() {
    var brand = document.querySelector("[data-kreeper-brand]");
    if (!brand) {
      if (activeKreeperBrandCleanup) activeKreeperBrandCleanup();
      return;
    }
    var label = brand.querySelector("[data-kreeper-brand-label]");
    var container = brand.querySelector("[data-kreeper-brand-lottie]");
    if (!label || !container) return;
    if (activeKreeperBrand === brand && brand.getAttribute("data-kreeper-lottie-initialized") === "true") return;
    if (activeKreeperBrandCleanup) activeKreeperBrandCleanup();
    if (!window.bodymovin) {
      var attempts = Number(brand.getAttribute("data-kreeper-lottie-attempts") || "0");
      if (attempts < 120 && !kreeperBrandRetryTimer) {
        brand.setAttribute("data-kreeper-lottie-attempts", String(attempts + 1));
        kreeperBrandRetryTimer = window.setTimeout(function () {
          kreeperBrandRetryTimer = 0;
          initKreeperBrand();
        }, 16);
      }
      return;
    }
    brand.setAttribute("data-kreeper-lottie-initialized", "true");
    brand.removeAttribute("data-kreeper-lottie-attempts");
    var expandedByInteraction = false;
    var animationFrame = 0;
    var lottieReady = false;
    var targetCollapsed = false;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var animation = window.bodymovin.loadAnimation({
      container: container,
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: "/opendesign-landing/assets/kreeper-logo-lottie-black.json?v=20261106-first-system",
      rendererSettings: { preserveAspectRatio: "xMinYMid meet" }
    });

    function syncAnimation() {
      if (!lottieReady) return;
      var targetFrame = targetCollapsed ? 18 : 0;
      if (reducedMotion.matches) {
        animation.goToAndStop(targetFrame, true);
        return;
      }
      if (Math.abs(animation.currentFrame - targetFrame) < 0.01) {
        animation.goToAndStop(targetFrame, true);
        return;
      }
      animation.playSegments([animation.currentFrame, targetFrame], true);
    }

    function setCollapsed(collapsed) {
      if (targetCollapsed === collapsed) return;
      targetCollapsed = collapsed;
      brand.classList.toggle("is-collapsed", collapsed);
      syncAnimation();
    }

    function update() {
      var docsPage = Boolean(document.querySelector(".od-static-page--docs"));
      setCollapsed(!docsPage && window.scrollY > 0 && !expandedByInteraction);
      animationFrame = 0;
    }

    function scheduleUpdate() {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(update);
    }

    function expand() {
      expandedByInteraction = true;
      update();
    }

    function restore() {
      expandedByInteraction = false;
      update();
    }

    function handleAnimationReady() {
      lottieReady = true;
      brand.classList.add("is-lottie-ready");
      syncAnimation();
    }

    function handleClick(event) {
      var plainClick = !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
      if (plainClick && window.location.pathname === "/") {
        event.preventDefault();
        try {
          window.sessionStorage.removeItem("creeper-scroll-position:/");
        } catch (_error) {
          // Session storage can be unavailable without affecting normal navigation.
        }
        expand();
        var homeScrollEvent = new Event("od-scroll-home", { cancelable: true });
        if (window.dispatchEvent(homeScrollEvent)) {
          window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        }
        return;
      }
      if (window.matchMedia("(hover: none)").matches && brand.classList.contains("is-collapsed")) {
        event.preventDefault();
        expand();
        return;
      }
      if (plainClick) {
        try {
          window.sessionStorage.removeItem("creeper-scroll-position:/");
        } catch (_error) {
          // Session storage can be unavailable without affecting normal navigation.
        }
      }
    }

    function cleanup() {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", scheduleUpdate);
      reducedMotion.removeEventListener("change", syncAnimation);
      brand.removeEventListener("mouseenter", expand);
      brand.removeEventListener("mouseleave", restore);
      brand.removeEventListener("focusin", expand);
      brand.removeEventListener("focusout", restore);
      brand.removeEventListener("click", handleClick);
      animation.removeEventListener("DOMLoaded", handleAnimationReady);
      animation.destroy();
      brand.removeAttribute("data-kreeper-lottie-initialized");
      brand.classList.remove("is-lottie-ready");
      if (activeKreeperBrand === brand) {
        activeKreeperBrand = null;
        activeKreeperBrandCleanup = null;
      }
    }

    activeKreeperBrand = brand;
    activeKreeperBrandCleanup = cleanup;
    brand.setAttribute("aria-label", (label.textContent || "Kreeper & Co").trim());
    animation.addEventListener("DOMLoaded", handleAnimationReady);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    reducedMotion.addEventListener("change", syncAnimation);
    brand.addEventListener("mouseenter", expand);
    brand.addEventListener("mouseleave", restore);
    brand.addEventListener("focusin", expand);
    brand.addEventListener("focusout", restore);
    brand.addEventListener("click", handleClick);
    update();
  }

  /* ---------- KO TV mnemonic ---------- */
  function initKoTvMnemonic() {
    var container = document.querySelector("[data-ko-tv-animation]");
    if (!container || container.getAttribute("data-ko-tv-ready") === "true") return;
    if (!window.bodymovin) {
      var attempts = Number(container.getAttribute("data-ko-tv-attempts") || "0");
      if (attempts < 120) {
        container.setAttribute("data-ko-tv-attempts", String(attempts + 1));
        window.setTimeout(initKoTvMnemonic, 16);
      }
      return;
    }
    container.setAttribute("data-ko-tv-ready", "true");
    var animation = window.bodymovin.loadAnimation({
      container: container,
      renderer: "svg",
      loop: !reduceMotion,
      autoplay: !reduceMotion,
      path: "/opendesign-landing/assets/ko-tv-mnemonic.json",
      rendererSettings: { preserveAspectRatio: "xMidYMid slice" }
    });
    function syncKoTvViewport() {
      var svg = container.querySelector("svg");
      if (!svg) return;
      svg.style.setProperty("width", container.clientWidth + "px", "important");
      svg.style.setProperty("height", container.clientHeight + "px", "important");
    }
    animation.addEventListener("DOMLoaded", syncKoTvViewport);
    if ("ResizeObserver" in window) {
      new ResizeObserver(syncKoTvViewport).observe(container);
    } else {
      window.addEventListener("resize", syncKoTvViewport);
    }
    if (reduceMotion) {
      animation.addEventListener("DOMLoaded", function () { animation.goToAndStop(0, true); });
    }
  }

  /* ---------- Pillar camera ---------- */
  function initPillarCamera() {
    var camera = document.querySelector("[data-pillar-camera]");
    var rows = Array.prototype.slice.call(document.querySelectorAll("[data-pillar-key]"));
    if (!camera || !rows.length) return;

    function activate(row) {
      var key = row.getAttribute("data-pillar-key");
      if (!key) return;
      camera.setAttribute("data-active-pillar", key);
      rows.forEach(function (item) {
        var selected = item === row;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", selected ? "true" : "false");
      });
    }

    function reset() {
      camera.removeAttribute("data-active-pillar");
      rows.forEach(function (item) {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });
    }

    rows.forEach(function (row) {
      row.addEventListener("pointerenter", function () { activate(row); });
      row.addEventListener("pointerleave", reset);
      row.addEventListener("focusin", function () { activate(row); });
      row.addEventListener("focusout", function () {
        requestAnimationFrame(function () {
          if (!row.contains(document.activeElement)) reset();
        });
      });
      row.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate(row);
        }
      });
    });
  }

  /* ---------- 悬浮下拉菜单：桌面悬浮，触屏点击；触发器只控制菜单 ---------- */
  function initMobileMenu() {
    var bar = document.querySelector("[data-topbar]");
    var toggle = document.querySelector("[data-nav-toggle]");
    if (!bar || !toggle) return;
    var nav = bar.querySelector(".nav");
    if (!nav) return;
    var serviceMenu = bar.querySelector(".nav-demo");
    var serviceTrigger = serviceMenu && serviceMenu.querySelector("[data-od-id='nav-services-trigger']");
    var compactViewport = window.matchMedia("(max-width: 900px)");
    var hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    function usesHover() {
      return !compactViewport.matches && hoverPointer.matches;
    }

    function setServiceOpen(open) {
      if (!serviceMenu || !serviceTrigger) return;
      serviceMenu.classList.toggle("is-open", open);
      serviceTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function setOpen(open) {
      bar.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "收起菜单" : "展开菜单");
      if (open) {
        bar.classList.remove("is-hidden");
        window.dispatchEvent(new Event("od-mobile-nav-open"));
      } else {
        setServiceOpen(false);
      }
    }

    function isWithinMenuControl(target) {
      return Boolean(target && (toggle.contains(target) || nav.contains(target)));
    }

    function closeAfterFocusLeaves() {
      window.requestAnimationFrame(function () {
        if (!isWithinMenuControl(document.activeElement)) setOpen(false);
      });
    }

    toggle.addEventListener("click", function () {
      setOpen(!bar.classList.contains("nav-open"));
    });
    toggle.addEventListener("focusout", closeAfterFocusLeaves);
    nav.addEventListener("focusout", closeAfterFocusLeaves);
    document.addEventListener("pointerdown", function (event) {
      if (serviceMenu && !serviceMenu.contains(event.target)) setServiceOpen(false);
      if (compactViewport.matches && !isWithinMenuControl(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (serviceMenu && serviceMenu.classList.contains("is-open")) {
        setServiceOpen(false);
        serviceTrigger.focus();
      } else if (bar.classList.contains("nav-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("od-account-menu-open", function () {
      setOpen(false);
    });
    window.addEventListener("od-action-menu-open", function () {
      setOpen(false);
    });
    if (serviceMenu && serviceTrigger) {
      serviceMenu.addEventListener("pointerenter", function (event) {
        if (usesHover() && event.pointerType !== "touch") setServiceOpen(true);
      });
      serviceMenu.addEventListener("pointerleave", function () {
        if (usesHover() && !serviceMenu.contains(document.activeElement)) setServiceOpen(false);
      });
      serviceMenu.addEventListener("focusout", function () {
        window.requestAnimationFrame(function () {
          if (!serviceMenu.contains(document.activeElement)) setServiceOpen(false);
        });
      });
      serviceTrigger.addEventListener("click", function (event) {
        event.preventDefault();
        setServiceOpen(usesHover() || !serviceMenu.classList.contains("is-open"));
      });
      serviceTrigger.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        setServiceOpen(true);
        serviceMenu.querySelector(".mega-card").focus();
      });
      compactViewport.addEventListener("change", function () { setOpen(false); });
      hoverPointer.addEventListener("change", function () { setServiceOpen(false); });
    }
    bar.querySelectorAll(".nav a[href]").forEach(function (a) {
      a.addEventListener("click", function () {
        if (a !== serviceTrigger) setOpen(false);
      });
    });
  }

  /* ---------- Route tabs (services, docs, etc.) ---------- */
  function initRouteTabs() {
    var mosaic = document.querySelector("[data-service-mosaic]");
    function setIndicator(group) {
      var selected = group.querySelector("button[aria-selected='true']") || group.querySelector("button");
      if (!selected) return;
      group.style.setProperty("--route-indicator-x", selected.offsetLeft + "px");
      group.style.setProperty("--route-indicator-w", selected.offsetWidth + "px");
    }
    document.querySelectorAll("[data-route-tabs]").forEach(function (group) {
      var groupName = group.getAttribute("data-route-tabs");
      var tabs = Array.prototype.slice.call(group.querySelectorAll("button"));
      var selectedTab = group.querySelector("button[aria-selected='true']") || tabs[0];
      if (mosaic && groupName === "services" && selectedTab) {
        mosaic.setAttribute("data-active-route", selectedTab.getAttribute("data-route-id"));
      }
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
          if (mosaic && groupName === "services") mosaic.setAttribute("data-active-route", id);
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

  /* ---------- Docs: article routes + current article section rail ---------- */
  function initDocs() {
    var root = document.querySelector("[data-od-static-page='docs']");
    if (!root || root.getAttribute("data-docs-runtime-ready") === "true") return;
    root.setAttribute("data-docs-runtime-ready", "true");
    var article = root.getAttribute("data-docs-article-page") || "handbook";
    var articleLinks = Array.prototype.slice.call(root.querySelectorAll("[data-docs-article-route]"));
    var articleMain = root.querySelector(".docs-main");
    var citationLinks = articleMain ? Array.prototype.slice.call(articleMain.querySelectorAll("a.ra-cite[href^='#']")) : [];
    var articleRail = root.querySelector(".docs-article-rail");
    var articleNavShell = root.querySelector(".docs-article-nav-shell");
    var articleRailToggle = root.querySelector("[data-docs-article-rail-toggle]");
    var searchInput = root.querySelector("[data-docs-article-search]");
    var searchEmpty = root.querySelector("[data-docs-article-search-empty]");
    var articleGroups = Array.prototype.slice.call(root.querySelectorAll(".platform-admin-sidebar__group"));
    var controlPanelGroup = root.querySelector("[data-docs-control-panel]");
    var controlPanelLink = root.querySelector("[data-docs-control-panel-link]");
    var controlPanelView = root.querySelector("[data-docs-control-panel-view]");
    var controlPanelFrame = root.querySelector("[data-docs-control-panel-frame]");
    var articleSections = articleMain ? Array.prototype.slice.call(articleMain.querySelectorAll(":scope > section[data-docs-article]") ) : [];
    var rail = root.querySelector("[data-docs-section-rail-root]");
    var sectionNavs = rail ? Array.prototype.slice.call(rail.querySelectorAll("[data-docs-section-rail]")) : [];
    var sectionLinks = rail ? Array.prototype.slice.call(rail.querySelectorAll(".platform-admin-toc__link[href^='#']")) : [];
    var sectionRailTop = rail ? rail.querySelector(".platform-admin-toc__top") : null;
    var articleSearchIndex = {};
    var sectionObserver = null;
    var compactViewport = window.matchMedia("(max-width: 960px)");
    var hoverCapable = window.matchMedia("(hover: hover)");
    var articleSearchComposing = false;
    var controlPanelAuthenticated = false;
    var controlPanelActive = false;
    var authHydrationObserver = null;

    function ensureControlPanelFrame() {
      if (!controlPanelView) return controlPanelFrame;
      if (!controlPanelFrame) {
        controlPanelFrame = document.createElement("iframe");
        controlPanelFrame.className = "docs-control-panel-frame";
        controlPanelFrame.title = "KreeperAI 控制面板";
        controlPanelFrame.loading = "eager";
        controlPanelFrame.setAttribute("data-docs-control-panel-frame", "");
        controlPanelFrame.setAttribute("data-src", "https://ai.kreeper.cc/admin/dashboard");
        controlPanelView.appendChild(controlPanelFrame);
      }
      if (!controlPanelFrame.hasAttribute("src")) {
        controlPanelFrame.src = controlPanelFrame.getAttribute("data-src");
      }
      return controlPanelFrame;
    }

    function setControlPanelActive(active) {
      var nextActive = Boolean(active && controlPanelLink && controlPanelView);
      controlPanelActive = nextActive;
      articleSections.forEach(function (section) { section.hidden = nextActive; });
      if (controlPanelView) {
        controlPanelView.classList.toggle("is-active", nextActive);
        controlPanelView.setAttribute("aria-hidden", String(!nextActive));
      }
      if (controlPanelLink) {
        controlPanelLink.setAttribute("aria-pressed", String(nextActive));
        controlPanelLink.classList.toggle("active", nextActive);
      }
      if (rail) rail.hidden = nextActive;
      if (nextActive) {
        setArticleRailOpen(false);
        scrollArticleToTop();
        if (sectionObserver) {
          sectionObserver.disconnect();
          sectionObserver = null;
        }
      } else {
        setupSectionRail(article);
      }
    }

    function setControlPanelAuthenticated(authenticated) {
      var nextAuthenticated = Boolean(authenticated);
      if (nextAuthenticated === controlPanelAuthenticated) return;
      controlPanelAuthenticated = nextAuthenticated;
      if (controlPanelGroup) controlPanelGroup.hidden = !controlPanelAuthenticated;
      if (!controlPanelAuthenticated) {
        setControlPanelActive(false);
      }
      else ensureControlPanelFrame();
    }

    function syncControlPanelAuthentication() {
      setControlPanelAuthenticated(Boolean(root.querySelector("[data-testid='auth-session-actions']")));
    }

    function normalizePath(pathname) {
      if (pathname === "/") return pathname;
      return pathname.replace(/\/+$/, "") || "/";
    }

    function getDocsArticleFromPath(pathname) {
      var normalized = normalizePath(pathname);
      var matchingLink = articleLinks.find(function (link) {
        return normalizePath(new URL(link.href, window.location.origin).pathname) === normalized;
      });
      return matchingLink ? matchingLink.getAttribute("data-docs-article-route") : null;
    }

    function setArticleRailOpen(open) {
      if (!articleRail || !articleRailToggle) return;
      articleRail.classList.toggle("is-mobile-open", open);
      articleRailToggle.setAttribute("aria-expanded", String(open));
      articleRailToggle.setAttribute("aria-label", open ? "关闭文章导航" : "打开文章导航");
    }

    function openArticleRailForHover() {
      if (compactViewport.matches && hoverCapable.matches) setArticleRailOpen(true);
    }

    function closeArticleRailForHover() {
      if (!compactViewport.matches || !hoverCapable.matches) return;
      if (searchInput === document.activeElement || articleSearchComposing) return;
      setArticleRailOpen(false);
    }

    function setArticleLinkState(nextArticle) {
      articleLinks.forEach(function (link) {
        var active = link.getAttribute("data-docs-article-route") === nextArticle;
        link.classList.toggle("active", active);
        if (active) {
          link.setAttribute("data-selected", "true");
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("data-selected");
          link.removeAttribute("aria-current");
        }
      });
    }

    function setActiveSection(links, id) {
      links.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    function setupSectionRail(nextArticle) {
      if (sectionObserver) {
        sectionObserver.disconnect();
        sectionObserver = null;
      }
      var nav = null;
      sectionNavs.forEach(function (sectionNav) {
        var current = sectionNav.getAttribute("data-docs-section-rail") === nextArticle;
        if (current) {
          nav = sectionNav;
          sectionNav.removeAttribute("aria-hidden");
        } else {
          sectionNav.setAttribute("aria-hidden", "true");
          sectionNav.querySelectorAll("a[href^='#']").forEach(function (link) {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
          });
        }
      });
      if (!nav) return;

      var links = Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']"));
      if (!links.length) return;
      var map = {};
      links.forEach(function (link) {
        var id = link.getAttribute("href").slice(1);
        var section = root.querySelector("#" + id);
        if (section) map[id] = link;
      });
      var ids = Object.keys(map);
      if (ids.length) setActiveSection(links, ids[0]);
      var tocScroll = rail && rail.querySelector(".platform-admin-toc__scroll");
      if (tocScroll) tocScroll.scrollTop = 0;

      if ("IntersectionObserver" in window) {
        sectionObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && map[entry.target.id]) setActiveSection(links, entry.target.id);
          });
        }, { rootMargin: "-24% 0px -68% 0px", threshold: 0 });
        ids.forEach(function (id) {
          var section = document.getElementById(id);
          if (section) sectionObserver.observe(section);
        });
      }
    }

    function revealCurrentArticle(nextArticle) {
      root.querySelectorAll("[data-docs-article='" + nextArticle + "'][data-reveal], [data-docs-article='" + nextArticle + "'] [data-reveal]").forEach(function (element) {
        element.classList.add("is-visible");
      });
    }

    function scrollWindowImmediately(top) {
      var documentElement = document.documentElement;
      var previousScrollBehavior = documentElement.style.scrollBehavior;
      documentElement.style.scrollBehavior = "auto";
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "auto" });
      if (previousScrollBehavior) documentElement.style.scrollBehavior = previousScrollBehavior;
      else documentElement.style.removeProperty("scroll-behavior");
    }

    function scrollWindowSmoothly(top) {
      var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: Math.max(0, top),
        left: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }

    function scrollArticleToTop() {
      if (!articleMain) return;
      var topbar = root.querySelector("[data-topbar]");
      var topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
      var top = articleMain.getBoundingClientRect().top + window.scrollY - topbarHeight - 16;
      scrollWindowImmediately(top);
    }

    function scrollReferenceIntoView(link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return false;
      var target = document.getElementById(href.slice(1));
      if (!target || !target.getClientRects().length) return false;
      var topbar = root.querySelector("[data-topbar]");
      var topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - topbarHeight - 16;
      scrollWindowImmediately(top);
      if (window.location.hash !== href) window.history.pushState(null, "", href);
      return true;
    }

    function scrollSectionHeadingIntoView(link) {
      var href = link.getAttribute("href");
      if (!href || href === "#docs-article-top") return false;
      var target = document.getElementById(href.slice(1));
      if (!target) return false;
      var heading = target.matches("h1, h2, h3, h4, h5")
        ? target
        : target.querySelector("h1, h2, h3, h4, h5") || target;
      var topbar = root.querySelector("[data-topbar]");
      var topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
      var top = heading.getBoundingClientRect().top + window.scrollY - topbarHeight - 16;
      scrollWindowSmoothly(top);
      var nav = link.closest("[data-docs-section-rail]");
      if (nav) setActiveSection(Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']")), target.id);
      if (window.location.hash !== "#" + target.id) window.history.pushState(null, "", "#" + target.id);
      return true;
    }

    function setDocsArticle(nextArticle, options) {
      var activeArticleLink = articleLinks.find(function (link) {
        return link.getAttribute("data-docs-article-route") === nextArticle;
      });
      if (!activeArticleLink || !articleMain) return;
      var nextPath = options && options.path
        ? options.path
        : new URL(activeArticleLink.href, window.location.origin).pathname;

      articleMain.setAttribute("aria-busy", "true");
      if (controlPanelActive) setControlPanelActive(false);
      article = nextArticle;
      root.setAttribute("data-docs-article-page", nextArticle);
      setArticleLinkState(nextArticle);
      setupSectionRail(nextArticle);
      revealCurrentArticle(nextArticle);
      if (!options || options.scroll !== false) scrollArticleToTop();

      if (options && options.updateHistory) {
        window.history.pushState({ docsArticle: nextArticle }, "", nextPath);
      }
      window.requestAnimationFrame(function () {
        articleMain.removeAttribute("aria-busy");
        window.dispatchEvent(new CustomEvent("docs-article-change", { detail: { article: nextArticle } }));
      });
    }

    function normalizeSearchValue(value) {
      return value.toLocaleLowerCase("zh-CN").replace(/\s+/g, "");
    }

    function buildArticleSearchIndex() {
      articleLinks.forEach(function (link) {
        var articleId = link.getAttribute("data-docs-article-route");
        if (!articleId) return;
        var articleText = "";
        root.querySelectorAll("[data-docs-article='" + articleId + "']").forEach(function (section) {
          articleText += " " + (section.textContent || "");
        });
        articleSearchIndex[articleId] = normalizeSearchValue((link.textContent || "") + articleText);
      });
    }

    function filterArticleLinks() {
      if (!searchInput) return;
      var query = normalizeSearchValue(searchInput.value.trim());
      var visibleCount = 0;
      articleLinks.forEach(function (link) {
        var articleId = link.getAttribute("data-docs-article-route");
        var matches = !query || Boolean(articleId && articleSearchIndex[articleId].includes(query));
        link.hidden = !matches;
        if (matches) visibleCount += 1;
      });
      articleGroups.forEach(function (group) {
        if (group === controlPanelGroup) return;
        var hasVisibleLinks = Boolean(group.querySelector("[data-docs-article-route]:not([hidden])"));
        group.hidden = !hasVisibleLinks;
      });
      if (searchEmpty) searchEmpty.hidden = visibleCount !== 0;
    }

    function clearArticleSearch() {
      if (!searchInput || !searchInput.value) return;
      searchInput.value = "";
      filterArticleLinks();
    }

    buildArticleSearchIndex();
    syncControlPanelAuthentication();
    setDocsArticle(article, { path: window.location.pathname, scroll: false });

    if (controlPanelLink) {
      controlPanelLink.addEventListener("mouseenter", ensureControlPanelFrame);
      controlPanelLink.addEventListener("focus", ensureControlPanelFrame);
      controlPanelLink.addEventListener("click", function () {
        ensureControlPanelFrame();
        setControlPanelActive(!controlPanelActive);
      });
    }

    window.addEventListener("od-auth-session-change", function (event) {
      var detail = event && event.detail;
      setControlPanelAuthenticated(Boolean(detail && detail.authenticated));
    });
    authHydrationObserver = new MutationObserver(syncControlPanelAuthentication);
    authHydrationObserver.observe(root, { childList: true, subtree: true });
    window.requestAnimationFrame(syncControlPanelAuthentication);
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(syncControlPanelAuthentication);
    });

    if (articleRail && articleRailToggle) {
      articleRailToggle.addEventListener("click", function (event) {
        var pointerHoverOpen = hoverCapable.matches && event.detail > 0;
        setArticleRailOpen(pointerHoverOpen || !articleRail.classList.contains("is-mobile-open"));
      });
      articleNavShell.addEventListener("mouseenter", openArticleRailForHover);
      articleNavShell.addEventListener("mouseleave", closeArticleRailForHover);
      articleNavShell.addEventListener("focusin", openArticleRailForHover);
      articleNavShell.addEventListener("focusout", function () {
        requestAnimationFrame(function () {
          if (!articleNavShell.contains(document.activeElement)) closeArticleRailForHover();
        });
      });
      document.addEventListener("pointerdown", function (event) {
        if (articleNavShell && !articleNavShell.contains(event.target)) setArticleRailOpen(false);
      });
      window.addEventListener("resize", function () {
        if (window.matchMedia("(min-width: 961px)").matches) setArticleRailOpen(false);
      });
    }

    articleLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
        var nextArticle = link.getAttribute("data-docs-article-route");
        var targetUrl = new URL(link.href, window.location.href);
        if (!nextArticle || targetUrl.origin !== window.location.origin) return;
        event.preventDefault();
        var nextPath = targetUrl.pathname;
        setDocsArticle(nextArticle, { path: nextPath, updateHistory: true, scroll: true });
        setArticleRailOpen(false);
        clearArticleSearch();
      });
    });

    sectionLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (scrollSectionHeadingIntoView(link)) event.preventDefault();
      });
    });

    citationLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (scrollReferenceIntoView(link)) event.preventDefault();
      });
    });

    if (sectionRailTop) {
      sectionRailTop.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.history.pushState(null, "", sectionRailTop.getAttribute("href") || "#docs-article-top");
        scrollWindowImmediately(0);
      });
    }

    if (searchInput) {
      searchInput.addEventListener("compositionstart", function () {
        articleSearchComposing = true;
        setArticleRailOpen(true);
      });
      searchInput.addEventListener("compositionend", function () {
        articleSearchComposing = false;
      });
      searchInput.addEventListener("input", filterArticleLinks);
      searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          var firstVisibleLink = articleLinks.find(function (link) { return !link.hidden; });
          if (firstVisibleLink) {
            event.preventDefault();
            firstVisibleLink.click();
          }
        } else if (event.key === "Escape") {
          event.preventDefault();
          clearArticleSearch();
          searchInput.blur();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && searchInput) {
        event.preventDefault();
        if (window.matchMedia("(max-width: 960px)").matches) setArticleRailOpen(true);
        window.requestAnimationFrame(function () {
          searchInput.focus();
          searchInput.select();
        });
      } else if (event.key === "Escape") {
        if (controlPanelActive) {
          setControlPanelActive(false);
          if (controlPanelLink) controlPanelLink.focus();
        } else if (articleRail && articleRail.classList.contains("is-mobile-open")) {
          setArticleRailOpen(false);
          if (articleRailToggle) articleRailToggle.focus();
        }
      }
    });

    window.addEventListener("popstate", function () {
      if (controlPanelActive) setControlPanelActive(false);
      var nextArticle = getDocsArticleFromPath(window.location.pathname);
      if (nextArticle) {
        setDocsArticle(nextArticle, { path: window.location.pathname, scroll: true });
        clearArticleSearch();
        setArticleRailOpen(false);
      }
    });
  }

  /* ---------- Native select enhancement ---------- */
  function initCustomSelects() {
    var roots = [];

    function close(root) {
      root.classList.remove("is-open");
      root.querySelector("[data-custom-select-trigger]").setAttribute("aria-expanded", "false");
    }

    function closeAll(except) {
      roots.forEach(function (root) {
        if (root !== except) close(root);
      });
    }

    document.querySelectorAll("select:not([multiple])").forEach(function (select, index) {
      if (select.getAttribute("data-custom-select-ready") === "true") return;
      select.setAttribute("data-custom-select-ready", "true");

      var id = select.id || "custom-select-" + index;
      select.id = id;
      var label = document.querySelector("label[for='" + id + "']");
      if (label && !label.id) label.id = id + "-label";

      var root = document.createElement("div");
      root.className = "custom-select";
      select.parentNode.insertBefore(root, select);
      root.appendChild(select);
      select.classList.add("custom-select__native");
      select.setAttribute("tabindex", "-1");
      select.setAttribute("aria-hidden", "true");

      var trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "custom-select__trigger";
      trigger.setAttribute("data-custom-select-trigger", "");
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      trigger.disabled = select.disabled;
      if (select.required) trigger.setAttribute("aria-required", "true");
      if (label) trigger.setAttribute("aria-labelledby", label.id);

      var value = document.createElement("span");
      value.className = "custom-select__value";
      var caret = document.createElement("span");
      caret.className = "caret custom-select__caret";
      caret.setAttribute("aria-hidden", "true");
      trigger.appendChild(value);
      trigger.appendChild(caret);

      var menu = document.createElement("div");
      menu.className = "custom-select__menu";
      menu.id = id + "-menu";
      menu.setAttribute("role", "listbox");
      trigger.setAttribute("aria-controls", menu.id);

      var optionButtons = [];
      Array.prototype.slice.call(select.options).forEach(function (option) {
        var optionButton = document.createElement("button");
        optionButton.type = "button";
        optionButton.className = "custom-select__option";
        optionButton.setAttribute("role", "option");
        optionButton.setAttribute("data-custom-select-option", option.value);
        optionButton.textContent = option.textContent || option.value;
        optionButton.disabled = option.disabled;
        optionButton.addEventListener("click", function () {
          select.value = option.value;
          select.dispatchEvent(new Event("input", { bubbles: true }));
          select.dispatchEvent(new Event("change", { bubbles: true }));
          close(root);
          trigger.focus();
        });
        optionButton.addEventListener("keydown", function (event) {
          var enabled = optionButtons.filter(function (button) { return !button.disabled; });
          var current = enabled.indexOf(optionButton);
          if (event.key === "ArrowDown" && enabled[current + 1]) {
            event.preventDefault();
            enabled[current + 1].focus();
          } else if (event.key === "ArrowUp" && enabled[current - 1]) {
            event.preventDefault();
            enabled[current - 1].focus();
          } else if (event.key === "Escape") {
            event.preventDefault();
            close(root);
            trigger.focus();
          }
        });
        optionButtons.push(optionButton);
        menu.appendChild(optionButton);
      });

      function sync() {
        var selectedIndex = select.selectedIndex < 0 ? 0 : select.selectedIndex;
        var selected = select.options[selectedIndex];
        value.textContent = selected ? (selected.textContent || selected.value) : "";
        optionButtons.forEach(function (optionButton, optionIndex) {
          optionButton.setAttribute("aria-selected", optionIndex === selectedIndex ? "true" : "false");
        });
      }

      function open(focusSelected) {
        closeAll(root);
        root.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        if (focusSelected && optionButtons[select.selectedIndex]) optionButtons[select.selectedIndex].focus();
      }

      trigger.addEventListener("click", function () {
        if (root.classList.contains("is-open")) close(root);
        else open(false);
      });
      trigger.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open(true);
        } else if (event.key === "Escape") {
          close(root);
        }
      });
      select.addEventListener("change", sync);
      if (label) {
        label.addEventListener("click", function (event) {
          event.preventDefault();
          trigger.focus();
        });
      }

      root.appendChild(trigger);
      root.appendChild(menu);
      roots.push(root);
      sync();
    });

    document.addEventListener("pointerdown", function (event) {
      roots.forEach(function (root) {
        if (!root.contains(event.target)) close(root);
      });
    });
  }

  /* ---------- Form validation helper ---------- */
  function initForms() {
    document.querySelectorAll("form[data-validate]").forEach(function (form) {
      var status = form.querySelector("[data-form-status]");
      var submitButton = form.querySelector("button[type='submit']");
      var successDialogId = form.getAttribute("data-success-dialog");
      var successDialog = successDialogId && document.getElementById(successDialogId);
      var dialogClose = successDialog && successDialog.querySelector("[data-dialog-close]");
      function fieldError(input, msg) {
        var wrap = input.closest(".field");
        var err = wrap && wrap.querySelector(".field-error");
        var customTrigger = input.closest(".custom-select") && input.closest(".custom-select").querySelector("[data-custom-select-trigger]");
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (customTrigger) customTrigger.setAttribute("aria-invalid", msg ? "true" : "false");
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
        if (firstBad) {
          var customTrigger = firstBad.closest(".custom-select") && firstBad.closest(".custom-select").querySelector("[data-custom-select-trigger]");
          (customTrigger || firstBad).focus();
        }
        return ok;
      }
      if (successDialog) {
        if (dialogClose) dialogClose.addEventListener("click", function () { successDialog.close(); });
        successDialog.addEventListener("click", function (event) {
          if (event.target === successDialog) successDialog.close();
        });
        successDialog.addEventListener("close", function () {
          if (submitButton) submitButton.focus();
        });
      }
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        var ok = validate();
        if (!status) return;
        if (!ok) { status.textContent = "请检查标红的字段后再继续。"; status.className = "form-status is-error"; return; }
        var endpoint = form.getAttribute("data-endpoint");
        if (!endpoint) return;
        var idleLabel = submitButton && submitButton.textContent;
        var payload = {};
        form.querySelectorAll("input[name], textarea[name], select[name]").forEach(function (input) {
          payload[input.name] = (input.value || "").trim();
        });
        status.textContent = "正在发送…"; status.className = "form-status";
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = "发送中…";
        }
        try {
          var response = await fetch(endpoint, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          });
          var result = await response.json().catch(function () { return {}; });
          if (!response.ok) throw new Error(result.error || "邮件发送暂时失败，请稍后重试。");
          form.reset();
          form.querySelectorAll("input, textarea, select").forEach(function (input) { fieldError(input, ""); });
          form.querySelectorAll("select").forEach(function (select) {
            select.dispatchEvent(new Event("change", { bubbles: true }));
          });
          status.textContent = "";
          status.className = "form-status";
          if (successDialog && typeof successDialog.showModal === "function") {
            successDialog.showModal();
            if (dialogClose) dialogClose.focus();
          }
        } catch (error) {
          status.textContent = error && error.message ? error.message : "邮件发送暂时失败，请稍后重试。";
          status.className = "form-status is-error";
        } finally {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = idleLabel || "发送邮件";
          }
        }
      });
    });
  }

  function init() {
    var homePage = document.querySelector(".od-base-page.od-home-loading");
    if (homePage) {
      var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      fontsReady.then(function () {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            document.documentElement.classList.remove("od-home-loading");
            homePage.classList.remove("od-home-loading");
            homePage.style.removeProperty("visibility");
          });
        });
      });
    }
    initReveal(); initHeroInkTitle(); initTopbar(); initActionMenus(); initKreeperBrand(); initKoTvMnemonic(); initPillarCamera(); initMobileMenu(); initRouteTabs();
    initPricingToggle(); initDocs(); initCustomSelects(); initForms();
  }
  window.addEventListener("od-topbar-ready", initActionMenus);
  window.addEventListener("od-topbar-ready", initKreeperBrand);
  window.addEventListener("page-component-ready", initKreeperBrand);
  window.addEventListener("page-component-ready", initHeroInkTitle);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
