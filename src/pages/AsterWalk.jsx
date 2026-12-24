import { useEffect, useRef, useState } from "react";
import "../styles/aster-walk.css";

const guide = "/demos/northline/house/";
const chapters = [
  [
    0,
    "Exterior",
    "Aster House",
    "A courtyard home in Bengaluru. Follow the afternoon light from the front lawn to the water garden.",
    "Lime plaster / teak screens",
    "exterior",
  ],
  [
    2,
    "Threshold",
    "Under the canopy",
    "A deep timber canopy shades the south door. The entrance stays open to the living room beyond.",
    "Sawn teak / clay render",
    "entry",
  ],
  [
    4,
    "Living",
    "A low horizon",
    "A low stone table sits in front of the sofa. The TV hangs above a floating oak console across the room.",
    "Limestone / woven wool",
    "living",
  ],
  [
    6,
    "Dining",
    "Six at the table",
    "Six upholstered chairs follow the curve of an oval limestone table. Two fluted walnut bases leave room for knees.",
    "Limestone / walnut / linen",
    "dining",
  ],
  [
    8,
    "Kitchen",
    "The working edge",
    "A stone island faces the dining room. Ribbed oak breaks up its long front; open shelves keep everyday pieces within reach.",
    "Limestone / fluted oak",
    "kitchen",
  ],
  [
    10,
    "Bedroom",
    "The quiet wing",
    "A plaster partition screens the bed from the gallery. Bedside lamps cast light beneath the continuous timber headboard.",
    "Walnut / linen / olive cotton",
    "bedroom",
  ],
  [
    12,
    "Bath",
    "Behind the screen",
    "A freestanding bath and wall-hung toilet share a sheltered alcove beneath the garden window.",
    "Honed stone / earthenware",
    "garden",
  ],
  [
    16,
    "Court",
    "Sky, framed",
    "Step out beneath the slatted pergola. A narrow path crosses the shallow pool and ends at the trees.",
    "Timber / still water",
    "court",
  ],
];
const references = [
  "A mature tree shades a sheltered lawn between two wings of a home.",
  "A corner window frames the trees beyond a timber-lined sitting area.",
  "Leather, linen and oak pick up the warm light from tall windows.",
  "A dark dining table anchors an open plan beside a timber screen.",
  "White cabinetry reflects daylight across a generous island.",
  "A timber ceiling and a low bed keep the view to the trees open.",
  "A freestanding bath sits in soft light beside a stone vanity.",
  "A shaded deck opens onto the lawn beneath a canopy of leaves.",
];
const fraction = (i) => chapters[i][0] / 16;
const nearest = (t) =>
  chapters.reduce(
    (best, _, i) =>
      Math.abs(t - fraction(i)) < Math.abs(t - fraction(best)) ? i : best,
    0,
  );
export default function AsterWalk() {
  const [active, setActive] = useState(0),
    [ready, setReady] = useState(false);
  const [photos, setPhotos] = useState(false);
  const [tvView, setTvView] = useState(false);
  const showPhotos = photos || !ready;
  const canvas = useRef(null),
    page = useRef(null),
    progress = useRef(null);
  const [, short, title, copy, materials, img] = chapters[active];
  useEffect(() => {
    document.title = "Aster House — A spatial study by Northline";
    const el = canvas.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false,
      model,
      frame = 0,
      last = -1;
    function draw() {
      frame = 0;
      const span = page.current.offsetHeight - el.parentElement.offsetHeight;
      const t = Math.min(
        1,
        Math.max(
          0,
          -page.current.getBoundingClientRect().top / Math.max(1, span),
        ),
      );
      const tv = t >= 4.65 / 16 && t < 5.5 / 16;
      const i = tv ? 2 : nearest(t);
      setTvView(tv);
      setActive(i);
      progress.current.style.transform = `scaleX(${t})`;
      const point = media.matches ? (tv ? 5 / 16 : fraction(i)) : t;
      if (point !== last) model?.render(point);
      last = point;
    }
    function redraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      last = -1;
      redraw();
    }
    function lost() {
      model?.dispose();
      model = null;
      setReady(false);
    }
    import("./asterModel")
      .then(({ mountHouse }) => {
        if (disposed) return;
        model = mountHouse(el, resize);
        last = -1;
        draw();
        setReady(true);
      })
      .catch(() => {
        if (!disposed) setReady(false);
      });
    el.addEventListener("webglcontextlost", lost);
    addEventListener("scroll", redraw, { passive: true });
    addEventListener("resize", resize);
    media.addEventListener("change", resize);
    redraw();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      model?.dispose();
      el.removeEventListener("webglcontextlost", lost);
      removeEventListener("scroll", redraw);
      removeEventListener("resize", resize);
      media.removeEventListener("change", resize);
    };
  }, []);
  function go(i, target = fraction(i)) {
    const el = page.current;
    scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        target * (el.offsetHeight - canvas.current.parentElement.offsetHeight),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <main className="aw" ref={page}>
      <div className="aw-screen">
        <canvas
          ref={canvas}
          style={{ opacity: ready ? 1 : 0 }}
          aria-hidden={showPhotos}
          role="img"
          aria-label={`Architectural model of Aster House: ${short}`}
        />
        {showPhotos && (
          <img
            key={img}
            className="aw-photo"
            src={guide + img + ".webp"}
            alt={references[active]}
          />
        )}
        <div className="aw-shade" />
        <header>
          <a className="aw-brand" href="/demos/brand">
            ◩ Northline
          </a>
          <span>FIELD STUDIES &nbsp; / &nbsp; Nº 01</span>
          <a href="/demos/brand">Studio & projects ↗</a>
        </header>
        <div className="aw-index">
          NL—01 &nbsp; / &nbsp; BENGALURU, IN{" "}
          <span>12°58′ N &nbsp; 77°35′ E</span>
        </div>
        {ready && (
          <button
            className="aw-mode"
            aria-pressed={photos}
            onClick={() => setPhotos(!photos)}
          >
            {photos ? "Return to 3D" : "Photo references"} ↗
          </button>
        )}
        <div className="aw-caption" key={active}>
          <small>
            {String(active + 1).padStart(2, "0")} / 08 &emsp;{" "}
            {showPhotos ? "Design reference · " + short : short + " study"}
          </small>
          {active === 0 ? <h1>{title}</h1> : <h2>{title}</h2>}
          <p>{showPhotos ? references[active] : copy}</p>
          {active === 0 ? (
            <button onClick={() => go(1)}>
              Scroll to enter <b>↓</b>
            </button>
          ) : active === 2 && !showPhotos ? (
            <button onClick={() => go(2, tvView ? fraction(2) : 5 / 16)}>
              {tvView ? "Face the sofa" : "View TV wall"} ↻
            </button>
          ) : active === 7 ? (
            <a href="/demos/brand">Visit the studio ↗</a>
          ) : (
            <em>
              {showPhotos ? "Reference photography · Unsplash" : materials}
            </em>
          )}
        </div>
        <footer>
          <a
            href={guide + "surfaces/credits.txt"}
            target="_blank"
            rel="noreferrer"
          >
            3D credits ↗
          </a>
          <nav aria-label="Jump to room">
            {chapters.map((c, i) => (
              <button
                key={c[1]}
                aria-current={i === active ? "step" : undefined}
                onClick={() => go(i)}
                aria-label={`Go to ${c[1]}`}
              >
                <i />
                {c[1]}
              </button>
            ))}
          </nav>
          <a href={guide + "index.html"}>Room guide ↗</a>
          <div className="aw-progress">
            <i ref={progress} />
          </div>
        </footer>
      </div>
    </main>
  );
}
