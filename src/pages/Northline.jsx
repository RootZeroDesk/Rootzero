import { useEffect, useRef, useState } from "react";
import "../styles/northline.css";

const path = "/demos/northline/";
const rooms = [
  [
    "aster",
    "Aster House",
    "Residential",
    "Bengaluru",
    2025,
    "2,140",
    "A family of four wanted one room for the morning paper, piano practice and long Sunday lunches. We kept the centre loose. The chairs turn towards the windows before breakfast and back towards the sofa at dusk.",
    "Oak, saddle leather, wool",
  ],
  [
    "supper",
    "After Six",
    "Hospitality",
    "Mumbai",
    2025,
    "3,600",
    "The owner wanted the last two guests to feel as comfortable as the first twenty. A run of low lamps keeps the light on the tables, while dark timber lets the rest of the room recede.",
    "Smoked oak, brass, velvet",
  ],
  [
    "grove",
    "Grove Flat",
    "Residential",
    "Pune",
    2024,
    "1,680",
    "An old rain tree sits just outside the corner window. We dropped the seat height and kept tall storage on the opposite wall so the canopy fills the room from every chair.",
    "Cane, oak, cotton",
  ],
  [
    "field",
    "Field Notes",
    "Workplace",
    "Bengaluru",
    2024,
    "5,200",
    "Two teams needed quiet rooms around a shared library. Glazed partitions carry daylight deep into the plan, and a wide bench outside the meeting rooms catches conversations between calls.",
    "Steel, reeded glass, felt",
  ],
  [
    "slate",
    "Slate House",
    "Residential",
    "Hyderabad",
    2023,
    "3,150",
    "A family that eats together twice a day asked for the table to be the first thing you see. A timber screen hides the working kitchen while leaving a clear path for passing dishes.",
    "Ash, limestone, black steel",
  ],
  [
    "linen",
    "Linen Room",
    "Residential",
    "Chennai",
    2023,
    "1,920",
    "Facing west meant a hard afternoon glare. Deep curtains soften it, and the pale surfaces bounce what remains into the dining alcove. We kept the client’s collection of ceramics within reach.",
    "Flax, limewash, teak",
  ],
].map(([id, name, type, city, year, area, story, materials]) => ({
  id,
  name,
  type,
  city,
  year,
  area,
  story,
  materials,
}));
const services = [
  [
    "Residential",
    "A new home or a renovation. We map how you use each room, then draw the plan, detail the joinery and coordinate the build.",
  ],
  [
    "Hospitality",
    "For restaurants, cafés and small hotels. We walk the guest route and the service route before placing the first table.",
  ],
  [
    "Workplace",
    "We plan rooms around the way your team works, from acoustic separation to the number of chairs at lunch.",
  ],
  [
    "Consultation",
    "Bring a floor plan and one decision you’re stuck on. Leave with an annotated plan and a list of next steps.",
  ],
];
const finishes = [
  ["Oak", "#bb8c59"],
  ["Linen", "#ded4bc"],
  ["Slate", "#514f4b"],
  ["Clay", "#b96243"],
  ["Sage", "#929881"],
];
const num = (n) => String(n).padStart(2, "0");
const flip = (arr, value) =>
  arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value];
