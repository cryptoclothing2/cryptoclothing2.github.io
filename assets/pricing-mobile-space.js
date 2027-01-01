/* Reserve space beside the floating Albie launcher without changing the widget files. */
(() => {
  const sectionSelector = "#dali-one-pricing, #dali-one-plans, #pricing, .dali-plans-section, #credit-packs";
  const cardSelector = ".dali-fx-card, .dsa-plan, .dsa-topup-item, .d1-pack-card, .obs-pack, .dali-pack-card, .d1-topups-panel, .obs-topups, .d1p-clarity, .d12-colhead, .d1-pricing-link-actions";
  const saved = new Map();
  let lastLeft = null;
  let lastWidth = 0;

  function set(el, prop, value) {
    if (!saved.has(el)) saved.set(el, new Map());
    const props = saved.get(el);
    if (!props.has(prop)) props.set(prop, [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)]);
    el.style.setProperty(prop, value, "important");
  }
  function reset() {
    for (const [el, props] of saved) {
      for (const [prop, [value, priority]] of props) {
        if (value) el.style.setProperty(prop, value, priority);
        else el.style.removeProperty(prop);
      }
    }
    saved.clear();
  }
  function reducePadding(el, left, right) {
    const cs = getComputedStyle(el);
    if ((parseFloat(cs.paddingLeft) || 0) > left) set(el, "padding-left", left + "px");
    if ((parseFloat(cs.paddingRight) || 0) > right) set(el, "padding-right", right + "px");
  }

  function fit() {
    reset();
    const vw = document.documentElement.clientWidth;
    const sections = Array.from(document.querySelectorAll(sectionSelector)).filter((el) => !el.parentElement || !el.parentElement.closest(sectionSelector));
    const mobile = vw <= 450;
    document.documentElement.classList.toggle("dali-pricing-compact", mobile && sections.length > 0);
    const launcher = document.querySelector("#albie2-root:not(.albie2-is-open) .albie2-launcher");
    if (mobile && sections.length && launcher) {
      set(launcher, "scale", vw <= 350 ? ".66" : ".72");
      set(launcher, "transform-origin", "100% 100%");
    }
    if (!sections.length) return;

    // Albie rotates its prompt text. Keep the closed prompt within a stable width
    // so changing messages cannot cover the pricing cards.
    const pill = document.querySelector("#albie2-root:not(.albie2-is-open) .albie2-pill");
    const pillWidth = mobile ? (vw <= 350 ? 112 : 118) : 132;
    const pillScale = mobile ? (vw <= 350 ? .66 : .72) : 1;
    if (pill) {
      set(pill, "box-sizing", "border-box");
      set(pill, "max-width", pillWidth + "px");
      set(pill, "height", "auto");
      set(pill, "min-height", "34px");
      set(pill, "white-space", "normal");
      set(pill, "text-align", "center");
      set(pill, "line-height", "1.2");
      set(pill, "padding", "5px 10px");
      set(pill, "border-radius", "20px");
      set(pill, "overflow-wrap", "normal");
    }

    let left = Infinity;
    for (const w of document.querySelectorAll("#albie2-root .albie2-pill, #albie2-root .albie2-avatar-btn")) {
      const r = w.getBoundingClientRect();
      const s = getComputedStyle(w);
      if (r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden") left = Math.min(left, r.left);
    }
    if (Number.isFinite(left)) {
      lastLeft = left;
      lastWidth = vw;
    } else if (lastLeft !== null && lastWidth === vw) {
      left = lastLeft;
    } else {
      return;
    }
    const widgetRoot = document.getElementById("albie2-root");
    if (widgetRoot && !widgetRoot.classList.contains("albie2-is-open")) {
      const rightOffset = parseFloat(getComputedStyle(widgetRoot).right);
      const edge = Number.isFinite(rightOffset) ? Math.max(14, rightOffset) : 14;
      const stableLeft = vw - edge - pillWidth * pillScale;
      left = Math.min(left, stableLeft);
    }
    const limit = left - 8;

    for (const section of sections) {
      if (mobile) {
        set(section, "box-sizing", "border-box");
        if (section.id === "dali-one-pricing" || section.id === "dali-one-plans") {
          set(section, "padding-left", "8px");
          set(section, "padding-right", "8px");
          for (const wrap of section.querySelectorAll(":scope > .wrap")) {
            set(wrap, "width", "100%");
            set(wrap, "max-width", "100%");
            set(wrap, "box-sizing", "border-box");
            set(wrap, "margin-left", "0");
            set(wrap, "margin-right", "0");
            set(wrap, "padding-left", "0");
            set(wrap, "padding-right", "0");
          }
        } else {
          reducePadding(section, 8, 8);
        }
        for (const el of section.querySelectorAll(".d1-pricing-link, .dsa-pricing, .dsa-plans")) {
          set(el, "padding-left", "0");
          set(el, "padding-right", "0");
        }
        for (const el of section.querySelectorAll(".ne-plans-card")) {
          reducePadding(el, 2, 2);
        }
        for (const el of section.querySelectorAll(".d1-topups-panel, .obs-topups")) {
          reducePadding(el, 10, 10);
        }
        for (const el of section.querySelectorAll(cardSelector)) {
          set(el, "min-width", "0");
          if (el.matches(".dali-fx-card, .dsa-plan, .dali-pack-card")) {
            reducePadding(el, 14, 14);
            set(el, "overflow-wrap", "anywhere");
            for (const badge of el.querySelectorAll(".dali-save-badge, .dali-launch-price, .d1p-head")) {
              set(badge, "max-width", "100%");
              set(badge, "box-sizing", "border-box");
              if (badge.matches(".d1p-head")) set(badge, "flex-wrap", "wrap");
              if (badge.matches(".dali-save-badge")) {
                set(badge, "font-size", vw <= 350 ? "22px" : "25px");
                set(badge, "padding-left", "10px");
                set(badge, "padding-right", "10px");
              }
            }
          }
        }
        for (const el of section.querySelectorAll("#dali-one-price-summary")) set(el, "grid-template-columns", "minmax(0, 1fr)");
        for (const el of section.querySelectorAll(".d1-pack-card, .obs-pack, .dali-pack-card")) {
          if (el.parentElement) set(el.parentElement, "grid-template-columns", "minmax(0, 1fr)");
        }
      }
      const cards = Array.from(section.querySelectorAll(cardSelector));
      let right = -Infinity;
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        if (r.width > 0) right = Math.max(right, card.closest(".ne-plans-card") ? Math.max(r.right, card.closest(".ne-plans-card").getBoundingClientRect().right) : r.right);
      }
      if (section.id === "credit-packs") {
        right = cards.reduce((m, card) => Math.max(m, card.getBoundingClientRect().right), -Infinity);
        const sectionRight = section.getBoundingClientRect().right;
        if (sectionRight > limit) {
          set(section, "box-sizing", "border-box");
          const own = section.getBoundingClientRect();
          set(section, "width", Math.floor(limit - own.left) + "px");
          set(section, "max-width", "100%");
        }
        continue;
      }
      if (Number.isFinite(right) && right > limit) {
        const current = parseFloat(getComputedStyle(section).paddingRight) || 0;
        set(section, "box-sizing", "border-box");
        set(section, "padding-right", Math.ceil(current + right - limit) + "px");
        // Some wrappers keep a fixed width. Constrain those wrappers as well if needed.
        for (const wrap of section.querySelectorAll(":scope > .wrap, :scope > div")) {
          const r = wrap.getBoundingClientRect();
          if (r.width > 0 && r.right > limit + 1 && wrap.querySelector(cardSelector)) {
            set(wrap, "box-sizing", "border-box");
            set(wrap, "width", Math.floor(limit - r.left) + "px");
            set(wrap, "max-width", "100%");
          }
        }
      }
      // Correct any remaining difference caused by nested containers or card animations.
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        if (r.width > 0 && r.right > limit + 0.5) {
          set(card, "box-sizing", "border-box");
          set(card, "width", Math.max(0, Math.floor(limit - r.left)) + "px");
          set(card, "max-width", Math.max(0, Math.floor(limit - r.left)) + "px");
          set(card, "justify-self", "start");
        }
      }
    }
  }

  let timer = 0;
  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(fit, 80);
  }
  let signature = "";
  function currentSignature() {
    const els = document.querySelectorAll("#albie2-root .albie2-pill, #albie2-root .albie2-avatar-btn");
    const widget = String(els.length) + ":" + String(Boolean(document.querySelector("#albie2-root.albie2-is-open")));
    return [document.querySelectorAll(sectionSelector).length, document.querySelectorAll(cardSelector).length, widget, document.documentElement.clientWidth].join("|");
  }
  let lastScrollCheck = 0;
  function checkOverlap() {
    const now = Date.now();
    if (now - lastScrollCheck < 250) {
      return;
    }
    lastScrollCheck = now;
    const root = document.getElementById("albie2-root");
    if (!root || root.classList.contains("albie2-is-open")) return;
    let widgetLeft = Infinity;
    for (const w of Array.from(root.querySelectorAll(".albie2-pill, .albie2-avatar-btn"))) {
      const r = w.getBoundingClientRect();
      const cs = getComputedStyle(w);
      if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden") widgetLeft = Math.min(widgetLeft, r.left);
    }
    if (!Number.isFinite(widgetLeft)) return;
    for (const section of Array.from(document.querySelectorAll(sectionSelector))) {
      for (const card of Array.from(section.querySelectorAll(cardSelector))) {
        const r = card.getBoundingClientRect();
        if (r.width > 0 && r.right > widgetLeft - 2) {
          schedule();
          return;
        }
      }
    }
  }

  fit();
  signature = currentSignature();
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  window.addEventListener("scroll", checkOverlap, { passive: true });
  const rootObserver = new MutationObserver(() => {
    const root = document.getElementById("albie2-root");
    if (!root) return;
    const launcher = root.querySelector(".albie2-launcher");
    if (root.classList.contains("albie2-is-open") && launcher && saved.has(launcher)) {
      launcher.style.removeProperty("scale");
      launcher.style.removeProperty("transform-origin");
      const openPill = root.querySelector(".albie2-pill");
      if (openPill instanceof HTMLElement && saved.has(openPill)) {
        for (const [prop, values] of Array.from(saved.get(openPill))) {
          if (values[0]) openPill.style.setProperty(prop, values[0], values[1]);
          else openPill.style.removeProperty(prop);
        }
      }
    }
  });
  let observed = null;
  function observeWidget() {
    const root = document.getElementById("albie2-root");
    if (root && root !== observed) {
      rootObserver.disconnect();
      rootObserver.observe(root, { attributes: true, attributeFilter: ["class"] });
      observed = root;
    }
  }
  observeWidget();
  const interval = window.setInterval(() => {
    observeWidget();
    const next = currentSignature();
    if (next !== signature) {
      signature = next;
      schedule();
    }
  }, 800);
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const n of Array.from(m.addedNodes).concat(Array.from(m.removedNodes))) {
        if (n.nodeType === 1 && (n.matches(sectionSelector + "," + cardSelector + ",#albie2-root") || n.querySelector(sectionSelector + "," + cardSelector))) {
          schedule();
          return;
        }
      }
    }
  });
  if (document.body) observer.observe(document.body, { childList: true, subtree: true });

  return () => {
    window.clearTimeout(timer);
    window.clearInterval(interval);
    observer.disconnect();
    rootObserver.disconnect();
    window.removeEventListener("resize", schedule);
    window.removeEventListener("load", schedule);
    window.removeEventListener("scroll", checkOverlap);
    reset();
    document.documentElement.classList.remove("dali-pricing-compact");
  };
})();


