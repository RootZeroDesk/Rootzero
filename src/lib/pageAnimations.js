import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* --------------------------------------------------------------------------
   Split heading text into clipped words for staggered reveals.
   -------------------------------------------------------------------------- */
function splitWords(element) {
  if (element.dataset.splitReady === "true") return;
  let index = 0;
  const fragment = document.createDocumentFragment();

  function walk(node, parent) {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            parent.appendChild(document.createTextNode(" "));
            return;
          }
          const word = document.createElement("span");
          word.className = "word";
          const inner = document.createElement("span");
          inner.className = "word-inner";
          inner.style.setProperty("--i", String(Math.min(index, 24)));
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

function staggerDelays(root) {
  const delays = new Map();
  root.querySelectorAll("[data-stagger]").forEach((group) => {
    Array.from(group.children).forEach((child, i) => {
      const item = child.matches(".reveal, .reveal-scale, [data-split]")
        ? child
        : child.querySelector(".reveal, .reveal-scale, [data-split]");
      if (item) delays.set(item, Math.min(i, 6) * 0.08);
    });
  });
  return delays;
}

/* --------------------------------------------------------------------------
   Home hero: intro timeline, mouse-tilt parallax, scroll-linked fade.
   -------------------------------------------------------------------------- */
function setupHomeHero(hero, introDelay, addListener) {
  const q = gsap.utils.selector(hero);

  const cards = q(".float-card");
  cards.forEach((card) => {
    const rot = parseFloat(getComputedStyle(card).getPropertyValue("--rot")) || 0;
    gsap.set(card, { rotation: rot });
  });

  const tl = gsap.timeline({ delay: introDelay, defaults: { ease: "power4.out" } });
  tl.fromTo(q(".hero-kicker"), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0)
    .fromTo(
      q(".hero-title .line-inner"),
      { yPercent: 118, rotate: 3 },
      { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.1 },
      0.05
    )
    .fromTo(q(".hero-sub"), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.58)
    .fromTo(q(".hero-actions"), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.7)
    .fromTo(q(".hero-meta"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.82)
    .fromTo(
      q(".hero-stage"),
      { y: 34, autoAlpha: 0, scale: 0.94 },
      { y: 0, autoAlpha: 1, scale: 1, duration: 1.3, ease: "power3.out" },
      0.35
    );

  cards.forEach((card, i) => {
    const rot = parseFloat(getComputedStyle(card).getPropertyValue("--rot")) || 0;
    tl.fromTo(
      card,
      { autoAlpha: 0, scale: 0.82, y: 42, rotation: rot * 2.4 },
      { autoAlpha: 1, scale: 1, y: 0, rotation: rot, duration: 1.05, ease: "back.out(1.5)" },
      0.55 + i * 0.12
    );
  });

  tl.fromTo(
    q(".float-chip"),
    { autoAlpha: 0, scale: 0.78, y: 10 },
    { autoAlpha: 1, scale: 1, y: 0, duration: 0.75, stagger: 0.1, ease: "back.out(2)" },
    0.95
  ).fromTo(q(".scroll-cue"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }, 1.1);

  // Pointer tilt + layered parallax
  const stage = hero.querySelector(".hero-stage");
  if (stage && finePointer()) {
    gsap.set(stage, { transformPerspective: 1200, transformOrigin: "50% 50%" });
    const stageRY = gsap.quickTo(stage, "rotationY", { duration: 0.65, ease: "power3.out" });
    const stageRX = gsap.quickTo(stage, "rotationX", { duration: 0.65, ease: "power3.out" });

    const layerConfig = [
      { selector: ".ring", depth: 16 },
      { selector: ".orb", depth: 26 },
      { selector: ".float-card", depth: 18 },
      { selector: ".float-chip", depth: 30 },
    ].map((layer) => ({
      depth: layer.depth,
      items: Array.from(stage.querySelectorAll(layer.selector)).map((el, i) => ({
        direction: i % 2 === 0 ? 1 : -1,
        xTo: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
        yTo: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
      })),
    }));

    addListener(hero, "pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      stageRY(nx * 9);
      stageRX(-ny * 7);
      layerConfig.forEach((layer) => {
        layer.items.forEach((item) => {
          item.xTo(nx * layer.depth * 2 * item.direction);
          item.yTo(ny * layer.depth * 2 * item.direction);
        });
      });
    });
    addListener(hero, "pointerleave", () => {
      stageRY(0);
      stageRX(0);
      layerConfig.forEach((layer) => {
        layer.items.forEach((item) => {
          item.xTo(0);
          item.yTo(0);
        });
      });
    });
  }

  // Scroll-linked parallax + fade
  gsap
    .timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 },
    })
    .to(q(".hero-copy"), { yPercent: -12, autoAlpha: 0.12, ease: "none" }, 0)
    .to(q(".hero-stage"), { yPercent: 13, rotateZ: 1.6, ease: "none" }, 0)
    .to(q(".scroll-cue"), { autoAlpha: 0, duration: 0.22, ease: "none" }, 0);
}