function Mark() {
  return (
    <a className="nl-logo" href="#nl-top" aria-label="Northline home">
      <svg viewBox="0 0 40 40" width="38" aria-hidden="true">
        <path
          fill="currentColor"
          d="M2 38V10l6-6v28zm10 0V4l16 17V8l6-6v34L18 19v13z"
        />
      </svg>
      Northline
    </a>
  );
}
function Bookmark({ on }) {
  return (
    <svg
      width="18"
      height="21"
      viewBox="0 0 18 21"
      fill={on ? "currentColor" : "none"}
      aria-hidden="true"
    >
      <path d="M2 2h14v17l-7-5-7 5Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
function Drawing({ room }) {
  const [cut, setCut] = useState(73);
  return (
    <div
      className={`nl-drawing ${cut < 62 ? "nl-sketch" : ""}`}
      style={{ "--cut": `${cut}%` }}
    >
      <img
        src={path + room.id + ".webp"}
        fetchPriority="high"
        alt={`${room.name} · ${room.materials}`}
      />
      <div className="nl-plan" aria-hidden="true">
        <img src={path + room.id + "-study.webp"} alt="" />
        <div className="nl-dim">+ ──── {room.area} FT² ──── +</div>
        <span>
          NL — {room.year} / {num(rooms.indexOf(room) + 1)}
          <br />
          INTERIOR STUDY
        </span>
      </div>
      <div className="nl-rail">
        <span>‹ &nbsp; ›</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={cut}
        aria-label="Reveal finished room"
        aria-valuetext={`${cut}% photograph`}
        onChange={(e) => setCut(+e.target.value)}
      />
    </div>
  );
}

// Export at A4 proportions entirely on the visitor's device. Contact fields
// stay off the sheet so it can be shared with suppliers.
async function exportBoard(saved, materials, service, city) {
  const images = await Promise.all(
    saved.map(async (r) => {
      const image = new Image();
      image.src = path + r.id + "-sm.webp";
      await image.decode();
      return image;
    }),
  );
  await document.fonts.ready;
  const page = document.createElement("canvas");
  page.width = 1600;
  page.height = 2263;
  const c = page.getContext("2d");
  c.fillStyle = "#f7f5ee";
  c.fillRect(0, 0, 1600, 2263);
  function label(text, x, y, font = "26px monospace", color = "#2b2922") {
    c.fillStyle = color;
    c.font = font;
    c.fillText(text, x, y, 1400);
  }
  label(
    "NORTHLINE    /    INTERIOR STUDY",
    100,
    120,
    "bold 28px monospace",
    "#a64024",
  );
  label(service, 100, 300, '150px "Instrument Serif"');
  label(city, 100, 364, "36px Manrope");
  const cols = images.length === 1 ? 1 : 2,
    rows = Math.ceil(images.length / cols);
  const w = cols === 1 ? 1400 : 680,
    h = 1300 / rows - 92;
  images.forEach((img, i) => {
    const x = 100 + (i % cols) * 720,
      y = 425 + Math.floor(i / cols) * (h + 92);
    const scale = Math.max(w / img.width, h / img.height);
    c.drawImage(
      img,
      (img.width - w / scale) / 2,
      (img.height - h / scale) / 2,
      w / scale,
      h / scale,
      x,
      y,
      w,
      h,
    );
    label(`${num(i + 1)}   /   ${saved[i].name}`, x, y + h + 45);
  });
  if (!saved.length) label("Room references open", 100, 550);
  label(
    "FINISHES    /    " + (materials.length ? num(materials.length) : "OPEN"),
    100,
    1810,
  );
  materials.forEach((name, i) => {
    c.fillStyle = finishes.find(([n]) => n === name)[1];
    c.fillRect(100 + i * 284, 1860, 262, 164);
    label(name, 100 + i * 284, 2070);
  });
  label(
    "FICTIONAL STUDIO     /     ROOT ZERO     +     CUSTOM WEBSITE DEMO",
    100,
    2180,
    "24px monospace",
    "#a64024",
  );
  const link = document.createElement("a");
  link.download = "Northline-moodboard.jpg";
  link.href = page.toDataURL("image/jpeg", 0.93);
  link.click();
}

function ProjectBrief({ saved, toggle, initial }) {
  const [step, setStep] = useState(0);
  const form = useRef(null);
  useEffect(() => {
    const drawer = form.current?.closest("dialog");
    if (drawer?.open) drawer.scrollTop = 0;
  }, [step]);
  const [service, setService] = useState(initial);
  const [materials, setMaterials] = useState([]);
  const [status, setStatus] = useState("");
  const [boardError, setBoardError] = useState(false);
  const [info, setInfo] = useState({
    city: "",
    size: "",
    note: "",
    name: "",
    phone: "",
    email: "",
    company: "",
  });
  const field = (key) => ({
    value: info[key],
    onChange: (e) => setInfo({ ...info, [key]: e.target.value }),
  });
  const summary = `Northline demo · ${service}
Location: ${info.city}
${service === "Hospitality" ? "Covers" : service === "Workplace" ? "Team size" : "Area (sq ft)"}: ${info.size || "Undecided"}
Rooms: ${saved.map((r) => r.name).join(", ") || "Open"}
Finishes: ${materials.join(", ") || "Open"}
${info.note}`;
  async function submit(e) {
    e.preventDefault();
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    if (status === "sending") return;
    setStatus("sending");
    try {
      const { name, phone, email, company } = info;
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          company,
          service: "Custom website · Northline demo",
          message: summary,
        }),
      });
      if (!response.ok || !(await response.json()).ok) throw Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }
  const downloads = (
    <div className="nl-downloads">
      {(saved.length > 0 || materials.length > 0) && (
        <button
          type="button"
          onClick={() => {
            setBoardError(false);
            exportBoard(saved, materials, service, info.city).catch(() =>
              setBoardError(true),
            );
          }}
        >
          Save mood board ↓
        </button>
      )}
      <a
        download="northline.txt"
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(summary)}
      >
        Download brief ↓
      </a>
      {boardError && (
        <p role="alert">A photo couldn’t load. Please try again.</p>
      )}
    </div>
  );
  if (status === "sent")
    return (
      <div role="status">
        <h2>Brief sent.</h2>
        <p>
          Root Zero received your enquiry about a custom website. A copy of your
          sample brief is available below.
        </p>
        {downloads}
        <button
          className="nl-cta"
          onClick={() => {
            setStep(0);
            setStatus("");
            setInfo({
              city: "",
              size: "",
              note: "",
              name: "",
              phone: "",
              email: "",
              company: "",
            });
          }}
        >
          New brief
        </button>
      </div>
    );
  return (
    <form ref={form} onSubmit={submit}>
      <small>Project brief &nbsp; / &nbsp; {num(step + 1)} of 03</small>
      <h2 aria-live="polite">
        {["Your references", "The space", "Review & send"][step]}
      </h2>
      {step === 0 && (
        <>
          <p>Pick rooms and finishes to build your sample brief.</p>
          <div className="nl-samples">
            {rooms.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={saved.includes(r)}
                onClick={() => toggle(r)}
              >
                <img src={path + r.id + "-sm.webp"} alt="" />
                {r.name}
                {saved.includes(r) ? " ✓" : ""}
              </button>
            ))}
          </div>
          <div className="nl-chips">
            {finishes.map(([name, color]) => (
              <button
                key={name}
                type="button"
                aria-pressed={materials.includes(name)}
                onClick={() => setMaterials(flip(materials, name))}
              >
                <i style={{ "--finish": color }} />
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <label>
            Service
            <select
              value={service}
              onChange={(e) => {
                setService(e.target.value);
                setInfo({ ...info, size: "" });
              }}
            >
              {services.map(([s]) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            City
            <input required maxLength="80" {...field("city")} />
          </label>
          <label>
            {service === "Hospitality"
              ? "Number of seats"
              : service === "Workplace"
                ? "Team size"
                : "Area (sq ft)"}{" "}
            · optional
            <input type="number" min="1" max="10000000" {...field("size")} />
          </label>
          <label>
            What should the space make possible?
            <textarea rows="3" maxLength="1600" {...field("note")} />
          </label>
        </>
      )}
      {step === 2 && (
        <>
          <pre>{summary}</pre>
          {downloads}
          <p>
            Northline is fictional. Only send this if you want Root Zero to
            contact you about building a website. Your details and sample brief
            will go to Root Zero.
          </p>
          <label>
            Name
            <input
              required
              autoComplete="name"
              maxLength="120"
              {...field("name")}
            />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              autoComplete="email"
              maxLength="200"
              {...field("email")}
            />
          </label>
          <label>
            Phone
            <input
              required
              type="tel"
              autoComplete="tel"
              maxLength="40"
              {...field("phone")}
            />
          </label>
          <input
            hidden
            tabIndex="-1"
            name="company"
            autoComplete="off"
            {...field("company")}
          />
          {status === "error" && (
            <p role="alert">
              Couldn’t send your brief. Try again, or{" "}
              <a href="/contact">contact Root Zero</a>.
            </p>
          )}
        </>
      )}
      <div className="nl-actions">
        {step > 0 && (
          <button
            type="button"
            disabled={status === "sending"}
            onClick={() => setStep(step - 1)}
          >
            ← Back
          </button>
        )}
        <button className="nl-cta" disabled={status === "sending"}>
          {step < 2
            ? "Continue →"
            : status === "sending"
              ? "Sending…"
              : "Send to Root Zero ↗"}
        </button>
      </div>
    </form>
  );
}

export default function Northline() {
  const [index, setIndex] = useState(0);
  const latest = useRef(0);
  async function select(i) {
    latest.current = i;
    await Promise.allSettled(
      [".webp", "-study.webp"].map((suffix) => {
        const img = new Image();
        img.src = path + rooms[i].id + suffix;
        return img.decode();
      }),
    );
    if (latest.current === i) setIndex(i);
  }
  const [filter, setFilter] = useState("All");
  const [saved, setSaved] = useState([]);
  const [detail, setDetail] = useState(null);
  const [service, setService] = useState("Residential");
  const [menu, setMenu] = useState(false);
  const dialog = useRef(null);
  const room = rooms[index];
  const toggle = (r) => setSaved((prev) => flip(prev, r));
  function open(r = null, s = r?.type || "Residential") {
    setMenu(false);
    setDetail(r);
    setService(s);
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
  }
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const save = (r) => (
    <button
      aria-label={"Save " + r.name}
      aria-pressed={saved.includes(r)}
      className="nl-pin"
      onClick={() => toggle(r)}
    >
      <Bookmark on={saved.includes(r)} />
    </button>
  );
  return (
    <div className="nl" id="nl-top">
      <header>
        <Mark />
        <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
          <a href="#nl-work">Projects</a>
          <a href="#nl-studio">Studio</a>
          <a href="#nl-services">Services</a>
        </nav>
        <button
          className="nl-saved"
          onClick={() => open()}
          aria-label={`${saved.length} saved rooms`}
        >
          <Bookmark on={saved.length > 0} />
          {saved.length}
        </button>
        <button className="nl-cta" onClick={() => open()}>
          Start a project <span>↗</span>
        </button>
        <button
          className="nl-menu"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? "×" : "☰"}
        </button>
      </header>
      <main>
        <section aria-label="Featured projects">
          <div className="nl-cover" key={room.id}>
            <Drawing room={room} />
            <div className="nl-heading" aria-live="polite">
              <small>
                {room.type} &nbsp; / &nbsp; {room.city}, India
              </small>
              <h1>{room.name}</h1>
              {room.id === "aster" && <a className="nl-tour-link" href="/demos/aster-house">Walk through in 3D ↗</a>}
              <button onClick={() => open(room)}>
                View project <span>↗</span>
              </button>
            </div>
          </div>
          <div className="nl-deck">
            <button
              aria-label="Previous project"
              onClick={() => select((index + rooms.length - 1) % rooms.length)}
            >
              ←
            </button>
            <small>
              {num(index + 1)} &nbsp; / &nbsp; {num(rooms.length)}
            </small>
            <button
              aria-label="Next project"
              onClick={() => select((index + 1) % rooms.length)}
            >
              →
            </button>
            <small>↔ &nbsp; Drag to compare sketch &amp; space</small>
            <div>
              {rooms.map((r, i) => (
                <button
                  key={r.id}
                  aria-label={"Show " + r.name}
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                >
                  <img src={path + r.id + "-sm.webp"} alt="" />
                </button>
              ))}
            </div>
          </div>
        </section>
        <section id="nl-work">
          <small>01 &nbsp; / &nbsp; Project archive</small>
          <h2>Selected spaces</h2>
          <div className="nl-filters">
            {["All", "Residential", "Workplace", "Hospitality"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="nl-gallery">
            {rooms
              .filter((r) => filter === "All" || filter === r.type)
              .map((r) => (
                <article key={r.id}>
                  <button onClick={() => open(r)}>
                    <div>
                      <img
                        loading="lazy"
                        src={path + r.id + "-sm.webp"}
                        alt=""
                      />
                    </div>
                    <h3>{r.name} ↗</h3>
                    <small>
                      {r.city} / {r.year}
                    </small>
                  </button>
                  {save(r)}
                </article>
              ))}
          </div>
        </section>
        <section id="nl-studio">
          <img
            loading="lazy"
            src={path + "grove-study.webp"}
            alt="Drawing of the corner windows at Grove Flat"
          />
          <div>
            <small>02 &nbsp; / &nbsp; The studio</small>
            <h2>
              Where does the <em>morning light</em> fall?
            </h2>
            <p>
              At Northline, we like to visit twice. Once when the day begins,
              and once when it winds down. A sunlit reading chair might sit in
              the path of the evening rush.
            </p>
            <p>
              Based in Bengaluru, we design homes, workplaces and places to eat
              across India. We draw every room down to the last light switch.
            </p>
          </div>
        </section>
        <section id="nl-services">
          <small>03 &nbsp; / &nbsp; Services</small>
          {services.map(([s, copy]) => (
            <details key={s}>
              <summary>{s}</summary>
              <p>{copy}</p>
              <button onClick={() => open(null, s)}>
                Start a {s.toLowerCase()} brief ↗
              </button>
            </details>
          ))}
        </section>
      </main>
      <footer>
        <button onClick={() => open()}>Start a project ↗</button>
        <div>
          <Mark />
          <span>Fictional studio · Custom / Brand demo by Root Zero</span>
          <a href="/services#website-demos">All website demos ↗</a>
        </div>
      </footer>
      <dialog
        ref={dialog}
        aria-label={detail?.name || "Project brief"}
        onClick={(e) => {
          if (
            e.target === dialog.current &&
            e.clientX < dialog.current.getBoundingClientRect().left
          )
            dialog.current.close();
        }}
      >
        <button
          className="nl-close"
          aria-label="Close"
          onClick={() => dialog.current.close()}
        >
          ×
        </button>
        {detail ? (
          <div className="nl-story">
            <small>
              {detail.city} / {detail.year}
            </small>
            <h2>{detail.name}</h2>
            <Drawing key={detail.id} room={detail} />
            <small>
              {detail.area} ft² · {detail.type}
            </small>
            <p>{detail.story}</p>
            <p>Palette — {detail.materials}</p>
            <div className="nl-actions">
              {save(detail)}
              <button
                className="nl-cta"
                onClick={() => {
                  if (!saved.includes(detail)) toggle(detail);
                  open(null, detail.type);
                }}
              >
                Use in my brief ↗
              </button>
            </div>
          </div>
        ) : (
          <ProjectBrief
            key={service}
            initial={service}
            saved={saved}
            toggle={toggle}
          />
        )}
      </dialog>
    </div>
  );
}
