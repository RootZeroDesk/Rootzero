import { useEffect, useRef } from "react";
import gsap from "gsap";

/* Custom cursor: a crisp dot that snaps to the pointer and a trailing ring
   eased with GSAP quickTo. Mirrors the states styled in base.css. */
export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    const html = document.documentElement;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return undefined;

    const label = ring.querySelector("span");
    const hoverSelector = "a, button, summary, label, select, [data-cursor]";
    let active = false;

    const dotX = gsap.quickSetter(dot, "x", "px");
    const dotY = gsap.quickSetter(dot, "y", "px");
    const ringX = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });

    const clearState = () => {
      ring.classList.remove("is-hover", "is-label", "is-text");
      dot.classList.remove("is-text");
      if (label) label.textContent = "";
    };

    const activate = () => {
      if (active) return;
      active = true;
      html.classList.add("has-cursor");
    };

    const onMove = (event) => {
      activate();
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    };

    const onLeave = () => {
      active = false;
      html.classList.remove("has-cursor");
      clearState();
    };

    const onDown = () => dot.classList.add("is-down");
    const onUp = () => dot.classList.remove("is-down");

    const onOver = (event) => {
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
    };

    const onOut = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      const left = target.closest(`${hoverSelector}, input, textarea`);
      if (!left) return;
      if (event.relatedTarget instanceof Element && event.relatedTarget.closest(`${hoverSelector}, input, textarea`)) {
        return;
      }
      clearState();
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      gsap.killTweensOf([dot, ring]);
      html.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true"></div>
      <div className="cursor-ring" ref={ringRef} aria-hidden="true">
        <span></span>
      </div>
    </>
  );
}
