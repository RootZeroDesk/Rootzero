import Arrow from "./Arrow";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categories } from "../data/pricing";
import "../styles/resume-samples.css";

const resumeCategory = categories.find((c) => c.id === "resumes");
const plans = resumeCategory.plans;
const row = (label) =>
  resumeCategory.rows.find(([name]) => name === label).slice(1);
const lengths = row("Length");
const wordFile = row("Editable Word file");
const coverLetter = row("Cover letter");
const linkedin = row("LinkedIn profile update");
const delivery = row("Delivery").map((value) =>
  String(value).replace("hours", "hour"),
);
const revisions = row("Revision rounds");

const facts = [
  [
    "Edits to your existing draft",
    "Grammar and layout cleanup",
    `${lengths[0]} PDF${wordFile[0] ? " and editable Word file" : " only"}`,
    `${revisions[0]} revision round · ${delivery[0]} delivery`,
  ],
  [
    "Full rewrite and project descriptions",
    "Keywords for one job description",
    `${lengths[1]} PDF${wordFile[1] ? " and editable Word file" : " only"}`,
    `${revisions[1]} revision rounds · ${delivery[1]} delivery`,
  ],
  [
    "Everything in Professional",
    "Second targeted resume version",
    [coverLetter[2] && "Cover letter", linkedin[2] && "LinkedIn profile update"]
      .filter(Boolean)
      .join(" and "),
    `${lengths[2]} · PDF and editable Word file`,
    `${revisions[2]} revision rounds · ${delivery[2]} delivery`,
  ],
];

const docs = {
  fresher: {
    title: "Fresher resume",
    candidate: "Harsha Vardhan",
    stem: "Harsha-Vardhan-fresher",
    pages: 1,
    summary:
      "Harsha Vardhan finished his B.Com (Computer Applications) in 2025 and is applying for accounts assistant roles. His draft had grammar slips, a vague career objective and long paragraphs. We fixed the language, set a clean single-column layout and kept his order: education, internship, projects, skills.",
    note: "Open the draft he sent to compare. The Fresher plan edits an existing draft. It does not include a rewrite, job keywords or a Word file.",
  },
  professional: {
    title: "Professional resume",
    candidate: "Meera Nair",
    stem: "Meera-Nair-professional",
    pages: 1,
    summary:
      "Meera Nair is a 2026 EEE graduate from Nellore with a four-week motor testing internship. The sample ad asks for no-load current checks, oscilloscope readings and Excel test sheets. We rewrote the resume around those tasks and moved the internship above her projects.",
    note: "Her RC filter project now shows what she measured and what she calculated. The editable Word file is included so she can adapt it for other openings.",
  },
  premium: {
    title: "Quality resume",
    candidate: "Aditya Varma",
    stem: "Aditya-Varma-quality",
    pages: 2,
    summary:
      "Aditya Varma is a mechanical engineer from Visakhapatnam with four years and four months of experience. He started as a design engineer and now works in quality at Deccan Auto Components. This resume runs to two pages because his two jobs, the inspection sheet revision and his B.Tech project need the room.",
    note: "It is written for the quality job ad below. The Premium plan also includes a second resume for design roles, a cover letter and LinkedIn copy. Switch between them underneath.",
  },
  design: {
    title: "Design resume",
    candidate: "Aditya Varma",
    stem: "Aditya-Varma-design",
    pages: 1,
    summary:
      "The design version puts the SolidWorks work and the mounting bracket project first and compresses his quality role into short lines. It fits on one page.",
    note: "Same person, different job ad. The Premium plan allows up to two pages, but this version does not need them.",
  },
  letter: {
    title: "Cover letter",
    candidate: "Aditya Varma",
    stem: "Aditya-Varma-cover-letter",
    pages: 1,
    summary:
      "A letter for the quality engineer opening. Aditya uses one example from his current inspection work and one from his design background, and says what he wants from the next role.",
    note: "Written for the quality job ad used in the Premium samples.",
  },
  linkedin: {
    title: "LinkedIn copy",
    candidate: "Aditya Varma",
    stem: "Aditya-Varma-linkedin",
    pages: 1,
    summary:
      "Headline, About section, both jobs and his B.Tech project, ready to paste into a LinkedIn profile.",
    note: "Written in the same plain tone as his resumes, not as a sales pitch.",
  },
};
const ids = Object.keys(docs);
const folder = "/demos/resumes/";