/* --------------------------------------------------------------------------
   Inner page hero intro
   -------------------------------------------------------------------------- */
function setupPageHero(root, introDelay) {
  const pageHero = root.querySelector(".page-hero");
  if (!pageHero) return;
  const q = gsap.utils.selector(pageHero);

  gsap
    .timeline({ delay: introDelay, defaults: { ease: "power4.out" } })
    .fromTo(q(".eyebrow"), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0)
    .fromTo(q(".page-hero-copy"), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.95 }, 0.35)
    .fromTo(
      q(".pill-tag"),
      { y: 14, autoAlpha: 0, scale: 0.9 },
      { y: 0, autoAlpha: 1, scale: 1, duration: 0.65, stagger: 0.07, ease: "back.out(1.8)" },
      0.5
    )
    .fromTo(
      q(".page-decor"),
      { scale: 0.6, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 1.3, stagger: 0.12, ease: "power3.out" },
      0.1
    );
}

/* --------------------------------------------------------------------------
   Scroll reveals: cards, lists, split headings, proof numbers
   -------------------------------------------------------------------------- */
function setupReveals(root, items, introDelay) {
  const delays = staggerDelays(root);
  const vh = window.innerHeight || 800;

  items.forEach((item) => {
    // Safari can finish anchor scrolling before the form's reveal fires.
    if (item.classList.contains("brief-form") && !finePointer()) {
      gsap.set(item, { autoAlpha: 1, y: 0 });
      return;
    }
    const groupDelay = delays.get(item) || 0;
    const rect = item.getBoundingClientRect();
    const inView = rect.top < vh * 0.92 && rect.bottom > 0;
    const delay = (inView ? introDelay : 0) + groupDelay;
    const trigger = { trigger: item, start: "top 88%", once: true };

    if (item.hasAttribute("data-split")) {
      // Keep the heading container visible; only the words are masked.
      gsap.set(item, { autoAlpha: 1, y: 0 });
      const words = item.querySelectorAll(".word-inner");
      gsap.fromTo(
        words,
        { yPercent: 118, rotate: 3 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.08,
          ease: "power4.out",
          stagger: 0.045,
          delay,
          scrollTrigger: trigger,
          onComplete: () => item.classList.add("is-inview"),
        }
      );
      return;
    }

    if (item.classList.contains("reveal-scale")) {
      gsap.fromTo(
        item,
        { autoAlpha: 0, scale: 0.96, y: 20 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          delay,
          scrollTrigger: trigger,
          onComplete: () => item.classList.add("is-inview"),
        }
      );
      return;
    }

    gsap.fromTo(
      item,
      { autoAlpha: 0, y: 30 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.95,
        ease: "power3.out",
        delay,
        scrollTrigger: trigger,
        onComplete: () => item.classList.add("is-inview"),
      }
    );
  });
}

/* --------------------------------------------------------------------------
   Marquee: GSAP loop whose direction and speed react to scroll velocity.
   -------------------------------------------------------------------------- */
