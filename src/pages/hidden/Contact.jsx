import WebGLBackground from "../../components/WebGLBackground";
import BriefForm from "../../components/BriefForm";

export default function Contact() {
  return (
    <>
      <section className="page-hero">
        <WebGLBackground variant="page" />
        <span className="page-decor page-decor--ring" aria-hidden="true"></span>
        <span className="page-decor page-decor--orb" aria-hidden="true"></span>
        <span className="page-decor page-decor--dot" aria-hidden="true"></span>

        <div className="container">
          <div className="page-hero-grid">
            <div>
              <span className="eyebrow">Contact</span>
              <h1 className="page-title" data-split="true">
                Start with the <em>brief</em>. We'll take it from there.
              </h1>
              <div className="page-hero-tags">
                <span className="pill-tag">Reply within 1 business day</span>
                <span className="pill-tag">Remote-first</span>
                <span className="pill-tag">Discord · WhatsApp · Email</span>
              </div>
            </div>
            <p className="page-hero-copy">
              <strong>Tell us what you're trying to achieve</strong> — a
              stronger resume, a site that finally feels like you, or social
              pages that stay consistent. We'll reply with next steps, a clear
              scope, and a fee. No sales script, no obligation.
            </p>
          </div>
        </div>
      </section>

      <section className="contact-section">
        <div className="container contact-grid">
          <div className="contact-intro reveal">
            <h2>
              Tell us where you're headed. We'll tell you what it <em>takes</em>
              .
            </h2>
            <p>
              No discovery-call maze. Send the form or an email; if we're a good
              fit, you'll get a clear plan and a written quote after the brief.
            </p>

            <div className="contact-cards">
              <div className="contact-card">
                <small>Email</small>
                <a href="mailto:rootzero.desk@gmail.com">
                  rootzero.desk@gmail.com
                </a>
              </div>
              <div className="contact-card">
                <small>WhatsApp / Discord</small>
                <span>Shared after the first reply</span>
              </div>
              <div className="contact-card">
                <small>Response time</small>
                <span>Within 1 business day</span>
              </div>
            </div>

            <div className="contact-steps">
              <div className="contact-step">
                <b>01</b>
                <span>
                  Send your brief
                  <small>Use the form here or email us directly.</small>
                </span>
              </div>
              <div className="contact-step">
                <b>02</b>
                <span>
                  Get a clear scope &amp; quote
                  <small>
                    Deliverables, timeline, revision rounds, and fee — in
                    writing.
                  </small>
                </span>
              </div>
              <div className="contact-step">
                <b>03</b>
                <span>
                  Confirm with an advance
                  <small>
                    The delivery clock starts once payment and all materials are
                    in.
                  </small>
                </span>
              </div>
              <div className="contact-step">
                <b>04</b>
                <span>
                  Review, then handover
                  <small>
                    Capped revision rounds, then files and accounts are yours.
                  </small>
                </span>
              </div>
            </div>
          </div>

          <div className="brief-form reveal" style={{ "--d": ".12s" }}>
            <div className="form-head">
              <h3>Contact us</h3>
              <span>~ 2 minutes</span>
            </div>

            <BriefForm />
          </div>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div className="container faq-layout">
          <div className="reveal">
            <span className="eyebrow">FAQ</span>
            <h2 className="section-title">
              Questions, answered <em>plainly</em>.
            </h2>
            <p className="section-side" style={{ marginTop: "22px" }}>
              Still unsure about something? Send us a message through the
              contact form — a real person reads every enquiry.
            </p>
          </div>

          <div className="faq-list reveal" style={{ "--d": ".12s" }}>
            <details className="faq-item" open>
              <summary>
                Do you guarantee an interview call or a job?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                No. We build clean, recruiter-readable documents and thoughtful
                positioning, but hiring decisions depend on many things outside
                anyone's control. Be wary of anyone who promises outcomes — we'd
                rather be honest and useful.
              </div>
            </details>

            <details className="faq-item">
              <summary>
                Will AI write my resume or website?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                No. A founder drafts, writes, and reviews every deliverable with
                you. We may use AI for small supporting tasks like grammar
                sweeps or early research, always under human review. The
                judgment and the final words are human.
              </div>
            </details>

            <details className="faq-item">
              <summary>
                Can you handle confidential work or NDA-covered roles?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                Yes. We can redact or generalise sensitive details and keep your
                materials limited to the people on your project. Tell us in the
                brief what needs to stay private, and we'll factor it into the
                scope.
              </div>
            </details>

            <details className="faq-item">
              <summary>
                Who owns the website, files, and accounts?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                You do — once the project is settled. That covers your resume
                files (PDF and editable Word), the website code and repository,
                and any accounts set up on your behalf. No hostage hosting and
                no lock-in.
              </div>
            </details>

            <details className="faq-item">
              <summary>
                Do you charge for website hosting?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                We deploy standard static sites on free tiers such as Cloudflare
                Pages or Vercel, so there is no monthly hosting fee from us on
                those builds. If you'd like a custom domain, you buy it in your
                own name — usually a small yearly registrar fee that we never
                mark up.
              </div>
            </details>

            <details className="faq-item">
              <summary>
                I'm not sure which service I need. Can you help?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                Of course. Describe the goal in the brief and we'll suggest the
                right track — or a combination — before quoting anything.
                Sometimes the honest answer is that you only need one small
                piece of the puzzle.
              </div>
            </details>

            <details className="faq-item">
              <summary>
                How do payments work?{" "}
                <span className="faq-icon" aria-hidden="true"></span>
              </summary>
              <div className="faq-answer">
                Once the scope is agreed, work begins after an advance and a
                complete brief. Final files and handovers are released after the
                balance is settled. The exact milestones are spelled out in your
                written quote before you commit.
              </div>
            </details>
          </div>
        </div>
      </section>
    </>
  );
}