const jobs = {
  testing: {
    title: "Graduate Trainee, Electrical Testing",
    ad: "Sample job ad",
    asks: [
      "No-load current checks on three-phase induction motors",
      "Bench measurements with an oscilloscope",
      "Excel test sheets and repeat readings",
    ],
    keywords: [
      "no load current",
      "three phases",
      "induction motors",
      "oscilloscope",
      "Excel",
      "test sheet",
      "repeat readings",
    ],
  },
  quality: {
    title: "Quality Engineer, Machined Components",
    ad: "Sample job ad",
    asks: [
      "Incoming inspection of machined parts against drawing dimensions",
      "First-article inspection reports and reading sheets",
      "Excel records, defect tagging and supplier follow-up",
    ],
    keywords: [
      "vernier caliper",
      "micrometer",
      "height gauge",
      "first-article inspection",
      "drawing tolerance",
      "Excel",
      "inspection report",
      "red-tag bin",
      "supplier",
    ],
  },
  design: {
    title: "Design Engineer, Mechanical Products",
    ad: "Sample job ad",
    asks: [
      "SolidWorks 3D modelling and dimensioned 2D drawings",
      "Static analysis in ANSYS Workbench",
      "Bills of materials and drawing changes",
    ],
    keywords: [
      "SolidWorks",
      "ANSYS Workbench",
      "2D drawings",
      "bill of materials",
      "factor of safety",
      "drawing change notes",
      "mounting bracket",
    ],
  },
};
const docJobs = {
  professional: "testing",
  premium: "quality",
  design: "design",
};

const draft = {
  name: "harsha vardhan",
  contact: "harsha.vardhan@example.com | Guntur, Andhra Pradesh",
  sections: [
    [
      "Career objective",
      "To work in a good company where I can use my accounting knowledge and grow with the company.",
    ],
    [
      "Education",
      "B.Com (Computer Applications), Sree Ramachandra Degree College, Guntur, 2022-2025, CGPA 7.9/10. Intermediate (MEC), St. Ann’s Junior College - 86.7%. SSC, Nirmala High School - 88.2%.",
    ],
    [
      "Internship",
      "I done 2 months internship in Sri Krishna & Associates, Guntur in April-May 2024. There I entered purchase invoices and payment entries in Tally and checked totals with day book. I also matched bank entries with cash book for two client accounts.",
    ],
    [
      "Projects",
      "1) GST invoice register in Excel: I maintained a practice register of 40 sales and purchase invoices in Excel. Used formulas to total CGST and SGST and checked the totals with the invoice copies.\n2) Tally practice set: I entered sales, purchase and payment vouchers in Tally and prepared the trial balance. Then matched it with the answer sheet given by lecturer.",
    ],
    [
      "Skills",
      "Tally, MS Excel, Word, Powerpoint. Languages: English, Telugu.",
    ],
    [
      "Declaration",
      "I hereby declare that above details are true to my knowledge.",
    ],
  ],
};

function escapeRe(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlighted({ text, words, active }) {
  if (!active || !words.length) return text;
  const pattern = new RegExp(`(${words.map(escapeRe).join("|")})`, "gi");
  return text
    .split(pattern)
    .map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));
}

