import { useRef, useState } from "react";

/* Contact form: validates, then opens Gmail's compose window in a new tab
   with the enquiry pre-filled and addressed to rootzero.desk@gmail.com.
   Falls back to the visitor's mail app if the popup is blocked. */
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
      `Phone number: ${value("phone")}`,
      `Enquiry: ${value("service")}`,
      "",
      value("message"),
    ];

    const subject = `Enquiry — ${value("service")} — ${name}`;
    const body = lines.join("\n");
    const gmail =
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}` +
      `&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setStatus({ firstName: (name.split(/\s+/)[0] || "there").trim(), email });
    const win = window.open(gmail, "_blank");
    if (win) win.opener = null;
    else window.location.href = mailto;
  };

  return (
    <>
      <form ref={formRef} id="briefForm" noValidate={false} autoComplete="on" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Name <span>*</span></label>
            <input id="name" name="name" type="text" placeholder="e.g. Ananya Sharma" required autoComplete="name" />
          </div>

          <div className="field">
            <label htmlFor="email">Email <span>*</span></label>
            <input id="email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" />
          </div>

          <div className="field">
            <label htmlFor="phone">Phone number <span>*</span></label>
            <input id="phone" name="phone" type="tel" placeholder="Your phone number" required autoComplete="tel" />
          </div>

          <div className="field">
            <label htmlFor="service">Enquiry <span>*</span></label>
            <select id="service" name="service" defaultValue="" required>
              <option value="" disabled>Choose a track</option>
              <option value="Resume / CV">Resume / CV</option>
              <option value="Portfolio or business website">Portfolio or business website</option>
              <option value="Social media management">Social media management</option>
              <option value="Site care or add-on">Site care or add-on</option>
              <option value="Not sure yet">Not sure yet — help me choose</option>
            </select>
          </div>

          <div className="field field--full">
            <label htmlFor="message">What are you trying to achieve? <span>*</span></label>
            <textarea id="message" name="message" placeholder="A few lines about your background, your goal, and anything we should keep private." required></textarea>
          </div>
        </div>

        <div className="form-foot">
          <p>Your details stay with Root Zero. We never share them, and we don't paste client documents into AI tools without consent.</p>
          <button className="btn btn--solid magnetic" type="submit">Send enquiry <span className="arrow">↗</span></button>
        </div>
      </form>

      <div className={`form-status${status ? " is-visible" : ""}`} id="formStatus" role="status" aria-live="polite">
        {status && (
          <>
            Thanks, {status.firstName}. Gmail should open in a new tab with the enquiry ready — hit send and we'll reply within one business day. If nothing opened, write to{" "}
            <a href={`mailto:${status.email}`}>{status.email}</a> directly.
          </>
        )}
      </div>
    </>
  );
}
