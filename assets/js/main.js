/* ==========================================================================
   Root Zero — shared interactions
   Page transitions, custom cursor, scroll reveals, split text, tilt,
   magnetic buttons, hero parallax, mobile menu, subnav, FAQ, brief form.
   ========================================================================== */

(function () {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasIO = "IntersectionObserver" in window;

  /* ------------------------------------------------------------------------
     Page enter / leave transitions
     ------------------------------------------------------------------------ */
  function enterPage() {
    html.classList.remove("is-leaving");
    if (reduceMotion) {
      body.classList.add("is-loaded");
      return;
    }
    html.classList.add("is-entering");
    window.setTimeout(() => body.classList.add("is-loaded"), 60);
    window.setTimeout(() => html.classList.remove("is-entering"), 1050);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enterPage);
  } else {
    enterPage();
  }

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      html.classList.remove("is-leaving", "is-entering");
      body.classList.add("is-loaded");
    }
  });

  document.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[href]");
    if (!anchor) return;
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (anchor.target && anchor.target !== "_self") return;
    if (anchor.hasAttribute("download")) return;

    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;

    let url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch (error) {
      return;
    }
    if (url.origin !== window.location.origin) return;

    const samePage = url.pathname === window.location.pathname && url.search === window.location.search;

    if (samePage) {
      if (url.hash) return; // let the browser scroll smoothly to the anchor
      // Same page, no hash: just close any open menu and stay put.
      closeMenu();
      return;
    }

    event.preventDefault();
    if (html.classList.contains("is-leaving")) return;

    closeMenu();
    if (reduceMotion) {
      window.location.href = url.href;
      return;
    }
    html.classList.remove("is-entering");
    html.classList.add("is-leaving");
    window.setTimeout(() => {
      window.location.href = url.href;
    }, 560);
  });

  /* ------------------------------------------------------------------------
     Custom cursor
     ------------------------------------------------------------------------ */
  function initCursor() {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    if (!dot || !ring || !finePointer || reduceMotion) return;

    const label = ring.querySelector("span");
    const hoverSelector = "a, button, summary, label, select, [data-cursor]";
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let active = false;

    function activate() {
      if (active) return;
      active = true;
      html.classList.add("has-cursor");
    }

    function clearState() {
      ring.classList.remove("is-hover", "is-label", "is-text");
      dot.classList.remove("is-text");
      if (label) label.textContent = "";
    }

    window.addEventListener(
      "mousemove",
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        activate();
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      active = false;
      html.classList.remove("has-cursor");
      clearState();
    });

    window.addEventListener("mousedown", () => dot.classList.add("is-down"));
    window.addEventListener("mouseup", () => dot.classList.remove("is-down"));

    document.addEventListener("mouseover", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      if (target.closest("input, textarea")) {
        ring.classList.remove("is-hover", "is-label");
        ring.classList.add("is-text");
        dot.classList.add("is-text");
        if (label) label.textContent = "";
        return;
      }

      const labelled = target.closest("[data-cursor]");
      if (labelled) {
        const text = (labelled.getAttribute("data-cursor") || "").trim();
        if (text) {
          ring.classList.remove("is-hover", "is-text");
          dot.classList.remove("is-text");
          ring.classList.add("is-label");
          if (label) label.textContent = text;
          return;
        }
      }

      const hovered = target.closest(hoverSelector);
      if (hovered) {
        ring.classList.remove("is-label", "is-text");
        dot.classList.remove("is-text");
        ring.classList.add("is-hover");
        if (label) label.textContent = "";
        return;
      }

      clearState();
    });

    document.addEventListener("mouseout", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      const left = target.closest(hoverSelector + ", input, textarea");
      if (!left) return;
      if (event.relatedTarget instanceof Element && event.relatedTarget.closest(hoverSelector + ", input, textarea")) {
        return; // the next mouseover will set the right state
      }
      clearState();
    });

    (function renderRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      window.requestAnimationFrame(renderRing);
    })();
  }

  /* ------------------------------------------------------------------------
     Header state + scroll progress
     ------------------------------------------------------------------------ */
  function initScrollChrome() {
    const header = document.querySelector(".site-header");
    const progress = document.querySelector(".scroll-progress");
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
    update();
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    mobileMenu.classList.remove("is-open");
    body.classList.remove("menu-open");
  }

  function initMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.addEventListener("click", () => {
      const open = !mobileMenu.classList.contains("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileMenu.classList.toggle("is-open", open);
      body.classList.toggle("menu-open", open);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     Split text (wraps words for staggered headline reveals)
     ------------------------------------------------------------------------ */
  function splitText(element) {
    if (element.dataset.splitReady === "true") return;
    let index = 0;
    const fragment = document.createDocumentFragment();

    function walk(node, parent) {
      node.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              parent.appendChild(document.createTextNode(" "));
              return;
            }
            const word = document.createElement("span");
            word.className = "word";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.style.setProperty("--i", String(Math.min(index, 14)));
            inner.textContent = part;
            index += 1;
            word.appendChild(inner);
            parent.appendChild(word);
          });
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          if (child.tagName === "BR") {
            parent.appendChild(child.cloneNode(false));
            return;
          }
          const clone = child.cloneNode(false);
          walk(child, clone);
          parent.appendChild(clone);
        }
      });
    }

    walk(element, fragment);
    element.textContent = "";
    element.appendChild(fragment);
    element.dataset.splitReady = "true";
  }

  /* ------------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------------ */
  function initReveal() {
    document.querySelectorAll("[data-split]").forEach(splitText);

    document.querySelectorAll("[data-stagger]").forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        const item = child.matches(".reveal, .reveal-scale, [data-split]")
          ? child
          : child.querySelector(".reveal, .reveal-scale, [data-split]");
        if (item) item.style.setProperty("--d", `${(Math.min(i, 6) * 0.08).toFixed(2)}s`);
      });
    });

    const items = Array.from(document.querySelectorAll(".reveal, .reveal-scale, [data-split]"));
    if (!items.length) return;

    const revealImmediately = reduceMotion || !hasIO;
    if (revealImmediately) {
      items.forEach((item) => item.classList.add("is-inview"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    items.forEach((item) => {
      // Anything already on screen when the page opens reveals right away.
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        item.classList.add("is-inview");
      } else {
        observer.observe(item);
      }
    });

    // Safety net: never leave content hidden if something goes wrong.
    window.setTimeout(() => {
      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) item.classList.add("is-inview");
      });
    }, 1400);
  }

  /* ------------------------------------------------------------------------
     Tilt cards (service cards)
     ------------------------------------------------------------------------ */
  function initTilt() {
    if (!finePointer || reduceMotion) return;
    document.querySelectorAll(".service-card[data-tilt]").forEach((card) => {
      card.addEventListener("mouseenter", () => card.classList.add("is-tilting"));
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        card.style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "50%");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Magnetic buttons
     ------------------------------------------------------------------------ */
  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    document.querySelectorAll(".magnetic").forEach((element) => {
      element.addEventListener("mousemove", (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.26;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.34;
        element.classList.add("is-magnet");
        element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      element.addEventListener("mouseleave", () => {
        element.classList.remove("is-magnet");
        element.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     Hero stage parallax + scroll fade
     ------------------------------------------------------------------------ */
  function initHero() {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const stage = hero.querySelector(".hero-stage");
    const inner = hero.querySelector(".hero-inner");

    if (stage && finePointer && !reduceMotion) {
      const layers = [
        { selector: ".ring", depth: 16 },
        { selector: ".orb", depth: 26 },
        { selector: ".float-card", depth: 18 },
        { selector: ".float-chip", depth: 30 },
      ];

      hero.addEventListener("mousemove", (event) => {
        const rect = hero.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        stage.classList.add("is-tilting");
        stage.style.setProperty("--ry", `${(nx * 9).toFixed(2)}deg`);
        stage.style.setProperty("--rx", `${(-ny * 7).toFixed(2)}deg`);

        layers.forEach((layer) => {
          stage.querySelectorAll(layer.selector).forEach((element, i) => {
            const direction = i % 2 === 0 ? 1 : -1;
            element.style.setProperty("--px", `${(nx * layer.depth * 2 * direction).toFixed(1)}px`);
            element.style.setProperty("--py", `${(ny * layer.depth * 2 * direction).toFixed(1)}px`);
          });
        });
      });

      hero.addEventListener("mouseleave", () => {
        stage.classList.remove("is-tilting");
        stage.style.setProperty("--ry", "0deg");
        stage.style.setProperty("--rx", "0deg");
        stage.querySelectorAll(".ring, .orb, .float-card, .float-chip").forEach((element) => {
          element.style.setProperty("--px", "0px");
          element.style.setProperty("--py", "0px");
        });
      });
    }

    if (inner && !reduceMotion) {
      let ticking = false;
      const update = () => {
        ticking = false;
        const y = window.scrollY || 0;
        const height = hero.offsetHeight || window.innerHeight;
        if (y > height * 1.15) return;
        const progress = Math.min(1, y / height);
        inner.style.transform = `translate3d(0, ${(y * 0.13).toFixed(1)}px, 0)`;
        inner.style.opacity = String(Math.max(0, 1 - progress * 1.3).toFixed(3));
      };
      window.addEventListener(
        "scroll",
        () => {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
          }
        },
        { passive: true }
      );
      update();
    }
  }

  /* ------------------------------------------------------------------------
     Sticky subnav active link (services page)
     ------------------------------------------------------------------------ */
  function initSubnav() {
    const links = Array.from(document.querySelectorAll(".subnav a[href^='#']"));
    if (!links.length || !hasIO) return;

    const map = new Map();
    links.forEach((link) => {
      const section = document.querySelector(link.getAttribute("href"));
      if (section) map.set(section, link);
    });
    if (!map.size) return;

    const setActive = (link) => links.forEach((item) => item.classList.toggle("is-active", item === link));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(map.get(entry.target));
        });
      },
      { rootMargin: "-32% 0px -55% 0px", threshold: 0 }
    );

    map.forEach((link, section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     FAQ (one open at a time)
     ------------------------------------------------------------------------ */
  function initFaq() {
    document.querySelectorAll(".faq-list").forEach((list) => {
      const items = Array.from(list.querySelectorAll("details"));
      items.forEach((item) => {
        item.addEventListener("toggle", () => {
          if (!item.open) return;
          items.forEach((other) => {
            if (other !== item) other.open = false;
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Brief form (front-end demo: opens a pre-filled email)
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function initForm() {
    const form = document.getElementById("briefForm");
    if (!form) return;
    const status = document.getElementById("formStatus");
    const email = "hello@rootzero.studio";

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const value = (key) => String(data.get(key) || "").trim();
      const name = value("name");
      const lines = [
        `Name: ${name}`,
        `Email: ${value("email")}`,
        `Service: ${value("service")}`,
        `Timeline: ${value("timeline") || "Not specified"}`,
        value("links") ? `Links / role: ${value("links")}` : "",
        "",
        value("message"),
      ].filter((line, index) => line !== "" || index === 5);

      const subject = encodeURIComponent(`Project brief — ${value("service") || "General enquiry"} — ${name}`);
      const mailto = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;

      if (status) {
        const firstName = escapeHtml(name.split(/\s+/)[0] || "there");
        status.innerHTML =
          `Thanks, ${firstName}. Your email app should now open with the brief pre-filled — hit send and we'll reply within one business day. ` +
          `If nothing opened, write to <a href="mailto:${email}">${email}</a> directly.`;
        status.classList.add("is-visible");
      }

      window.location.href = mailto;
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  initMenu();
  initCursor();
  initScrollChrome();
  initHero();
  initTilt();
  initMagnetic();
  initReveal();
  initSubnav();
  initFaq();
  initForm();
})();