(function () {
  const endDate = "2027-03-31";
  function update() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const today = get("year") + "-" + get("month") + "-" + get("day");
    if (today <= endDate) return;
    function hide(el) { if (el) el.style.display = "none"; }
    function daily(amount) {
      const p = Math.round(amount * 12 * 100 / 365);
      return "Just " + (p >= 100 ? "£" + (p / 100).toFixed(2) : p + "p") + " a day";
    }
    document.querySelectorAll("[data-launch-end]").forEach(function (offer) {
      if (offer.getAttribute("data-launch-ended")) return;
      const was = offer.querySelector(".dali-was");
      const price = offer.querySelector(".dali-launch-price");
      const normal = was && was.textContent.match(/£(\d+\.\d{2})/);
      if (!price || !normal) return;
      price.textContent = "£" + normal[1] + (price.textContent.includes("/mo") ? "/mo" : "");
      offer.querySelectorAll(".dali-savings,.d1p-was,.dcl-future-price").forEach(hide);
      const parent = was.closest("p");
      hide(parent);
      const flash = offer.querySelector(".dali-launch-flash");
      if (flash) flash.textContent = "Monthly plan";
      const until = offer.querySelector(".dcl-until");
      if (until) until.textContent = "Monthly subscription, billed in GBP";
      const day = offer.querySelector(".dali-day-badge");
      if (day) day.textContent = daily(Number(normal[1]));
      const keep = offer.querySelector(".dcl-keep");
      if (keep) keep.textContent = "The launch offer has ended for new subscriptions. Your monthly price is £" + normal[1] + ".";
      offer.setAttribute("data-launch-ended", "true");
    });
    document.querySelectorAll(".dsa-plan-future").forEach(function (future) {
      const card = future.parentElement;
      if (!card || future.getAttribute("data-launch-ended")) return;
      const normal = future.textContent.match(/£(\d+\.\d{2})/);
      if (!normal) return;
      const prices = Array.from(card.querySelectorAll(".dsa-plan-price"));
      for (const price of prices) {
        const old = price.querySelector("s");
        const strong = price.querySelector("strong");
        if (old && strong && old.textContent.includes(normal[1])) {
          strong.textContent = "£" + normal[1] + "/mo";
          hide(old);
        }
      }
      hide(future);
      if (prices.length === 1) {
        card.querySelectorAll(".dali-savings,.dsa-plan-discount").forEach(hide);
        card.querySelectorAll(".dali-launch-flash").forEach(function (el) { el.textContent = "Monthly plan"; });
      }
      future.setAttribute("data-launch-ended", "true");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", update);
  else update();
})();