function setupMarquee(root, addListener) {
  const track = root.querySelector(".marquee-track");
  if (!track) return;
  const marquee = track.parentElement;

  gsap.set(track, { xPercent: 0 });
  const tween = gsap.to(track, { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
  let hovered = false;
  let resetCall = null;

  addListener(marquee, "mouseenter", () => {
    if (!finePointer()) return;
    hovered = true;
    tween.pause();
  });
  addListener(marquee, "mouseleave", () => {
    if (!hovered) return;
    hovered = false;
    tween.timeScale(1);
    tween.play();
  });

  ScrollTrigger.create({
    trigger: marquee,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      if (hovered) return;
      const velocity = self.getVelocity();
      const boost = gsap.utils.clamp(-4, 3.2, velocity / 480);
      tween.timeScale(boost < 0 ? Math.max(-4, 1 + boost) : 1 + boost);
      if (resetCall) resetCall.kill();
      resetCall = gsap.delayedCall(0.16, () => {
        if (!hovered) tween.timeScale(1);
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Service card 3D tilt + spotlight (drives the CSS custom properties)
   -------------------------------------------------------------------------- */
function setupTilt(root, addListener) {
  if (!finePointer()) return;

  root.querySelectorAll(".service-card[data-tilt]").forEach((card) => {
    const set = (name, value) => card.style.setProperty(name, value);

    addListener(card, "mouseenter", () => card.classList.add("is-tilting"));
    addListener(card, "mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      set("--mx", `${(x * 100).toFixed(1)}%`);
      set("--my", `${(y * 100).toFixed(1)}%`);
      set("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
      set("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
    });
    addListener(card, "mouseleave", () => {
      card.classList.remove("is-tilting");
      set("--rx", "0deg");
      set("--ry", "0deg");
      set("--mx", "50%");
      set("--my", "50%");
    });
  });
}

/* --------------------------------------------------------------------------
   Magnetic buttons / links (GSAP quickTo)
   -------------------------------------------------------------------------- */
function setupMagnetic(root, addListener) {
  if (!finePointer()) return;

  root.querySelectorAll(".magnetic").forEach((element) => {
    const xTo = gsap.quickTo(element, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(element, "y", { duration: 0.35, ease: "power3.out" });
    let active = false;

    addListener(element, "mousemove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.26;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.34;
      if (!active) {
        active = true;
        element.classList.add("is-magnet");
      }
      xTo(x);
      yTo(y);
    });
    addListener(element, "mouseleave", () => {
      if (!active) return;
      active = false;
      element.classList.remove("is-magnet");
      gsap.to(element, { x: 0, y: 0, duration: 0.85, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
    });
  });
}

/* --------------------------------------------------------------------------
   Services sticky subnav: highlight the section in view
   -------------------------------------------------------------------------- */
function setupSubnav(root, registerCleanup) {
  const links = Array.from(root.querySelectorAll(".subnav a[href^='#']"));
  if (!links.length || !("IntersectionObserver" in window)) return;

  const map = new Map();
  links.forEach((link) => {
    const section = root.querySelector(link.getAttribute("href"));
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
  registerCleanup(() => observer.disconnect());
}

/* --------------------------------------------------------------------------
   FAQ accordion: one open at a time
   -------------------------------------------------------------------------- */
function setupFaq(root, addListener) {
  root.querySelectorAll(".faq-list").forEach((list) => {
    const items = Array.from(list.querySelectorAll("details"));
    items.forEach((item) => {
      addListener(item, "toggle", () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Proof numbers count up when they scroll into view
   -------------------------------------------------------------------------- */
function setupCounters(root) {
  root.querySelectorAll(".proof-stat strong, .about-facts dd").forEach((el) => {
    const text = el.textContent.trim();
    if (!/^\d+$/.test(text)) {
      gsap.fromTo(
        el,
        { scale: 0.8, autoAlpha: 0, transformOrigin: "left center" },
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.8,
          ease: "back.out(2)",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        }
      );
      return;
    }
    const target = parseInt(text, 10);
    const pad = text.length;
    const state = { value: 0 };
    gsap.to(state, {
      value: target,
      duration: 1.7,
      ease: "power2.out",
      snap: { value: 1 },
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => {
        el.textContent = String(Math.round(state.value)).padStart(pad, "0");
      },
    });
  });
}

/* --------------------------------------------------------------------------
   Services rail: floats in from the left once the service blocks begin,
   then stays fixed on the right. Also tracks which section is in view.
   -------------------------------------------------------------------------- */
function setupServiceRail(root, registerCleanup, reduceMotion) {
  const rail = root.querySelector(".service-rail");
  if (!rail) return;
  const links = Array.from(rail.querySelectorAll(".service-rail__link"));
  const label = rail.querySelector(".service-rail__label");
  const startTrigger = root.querySelector(".service-details");
  const endTrigger = root.querySelector(".extras") || startTrigger;

  if (!startTrigger) return;

  gsap.set(rail, { autoAlpha: 0, visibility: "hidden" });
  if (!reduceMotion) gsap.set([label, ...links], { x: -130, autoAlpha: 0 });

  let shown = false;
  const show = () => {
    if (shown) return;
    shown = true;
    if (reduceMotion) {
      gsap.set(rail, { autoAlpha: 1, visibility: "visible" });
      return;
    }
    gsap.killTweensOf([rail, label, ...links]);
    gsap.to(rail, { autoAlpha: 1, visibility: "visible", duration: 0.25, ease: "power1.out", overwrite: "auto" });
    gsap.to(label, { x: 0, autoAlpha: 1, duration: 0.65, ease: "power3.out", overwrite: "auto" });
    gsap.to(links, {
      x: 0,
      autoAlpha: 1,
      duration: 0.9,
      stagger: 0.085,
      ease: "back.out(1.7)",
      overwrite: "auto",
      delay: 0.06,
    });
  };
  const hide = () => {
    if (!shown) return;
    shown = false;
    if (reduceMotion) {
      gsap.set(rail, { autoAlpha: 0, visibility: "hidden" });
      return;
    }
    gsap.killTweensOf([rail, label, ...links]);
    gsap.to([...links].reverse(), { x: -130, autoAlpha: 0, duration: 0.4, stagger: 0.04, ease: "power2.in", overwrite: "auto" });
    gsap.to(label, { x: -130, autoAlpha: 0, duration: 0.4, ease: "power2.in", overwrite: "auto" });
    gsap.to(rail, { autoAlpha: 0, visibility: "hidden", duration: 0.45, delay: 0.18, ease: "power1.in", overwrite: "auto" });
  };

  const trigger = ScrollTrigger.create({
    trigger: startTrigger,
    start: "top 72%",
    endTrigger,
    end: "top 62%",
    onEnter: show,
    onEnterBack: show,
    onLeave: hide,
    onLeaveBack: hide,
  });
  registerCleanup(() => trigger.kill());

  if (!("IntersectionObserver" in window)) return;
  const pairs = links
    .map((link) => [root.querySelector(link.getAttribute("href")), link])
    .filter(([section]) => section);
  if (!pairs.length) return;
  const setActive = (activeLink) => links.forEach((link) => link.classList.toggle("is-active", link === activeLink));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const pair = pairs.find(([section]) => section === entry.target);
        if (pair) setActive(pair[1]);
      });
    },
    { rootMargin: "-38% 0px -52% 0px", threshold: 0 }
  );
  pairs.forEach(([section]) => observer.observe(section));
  registerCleanup(() => observer.disconnect());
}

/* --------------------------------------------------------------------------
   Entry point — runs per route inside a GSAP context scoped to <main>.
   -------------------------------------------------------------------------- */
export function runPageAnimations(root, { reduceMotion = false, introDelay = 0.35 } = {}) {
  if (!root) return () => {};

  const cleanups = [];
  const addListener = (target, type, handler, options) => {
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  };
  const registerCleanup = (fn) => cleanups.push(fn);

  const ctx = gsap.context(() => {
    root.querySelectorAll("[data-split]").forEach(splitWords);
    const revealItems = Array.from(root.querySelectorAll(".reveal, .reveal-scale, [data-split]"));

    setupFaq(root, addListener);
    setupSubnav(root, registerCleanup);

    if (reduceMotion) {
      revealItems.forEach((item) => item.classList.add("is-inview"));
      setupServiceRail(root, registerCleanup, true);
      return;
    }

    setupServiceRail(root, registerCleanup, false);
    const hero = root.querySelector(".hero");
    if (hero) setupHomeHero(hero, introDelay, addListener);
    else setupPageHero(root, introDelay);

    setupReveals(root, revealItems, introDelay);
    setupMarquee(root, addListener);
    setupTilt(root, addListener);
    setupMagnetic(root, addListener);
    setupCounters(root);
  }, root);

  // Recalculate trigger positions once fonts finish loading.
  let cancelled = false;
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
  }

  return () => {
    cancelled = true;
    cleanups.forEach((fn) => fn());
    ctx.revert();
  };
}
