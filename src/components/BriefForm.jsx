import Arrow from "./Arrow";
import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { enquiries } from "../data/pricing";

/* Contact form: sends the brief to our Resend-backed endpoint, which emails
   rootzero.desk@gmail.com. Shows sending, success and error states in place. */
export default function BriefForm() {
  const [params] = useSearchParams();
  const plan = enquiries.get(params.get("plan"));
  const formRef = useRef(null);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = formRef.current;
    if (!form || !form.reportValidity() || status?.type === "sending") return;

    const data = new FormData(form);
    const value = (key) => String(data.get(key) || "").trim();
    const name = value("name");
    const payload = {
      name,
      email: value("email"),
      phone: value("phone"),
      service: value("service"),
      message: value("message"),
      company: value("company"),
    };

    setStatus({ type: "sending" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus({ type: "error", message: result.error || "Could not send the enquiry right now." });
        return;
      }

      form.reset();
      setStatus({ type: "success", firstName: (name.split(/\s+/)[0] || "there").trim() });
    } catch {
      setStatus({ type: "error", message: "Could not reach the server. Please check your connection and try again." });
    }
  };

  const sending = status?.type === "sending";

  return (
    <>
      <form ref={formRef} id="briefForm" noValidate={false} autoComplete="on" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Name <span>*</span></label>
            <input id="name" name="name" type="text" placeholder="e.g. Ananya Sharma" required autoComplete="name" maxLength={120} />
          </div>

          <div className="field">
            <label htmlFor="email">Email <span>*</span></label>
            <input id="email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" maxLength={200} />
          </div>

          <div className="field">
            <label htmlFor="phone">Phone number <span>*</span></label>
            <input id="phone" name="phone" type="tel" placeholder="Your phone number" required autoComplete="tel" maxLength={40} />
          </div>

          <div className="field">
            <label htmlFor="service">Enquiry <span>*</span></label>
            <select id="service" name="service" defaultValue={plan?.service || ""} required>
              <option value="" disabled>Choose a service</option>
              <option value="Resume / CV">Resume / CV</option>
              <option value="Portfolio or business website">Portfolio or business website</option>
              <option value="Social media management">Social media management</option>
              <option value="Site care or add-on">Site care or other services</option>
              <option value="Not sure yet">Not sure yet</option>
            </select>
          </div>

          <div className="field field--full">
            <label htmlFor="message">What are you trying to achieve? <span>*</span></label>
            <textarea id="message" name="message" defaultValue={plan ? `I'd like a quote for ${plan.name}.\n` : ""} placeholder="A few lines about your background, your goal, and anything we should keep private." required maxLength={6000}></textarea>
          </div>
        </div>

        {/* Honeypot: hidden from people, tempting to bots. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="company">Company</label>
          <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="form-foot">
          <p>We keep your details private and ask permission before sharing documents with external tools.</p>
          <button className="btn btn--solid magnetic" type="submit" disabled={sending}>
            {sending ? "Sending" : "Send enquiry"} <span className="arrow"><Arrow /></span>
          </button>
        </div>
      </form>

      <div
        className={`form-status${status ? " is-visible" : ""}${status?.type === "error" ? " is-error" : ""}`}
        id="formStatus"
        role="status"
        aria-live="polite"
      >
        {status?.type === "success" && (
          <>
            Thanks, {status.firstName}. Your enquiry is in. We'll reply within one business day. If you'd rather write directly, use{" "}
            <a href="mailto:rootzero.desk@gmail.com">rootzero.desk@gmail.com</a>.
          </>
        )}
        {status?.type === "error" && (
          <>
            {status.message} Write to{" "}
            <a href="mailto:rootzero.desk@gmail.com">rootzero.desk@gmail.com</a> and we'll pick it up from there.
          </>
        )}
      </div>
    </>
  );
}
