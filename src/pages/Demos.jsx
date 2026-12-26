import Arrow from "../components/Arrow";
import { useSearchParams } from "react-router-dom";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import StudioHero from "../components/StudioHero";
import ResumeSamples from "../components/ResumeSamples";

const filters = {
  all: "All demos",
  resumes: "Resumes",
  websites: "All websites",
  students: "Student portfolios",
  business: "Business sites",
  social: "Social media",
};
const projects = [
  [
    "students",
    "Kavya Reddy",
    "Inspect circuit diagrams, change a component and read the voltage on the graph.",
    "kavya.webp",
    "/demos/website%20demos/EEE%20student%20demo%20site/index.html",
  ],
  [
    "business",
    "Northline Studio",
    "Compare sketches with finished rooms and save ideas for a design brief.",
    "northline/preview.webp",
    "/demos/brand",
  ],
  [
    "students",
    "Nandini",
    "Browse a designer’s services and selected projects on one page.",
    "nandini-portfolio.jpg",
    "https://nandini-portfolio-bay.vercel.app/",
  ],
  [
    "business",
    "Ananya Rao",
    "Explore an interactive creator portfolio with moving type, sound and five themes.",
    "ananya-portfolio.jpg",
    "/demos/pro",
  ],
  [
    "resumes",
    "Three resume samples",
    "Compare a cleaned fresher draft, a one-job rewrite and a two-page professional set.",
    "resumes/Aditya-Varma-quality-1.webp",
    "/demos?show=resumes#gallery",
  ],
  [
    "business",
    "Aster House",
    "Walk through eight spaces in a 3D home. This custom project needs a separate quote.",
    "northline/house/preview.webp",
    "/demos/aster-house",
  ],
  [
    "social",
    "Northline on Instagram",
    "See a week of posts, captions and stories for an interiors studio.",
    "northline/grove-sm.webp",
    null,
  ],
];
const disciplines = {
  "Kavya Reddy": "Engineering portfolio",
  "Northline Studio": "Studio website",
  Nandini: "Design portfolio",
  "Ananya Rao": "Interactive portfolio",
  "Three resume samples": "Resume samples",
  "Aster House": "3D walkthrough",
  "Northline on Instagram": "Social media",
};
const posts = [
  [
    "Monday · Carousel",
    "grove",
    "A reading corner doesn’t need much room. Here, the window does most of the work. Swipe for the floor plan and the materials we chose.",
  ],
  [
    "Wednesday · Story",
    "linen",
    "Which would you choose for a quiet bedroom? Vote for warm oak or pale ash.",
  ],
  [
    "Friday · Post",
    "aster",
    "Afternoon at Aster House. We kept the seating low so you can see the garden from the front door. Take the house tour through the link in our bio.",
  ],
];
function SocialSample() {
  return (
    <details className="studio-sample">
      <summary>See sample week</summary>
      {posts.map(([day, image, caption]) => (
        <div key={day}>
          <img
            src={`/demos/northline/${image}-sm.webp`}
            alt=""
            loading="lazy"
          />
          <div>
            <strong>{day}</strong>
            <p>{caption}</p>
          </div>
        </div>
      ))}
    </details>
  );
}

