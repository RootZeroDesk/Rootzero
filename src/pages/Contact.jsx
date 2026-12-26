import Arrow from "../components/Arrow";
import BriefForm from "../components/BriefForm";
import StudioHero from "../components/StudioHero";

const questions = [
  [
    "How do payments work?",
    "We agree on the fee, timeline and number of revisions in writing. Work begins once we have your advance and materials. We hand over the final files after you pay the balance.",
  ],
  [
    "Who owns the work?",
    "You do. After payment, you receive the files included in your plan, your website code and access to accounts we set up for you.",
  ],
  [
    "Is website hosting free?",
    "Eligible static sites can use free hosting. We check the provider’s terms for your project. You pay the registrar directly for a custom domain. We don’t add a markup.",
  ],
  [
    "Can you handle confidential projects?",
    "Yes. Tell us what must stay private. We can remove names, figures and other sensitive details. Only people working on your project see your materials.",
  ],
  [
    "How do you use writing tools?",
    "We may use AI for research or grammar checks. A person reviews the work. We ask permission before sharing client documents with these tools.",
  ],
  [
    "Can you guarantee an interview?",
    "No. We help you describe your experience accurately. The employer decides who gets interviewed.",
  ],
  [
    "What if I’m unsure which plan fits?",
    "Choose “Not sure yet” on the form and tell us what you need. We’ll recommend a plan before you commit.",
  ],
];

export default function Contact() {
  return (
    <>
      <StudioHero
        label="Contact"
        title={
          <>
            Get in <em>touch.</em>
          </>
        }
        links={[
          [<>Send an enquiry <Arrow down /></>, "#brief"],
          [<>Common questions <Arrow down /></>, "#faq"],
        ]}
      >
        Tell us what you need and when you need it. We’ll reply within one
        business day with any questions and the next steps.
      </StudioHero>
      <section className="contact-section" id="brief">
        <div className="container contact-grid">
          <div className="contact-intro reveal">
            <h2>
              What should I <em>send?</em>
            </h2>
            <p>
              A few lines are enough. For a resume, mention the role you want.
              For a website or social page, share a public link and tell us what
              you’d like visitors to do.
            </p>
            <p>
              Include your deadline and budget if you know them. Keep passwords,
              private documents and confidential project files out of this form.
            </p>
            <a className="studio-link" href="mailto:rootzero.desk@gmail.com">
              rootzero.desk@gmail.com <Arrow />
            </a>
            <p>
              Prefer WhatsApp or Discord? We can share those details in our
              reply.
            </p>
            <a className="studio-link" href="#faq">
              Payments, privacy and ownership <Arrow down />
            </a>
          </div>
          <div className="brief-form reveal">
            <BriefForm />
          </div>
        </div>
      </section>
      <section id="faq" className="faq-section">
        <div className="container faq-layout">
          <div className="reveal">
            <span className="eyebrow">Before you book</span>
            <h2 className="section-title">
              Common <em>questions.</em>
            </h2>
          </div>
          <div className="faq-list reveal">
            {questions.map(([q, a]) => (
              <details key={q} className="faq-item">
                <summary>
                  {q}
                  <span className="faq-icon" aria-hidden="true" />
                </summary>
                <div className="faq-answer">{a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
