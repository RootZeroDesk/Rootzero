import { useEffect, useRef } from "react";

/* Root Zero mark as the pointer: lime ring, clay slash. */
export default function Cursor() {
  const markRef = useRef(null);

  useEffect(() => {
    const mark = markRef.current;
    if (!mark) return undefined;

    const html = document.documentElement;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!finePointer || reduceMotion) return undefined;

    let active = false;

    const activate = () => {
      if (active) return;
      active = true;
      html.classList.add("has-cursor");
    };

    const onMove = (event) => {
      activate();
      mark.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    };

    const onOver = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("input, textarea, select")) {
        mark.classList.remove("is-hover");
        mark.classList.add("is-text");
        return;
      }
      mark.classList.remove("is-text");
      mark.classList.toggle(
        "is-hover",
        Boolean(
          target.closest(
            "a, button, summary, label, [role='button'], [data-tilt]",
          ),
        ),
      );
    };

    const onLeave = () => {
      active = false;
      html.classList.remove("has-cursor");
      mark.classList.remove("is-down", "is-text", "is-hover");
    };

    const onDown = () => mark.classList.add("is-down");
    const onUp = () => mark.classList.remove("is-down");

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      html.classList.remove("has-cursor");
      mark.classList.remove("is-down", "is-text", "is-hover");
    };
  }, []);

  return (
    <div className="cursor-mark" ref={markRef} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <circle
          className="cursor-mark__ring"
          cx="16"
          cy="16"
          r="8.6"
          strokeWidth="2.2"
        />
        <path
          className="cursor-mark__slash"
          d="M6.6 25.4 25.4 6.6"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