export default function ResumeSamples() {
  const [params, setParams] = useSearchParams();
  const id = ids.includes(params.get("sample"))
    ? params.get("sample")
    : "fresher";
  const tier = Math.min(2, ids.indexOf(id));
  const doc = docs[id];
  const { title, candidate, pages } = doc;
  const file = folder + doc.stem;
  const previews = Array.from(
    { length: pages },
    (_, index) => file + (pages > 1 ? `-${index + 1}.webp` : ".webp"),
  );
  const [text, setText] = useState(null);
  const [mode, setMode] = useState("final");
  const [highlightOn, setHighlightOn] = useState(true);
  const reader = useRef(null);

  useEffect(() => {
    const abort = new AbortController();
    fetch(folder + "samples.json", { signal: abort.signal })
      .then((r) => r.json())
      .then(setText)
      .catch(() => {});
    return () => abort.abort();
  }, []);

  useEffect(() => {
    setMode("final");
    setHighlightOn(true);
  }, [id]);

  const job = jobs[docJobs[id]];
  const lines = text?.[id];
  const documentText = lines
    ?.map(([, line]) => line)
    .join(" ")
    .toLowerCase();
  const matched = job
    ? job.keywords.filter((word) => documentText?.includes(word.toLowerCase()))
    : [];
  const highlightWords = [...matched].sort((a, b) => b.length - a.length);

  function select(next) {
    setParams(
      { show: "resumes", sample: next },
      { replace: true, preventScrollReset: true },
    );
  }

  function openReader(nextMode = "final") {
    setMode(nextMode);
    setHighlightOn(true);
    reader.current?.showModal();
  }

  return (
    <section className="resume-exhibit" aria-label="Resume samples">
      <div className="resume-controls">
        <span className="eyebrow">Resume samples</span>
        <h2>
          Three candidates. <em>Three plans.</em>
        </h2>
        <p>
          Each plan uses a different fictional candidate. The starting point,
          the amount of detail and the files change with the price.
        </p>
        <div
          className="resume-switch"
          role="group"
          aria-label="Choose a resume plan"
        >
          {plans.map(([name], i) => (
            <button
              key={name}
              type="button"
              aria-pressed={tier === i}
              onClick={() => select(ids[i])}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="resume-story" key={id} aria-live="polite">
          <h3>{title}</h3>
          <p>{doc.summary}</p>
          <p>{doc.note}</p>
        </div>
        {tier === 2 && (
          <div
            className="resume-files"
            role="group"
            aria-label="Premium documents"
          >
            {ids.slice(2).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={id === key}
                onClick={() => select(key)}
              >
                {docs[key].title}
              </button>
            ))}
          </div>
        )}
        {job && (
          <div className="resume-job">
            <span className="resume-job-label">Job description used</span>
            <h4>{job.title}</h4>
            <p className="resume-job-ad">{job.ad}</p>
            <ul>
              {job.asks.map((ask) => (
                <li key={ask}>{ask}</li>
              ))}
            </ul>
            {matched.length > 0 && (
              <p className="resume-keywords">
                <span>Words from the ad used in this resume</span>
                {matched.map((word) => (
                  <span className="resume-tag" key={word}>
                    {word}
                  </span>
                ))}
              </p>
            )}
          </div>
        )}
        <ul
          className="resume-facts"
          aria-label={`Included in ${plans[tier][0]}`}
        >
          {facts[tier].map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <p className="resume-fineprint">
          Every plan includes clear, single-column formatting for applicant
          tracking systems and a searchable PDF. All three candidates are
          fictional.
        </p>
        <div className="resume-links">
          <button
            type="button"
            className="btn btn--solid"
            onClick={() => openReader("final")}
          >
            Read full size <Arrow />
          </button>
          {tier === 0 && (
            <button
              type="button"
              className="resume-linkbtn"
              onClick={() => openReader("draft")}
            >
              See the draft he sent <Arrow />
            </button>
          )}
          <a href={file + ".pdf"} download>
            PDF <Arrow down />
          </a>
          {tier > 0 && (
            <a href={file + ".docx"} download>
              Word <Arrow down />
            </a>
          )}
        </div>
        <div className="resume-links">
          <a className="studio-link" href="/pricing?service=resumes#plans">
            Compare prices <Arrow />
          </a>
          <a href={`/contact?plan=resumes-${plans[tier][0]}#brief`}>
            Ask about {plans[tier][0]} <Arrow />
          </a>
        </div>
      </div>
      <button
        type="button"
        className={"resume-paper" + (pages > 1 ? " resume-paper--spread" : "")}
        aria-label={`Read ${candidate}’s ${title} full size`}
        onClick={() => openReader("final")}
      >
        {previews.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`${candidate}, ${title}${pages > 1 ? `, page ${index + 1} of ${pages}` : ""}`}
            width="1340"
            height="1895"
          />
        ))}
      </button>
      <dialog
        ref={reader}
        className="resume-reader"
        aria-label={
          mode === "draft"
            ? "Draft received from Harsha"
            : `${title}, ${candidate}`
        }
        onClick={(e) => {
          if (e.target === reader.current) reader.current.close();
        }}
      >
        <div className="reader-bar">
          {mode === "draft" ? (
            <span>Draft received from Harsha</span>
          ) : (
            <a href={file + ".pdf"} target="_blank" rel="noopener noreferrer">
              Open original PDF <Arrow />
            </a>
          )}
          <div className="reader-actions">
            {mode === "final" && matched.length > 0 && (
              <button
                type="button"
                aria-pressed={highlightOn}
                onClick={() => setHighlightOn((on) => !on)}
              >
                {highlightOn
                  ? "✓ Ad keywords highlighted"
                  : "Highlight ad keywords"}
              </button>
            )}
            <button type="button" onClick={() => reader.current.close()}>
              Close ×
            </button>
          </div>
        </div>
        {mode === "draft" ? (
          <>
            <p className="reader-notice">
              This is the rough draft Harsha sent for the Fresher plan. The
              cleaned one-page PDF is the deliverable.
            </p>
            <article className="reader-draft">
              <h2>{draft.name}</h2>
              <p className="draft-contact">{draft.contact}</p>
              {draft.sections.map(([heading, body]) => (
                <section key={heading}>
                  <h3>{heading}</h3>
                  <p className="draft-body">{body}</p>
                </section>
              ))}
              <small>
                Sample draft as received / Not a Root Zero deliverable
              </small>
            </article>
          </>
        ) : lines ? (
          <article>
            {lines.map(([kind, line], index) => {
              const Tag =
                kind === "name" ? "h2" : kind === "section" ? "h3" : "p";
              return (
                <Tag className={"reader-" + kind} key={index}>
                  <Highlighted
                    text={line}
                    words={highlightWords}
                    active={highlightOn}
                  />
                </Tag>
              );
            })}
            <small>
              Fictional sample / Root Zero{pages > 1 ? ` / ${pages} pages` : ""}
            </small>
          </article>
        ) : (
          <div className="reader-pages">
            {previews.map((src, index) => (
              <img key={src} src={src} alt={`${title}, page ${index + 1}`} />
            ))}
          </div>
        )}
      </dialog>
      <a
        className="studio-link"
        href="/demos/alex-morgan-resume.html"
        target="_blank"
        rel="noopener noreferrer"
      >
        Another example: Alex Morgan, Product Design <Arrow />
      </a>
    </section>
  );
}