function useGalleryMotion(filter) {
  const gallery = useRef(null);
  const firstVisit = useRef(true);
  useLayoutEffect(() => {
    const root = gallery.current;
    if (!root) return;
    const initial = firstVisit.current;
    firstVisit.current = false;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cleanups = [];
      const cards = Array.from(root.children);
      // Use layout positions, never transformed bounds, to avoid feedback as cards move.
      let layout = [];
      let previous = scrollY,
        lag = 0,
        raf = 0,
        last = 0;
      function measure() {
        const top = root.getBoundingClientRect().top + scrollY;
        layout = cards.map((card, index) => {
          const desktop = innerWidth >= 1080;
          const offset = desktop
            ? parseFloat(getComputedStyle(card).marginTop) > 0
            : index % 2 === 1;
          const speed =
            innerWidth <= 700
              ? offset
                ? 0.045
                : -0.025
              : offset
                ? 0.11
                : card.offsetWidth > root.clientWidth * 0.4
                  ? -0.045
                  : 0.025;
          return {
            card,
            center: top + card.offsetTop + card.offsetHeight / 2,
            speed,
          };
        });
        schedule();
      }
      function render(now) {
        raf = 0;
        const dt = Math.min(60, now - last || 16);
        last = now;
        const y = window.scrollY;
        const delta = y - previous;
        previous = y;
        // Catch up to native scrolling without capturing wheel, touch or keyboard input.
        const cap = Math.min(150, innerHeight * 0.16);
        lag = gsap.utils.clamp(
          -cap,
          cap,
          lag * Math.exp(-dt / 115) + delta * 0.68,
        );
        if (Math.abs(lag) < 0.15) lag = 0;
        const mid = y + innerHeight / 2 - lag;
        const limit = innerWidth <= 700 ? 16 : Math.min(86, innerHeight * 0.1);
        for (const { card, center, speed } of layout) {
          const shift = gsap.utils.clamp(-limit, limit, (center - mid) * speed);
          card.style.translate = `0 ${(lag + shift).toFixed(2)}px`;
          const pan = gsap.utils.clamp(
            -2,
            2,
            ((mid - center) / innerHeight) * 4,
          );
          card.style.setProperty(
            "--drift",
            `${(pan + (lag / cap) * 3).toFixed(2)}%`,
          );
        }
        if (lag) schedule();
      }
      function schedule() {
        if (!raf) raf = requestAnimationFrame(render);
      }
      measure();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", measure);
      cleanups.push(() => {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", measure);
        cancelAnimationFrame(raf);
        cards.forEach((card) => {
          card.style.removeProperty("translate");
          card.style.removeProperty("--drift");
        });
      });
      Array.from(root.children).forEach((card, index) => {
        const frame = card.querySelector(".studio-preview");
        const intro = gsap.timeline({
          delay: (initial ? 0.55 : 0) + (index % 3) * 0.09,
        });
        intro.from(card, {
          opacity: 0,
          y: 32,
          duration: 0.65,
          ease: "power3.out",
        });

        const tiltX = gsap.quickTo(frame, "rotationX", {
          duration: 0.48,
          ease: "power3.out",
        });
        const tiltY = gsap.quickTo(frame, "rotationY", {
          duration: 0.48,
          ease: "power3.out",
        });
        const move = (e) => {
          if (e.pointerType !== "mouse") return;
          const rect = card.getBoundingClientRect();
          tiltX((0.5 - (e.clientY - rect.top) / rect.height) * 10);
          tiltY(((e.clientX - rect.left) / rect.width - 0.5) * 13);
        };
        const reset = () => {
          tiltX(0);
          tiltY(0);
        };
        const reveal = () => intro.progress(1);
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", reset);
        card.addEventListener("focusin", reveal);
        cleanups.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", reset);
          card.removeEventListener("focusin", reveal);
        });
      });
      const observer = new ResizeObserver(measure);
      observer.observe(root);
      cards.forEach((card) => observer.observe(card));
      return () => {
        observer.disconnect();
        cleanups.forEach((fn) => fn());
      };
    });
    return () => media.revert();
  }, [filter]);
  return gallery;
}
export default function Demos() {
  const [params, setParams] = useSearchParams();
  const filter = Object.hasOwn(filters, params.get("show"))
    ? params.get("show")
    : "all";
  const gallery = useGalleryMotion(filter);
  const visible = projects.filter(
    ([type]) =>
      filter === "all" ||
      filter === type ||
      (filter === "websites" && ["students", "business"].includes(type)),
  );
  return (
    <>
      <StudioHero
        label="Sample work"
        title={
          <>
            Explore <em>demos.</em>
          </>
        }
        links={[
          [<>Browse examples <Arrow down /></>, "#gallery"],
          [<>Compare plans <Arrow /></>, "/pricing"],
        ]}
      >
        Try a circuit simulation, walk through a house or read sample resumes.
        These examples use fictional profiles and sample project details.
      </StudioHero>
      <div className="studio-page" id="gallery">
        <div className="studio-filters" role="group" aria-label="Filter demos">
          {Object.entries(filters).map(([key, label]) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() =>
                setParams(key === "all" ? {} : { show: key }, { replace: true })
              }
            >
              {label}
            </button>
          ))}
        </div>
        {filter === "resumes" ? (
          <ResumeSamples />
        ) : (
          <div
            ref={gallery}
            className="studio-gallery"
            key={filter}
            data-count={visible.length}
          >
            {visible.map(([type, name, description, image, url]) => {
              const preview = (
                <img loading="lazy" src={`/demos/${image}`} alt="" />
              );
              return (
                <article key={name} data-category={type}>
                  <div className="demo-label">
                    <span>{disciplines[name]}</span>
                  </div>
                  {url ? (
                    <a
                      aria-label={`Open ${name} demo in a new tab`}
                      className="studio-preview"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={url}
                    >
                      {preview}
                    </a>
                  ) : (
                    <div className="studio-preview">{preview}</div>
                  )}
                  <div className="studio-caption">
                    <h2>{name}</h2>
                  </div>
                  <p>{description}</p>
                  <div className="demo-actions">
                    {url ? (
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-link"
                        href={url}
                      >
                        {type === "resumes" ? "Compare resumes" : "Open demo"}{" "}
                        <Arrow />
                      </a>
                    ) : (
                      <SocialSample />
                    )}
                    <a
                      className="studio-link"
                      href={`/pricing?service=${type}`}
                    >
                      View plans <Arrow />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
