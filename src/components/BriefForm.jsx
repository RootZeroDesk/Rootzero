import { useRef, useState } from "react";

/* Front-end demo brief form: validates, then opens the visitor's mail app
   with the brief pre-filled and addressed to rootzero.desk@gmail.com. */
export default function BriefForm() {
  const formRef = useRef(null);
  const [status, setStatus] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = formRef.current;
    if (!form || !form.reportValidity()) return;

    const data = new FormData(form);
    const value = (key) => String(data.get(key) || "").trim();
    const name = value("name");
    const email = "rootzero.desk@gmail.com";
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

    setStatus({ firstName: (name.split(/\s+/)[0] || "there").trim(), email });
    window.location.href = mailto;
  };

  return (
    <>
      <form ref={formRef} id="briefForm" noValidate={false} autoComplete="on" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Your name <span>*</span></label>
            <input id="name" name="name" type="text" placeholder="e.g. Ananya Sharma" required autoComplete="name" />
          </div>

          <div className="field">
            <label htmlFor="email">Email <span>*</span></label>
            <input id="email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" />
          </div>

          <div className="field">
            <label htmlFor="service">What do you need? <span>*</span></label>
            <select id="service" name="service" defaultValue="" required>
              <option value="" disabled>Choose a track</option>
              <option value="Resume / CV">Resume / CV</option>
              <option value="Portfolio or business website">Portfolio or business website</option>
              <option value="Social media management">Social media management</option>
              <option value="Site care or add-on">Site care or add-on</option>
              <option value="Not sure yet">Not sure yet — help me choose</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="timeline">Ideal timeline</label>
            <select id="timeline" name="timeline" defaultValue="">
              <option value="">Flexible — whenever it's done right</option>
              <option value="Within a week">Within a week</option>
              <option value="Within 2–4 weeks">Within 2–4 weeks</option>
              <option value="Just exploring">Just exploring for now</option>
            </select>
          </div>

          <div className="field field--full">
            <label htmlFor="links">Target role, current site, or social profile (optional)</label>
            <input id="links" name="links" type="text" placeholder="e.g. Senior Data Analyst at … · yourname.com · @yourbrand" />
          </div>

          <div className="field field--full">
            <label htmlFor="message">What are you trying to achieve? <span>*</span></label>
            <textarea id="message" name="message" placeholder="A few lines about your background, your goal, and anything we should keep private." required></textarea>
          </div>
        </div>

        <div className="form-foot">
          <p>Your details stay with Root Zero. We never share them, and we don't paste client documents into AI tools without consent.</p>
          <button className="btn btn--solid magnetic" type="submit">Send the brief <span className="arrow">↗</span></button>
        </div>
      </form>

      <div className={`form-status${status ? " is-visible" : ""}`} id="formStatus" role="status" aria-live="polite">
        {status && (
          <>
            Thanks, {status.firstName}. Your email app should now open with the brief pre-filled — hit send and we'll reply within one business day. If nothing opened, write to{" "}
            <a href={`mailto:${status.email}`}>{status.email}</a> directly.
          </>
        )}
      </div>
    </>
  );
}
