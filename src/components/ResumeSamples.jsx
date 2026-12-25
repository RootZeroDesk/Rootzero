import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categories } from "../data/pricing";
import "../styles/resume-samples.css";

const plans = categories.find((c) => c.id === "resumes").plans;
const files = {
  fresher: [
    "Fresher resume",
    "We kept Meera’s original order and tightened the wording. Her degree comes first, followed by her internship and three college projects.",
    "A good fit if you already have a draft and need a clean PDF.",
  ],
  professional: [
    "Professional resume",
    "The employer wants someone who can record readings and check test results. Her motor testing internship now comes first. The filter project shows what she measured and what she expected.",
    "Includes an editable Word file for future applications.",
  ],
  premium: [
    "Testing resume",
    "The test record is the focus here. Meera explains how she kept repeat readings traceable and documented a 0.04 V difference in the lab.",
    "Premium also includes a second role example, a cover letter and LinkedIn copy. Explore them below.",
  ],
  simulation: [
    "Simulation resume",
    "For a power electronics opening, the converter project moves to the top. The description separates Meera’s simulation work from the rest of the team’s work.",
    "Same graduate, same projects, different job.",
  ],
  letter: [
    "Cover letter",
    "Meera describes a small decision she made in the motor shop and what she wants to learn on the job.",
    "Written for the electrical testing opening.",
  ],
  linkedin: [
    "LinkedIn copy",
    "A headline, an introduction and two entries Meera can use on her profile. The language is conversational so it sounds like her own account of the work.",
    "Covers both testing and simulation interests.",
  ],
};
const ids = Object.keys(files);
const folder = "/demos/resumes/";

export default function ResumeSamples() {
  const [params, setParams] = useSearchParams();
  const id = ids.includes(params.get("sample"))
    ? params.get("sample")
    : "fresher";
  const tier = Math.min(2, ids.indexOf(id));
  const [title, summary, note] = files[id];
  const file = folder + "Meera-Nair-" + id;
  const [text, setText] = useState(null);
  const reader = useRef(null);
  useEffect(() => {
    const abort = new AbortController();
    fetch(folder + "samples.json", { signal: abort.signal })
      .then((r) => r.json())
      .then(setText)
      .catch(() => {});
    return () => abort.abort();
  }, []);
  function select(next) {
    setParams(
      { show: "resumes", sample: next },
      { replace: true, preventScrollReset: true },
    );
  }
  return (
    <section className="resume-exhibit" aria-label="Resume samples">
      <div className="resume-controls">
        <span className="eyebrow">Electrical testing / Graduate trainee</span>
        <h2>
          One applicant, <em>three plans.</em>
        </h2>
        <p>
          Meera Nair is a fictional EEE graduate. All three resumes use the same
          internship, lab readings and project history.
        </p>
        <div
          className="resume-switch"
          role="group"
          aria-label="Choose a resume plan"
        >
          {plans.map(([name], i) => (
            <button
              key={name}
              aria-pressed={tier === i}
              onClick={() => select(ids[i])}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="resume-story" key={id} aria-live="polite">
          <h3>{title}</h3>
          <p>{summary}</p>
          <p>{note}</p>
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
                aria-pressed={id === key}
                onClick={() => select(key)}
              >
                {files[key][0]}
              </button>
            ))}
          </div>
        )}
        <div className="resume-links">
          <button
            className="btn btn--solid"
            onClick={() => reader.current.showModal()}
          >
            Read full size ↗
          </button>
          <a href={file + ".pdf"} download>
            PDF ↓
          </a>
          {tier > 0 && (
            <a href={file + ".docx"} download>
              Word ↓
            </a>
          )}
        </div>
        <div className="resume-links">
          <a className="studio-link" href="/pricing?service=resumes#plans">
            Compare prices ↗
          </a>
          <a href={`/contact?plan=resumes-${plans[tier][0]}#brief`}>
            Ask about {plans[tier][0]} ↗
          </a>
        </div>
      </div>
      <button
        className="resume-paper"
        aria-label={`Read ${title} full size`}
        onClick={() => reader.current.showModal()}
      >
        <img
          key={file}
          src={file + ".webp"}
          alt={`Meera Nair, ${title}`}
          width="1340"
          height="1895"
        />
      </button>
      <dialog
        ref={reader}
        className="resume-reader"
        aria-label={title}
        onClick={(e) => {
          if (e.target === reader.current) reader.current.close();
        }}
      >
        <div className="reader-bar">
          <a href={file + ".pdf"} target="_blank" rel="noopener noreferrer">
            Open original PDF ↗
          </a>
          <button onClick={() => reader.current.close()}>Close ×</button>
        </div>
        {text?.[id] ? (
          <article>
            {text[id].map(([kind, line], i) => {
              const Tag =
                kind === "name" ? "h2" : kind === "section" ? "h3" : "p";
              return (
                <Tag className={"reader-" + kind} key={i}>
                  {line}
                </Tag>
              );
            })}
            <small>Fictional sample / Root Zero</small>
          </article>
        ) : (
          <img src={file + ".webp"} alt={title} />
        )}
      </dialog>
      <a
        className="studio-link"
        href="/demos/alex-morgan-resume.html"
        target="_blank"
        rel="noopener noreferrer"
      >
        Another example: Alex Morgan, Product Design ↗
      </a>
    </section>
  );
}
