import Arrow from "./Arrow";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Cursor from "./Cursor";
import ThemeSwitcher from "./ThemeSwitcher";
import { runPageAnimations } from "../lib/pageAnimations";

gsap.registerPlugin(ScrollTrigger);

const PAGE_META = [
  { match: (p) => p === "/pricing", body: "page-pricing", title: "Pricing | Root Zero" },
  { match: (p) => p === "/", body: "page-home", title: "Root Zero | Resumes, websites and social media" },
  { match: (p) => p === "/services", body: "page-services", title: "Services | Root Zero" },
  { match: (p) => p === "/about", body: "page-about", title: "About Root Zero" },
  { match: (p) => p === "/demos", body: "page-demos", title: "Demos | Root Zero" },
  { match: (p) => p === "/contact", body: "page-contact", title: "Contact | Root Zero" },
];

const NAV = [
  { href: "/", label: "Home", index: "01" },
  { href: "/services", label: "Services", index: "02" },
  { href: "/demos", label: "Demos", index: "03" },
  { href: "/pricing", label: "Pricing", index: "04" },
  { href: "/about", label: "About", index: "05" },
  { href: "/contact", label: "Contact", index: "06" },
];

function Brand({ showTag = false }) {
  return (
    <a className="brand" href="/" aria-label="Root Zero home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="7.4" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5.2 18.8 18.8 5.2" stroke="#ccf56d" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="brand-name">Root Zero</span>
      {showTag && <span className="brand-tag">Studio</span>}
    </a>
  );
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const mainRef = useRef(null);
  const veilRef = useRef(null);
  const progressRef = useRef(null);
  const headerRef = useRef(null);
  const cleanupRef = useRef(null);
  const transitioningRef = useRef(false);
  const locationRef = useRef(location);
  locationRef.current = location;

  const reducedRef = useRef(false);
  if (typeof window !== "undefined") {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---- Route change: body class, title, scroll position ---- */
  useLayoutEffect(() => {
    const meta = PAGE_META.find((m) => m.match(location.pathname)) || PAGE_META[0];
    document.body.classList.remove(...PAGE_META.map(({ body }) => body), "menu-open");
    document.body.classList.add(meta.body);
    document.title = meta.title;
    setMenuOpen(false);

    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
      });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [location.pathname]);

  /* ---- Page enter: veil lift + GSAP page animations ---- */
  useEffect(() => {
    const root = mainRef.current;
    const veil = veilRef.current;
    const reduce = reducedRef.current;

    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    gsap.killTweensOf(veil);
    document.documentElement.classList.remove("is-booting");

    if (reduce) {
      gsap.set(veil, { yPercent: -101 });
      cleanupRef.current = runPageAnimations(root, { reduceMotion: true, introDelay: 0 });
    } else {
      gsap.set(veil, { yPercent: 0 });
      gsap.to(veil, { yPercent: -101, duration: 0.92, ease: "power4.inOut", delay: 0.06 });
      cleanupRef.current = runPageAnimations(root, { reduceMotion: false, introDelay: 0.38 });
    }

    transitioningRef.current = false;
    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(refreshId);
  }, [location.pathname]);

  useEffect(
    () => () => {
      if (cleanupRef.current) cleanupRef.current();
    },
    []
  );

  /* ---- Global menu lock + Escape ---- */
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ---- SPA link interception + GSAP veil cover ---- */
  useEffect(() => {
    const onClick = (event) => {
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const raw = anchor.getAttribute("href");
      if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const current = locationRef.current;
      const samePage = url.pathname === current.pathname && url.search === current.search;

      if (samePage) {
        if (url.hash) {
          setMenuOpen(false);
          return; // let the browser glide to the anchor
        }
        event.preventDefault();
        setMenuOpen(false);
        if (anchor.classList.contains("brand")) {
          window.scrollTo({ top: 0, behavior: reducedRef.current ? "instant" : "smooth" });
        }
        return;
      }

      event.preventDefault();
      setMenuOpen(false);
      if (transitioningRef.current) return;

      const destination = url.pathname + url.search + url.hash;
      if (reducedRef.current || !veilRef.current) {
        navigate(destination);
        return;
      }

      transitioningRef.current = true;
      gsap.killTweensOf(veilRef.current);
      gsap.to(veilRef.current, {
        yPercent: 0,
        duration: 0.55,
        ease: "power4.inOut",
        overwrite: true,
        onComplete: () => {
          transitioningRef.current = false;
          navigate(destination);
        },
      });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  /* ---- Scroll progress bar + compact header ---- */
  useEffect(() => {
    const header = headerRef.current;
    const progress = progressRef.current;

    const update = () => {
      const y = window.scrollY || 0;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        gsap.set(progress, { scaleX: ratio });
      }
    };

    const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    window.addEventListener("resize", update);
    update();

    return () => {
      trigger.kill();
      window.removeEventListener("resize", update);
    };
  }, []);

  const isActive = (href) => location.pathname === href;

  return (
    <>
      {/* Page transition veil */}
      <div className="page-veil" ref={veilRef} aria-hidden="true">
        <span>Root Zero</span>
      </div>

      {/* Scroll progress + custom cursor */}
      <div className="scroll-progress" ref={progressRef} aria-hidden="true"></div>
      <Cursor />

      {/* ===================== HEADER ===================== */}
      <header className="site-header" ref={headerRef}>
        <Brand showTag />

        <nav className="nav-links" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? "is-active" : undefined}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a className="btn btn--mini magnetic" href="/contact">
          Start a brief <span className="arrow"><Arrow /></span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobileMenu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
          <span></span>
        </button>
      </header>

      {/* Mobile menu */}
      <div className={`mobile-menu${menuOpen ? " is-open" : ""}`} id="mobileMenu">
        <nav className="mobile-nav" aria-label="Mobile">
          {NAV.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? "is-active" : undefined}
              style={{ "--i": i }}
              onClick={() => setMenuOpen(false)}
            >
              <span>{item.index}</span>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mobile-contact">
          <span>Write to us</span>
          <a href="mailto:rootzero.desk@gmail.com">rootzero.desk@gmail.com</a>
          <span>Reply within one business day</span>
        </div>
      </div>

      <main ref={mainRef} key={location.pathname}>
        <Outlet />
      </main>

      {/* ===================== FOOTER ===================== */}
      {location.pathname !== "/pricing" && <ThemeSwitcher />}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <Brand />
              <p>Resumes, websites and social media. <span>Working remotely since 2026.</span></p>
            </div>

            <div className="footer-cols">
              <div className="footer-col">
                <h4>Explore</h4>
                <a href="/">Home</a>
                <a href="/services">Services</a>
                <a href="/pricing">Pricing</a>
                <a href="/demos">Demos</a>
                <a href="/about">About us</a>
                <a href="/contact">Start a brief</a>
              </div>
              <div className="footer-col">
                <h4>Services</h4>
                <a href="/services#resumes">Resume writing</a>
                <a href="/services#websites">Portfolio websites</a>
                <a href="/services#social">Social media management</a>
                <a href="/services#extras">Other services</a>
              </div>
              <div className="footer-col">
                <h4>Reach us</h4>
                <a href="mailto:rootzero.desk@gmail.com">rootzero.desk@gmail.com</a>
                <span>Discord &amp; WhatsApp on request</span>
                <span>Reply within one business day</span>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Root Zero</span>
            <a href="/contact#faq">Payments, privacy and ownership <Arrow /></a>
          </div>
        </div>
      </footer>
    </>
  );
}
