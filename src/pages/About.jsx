import WebGLBackground from "../components/WebGLBackground";

export default function About() {
  return (
    <>
      <section className="page-hero about-hero">
        <WebGLBackground variant="page" />
        <span className="page-decor page-decor--ring" aria-hidden="true"></span>
        <span className="page-decor page-decor--orb" aria-hidden="true"></span>
        <span className="page-decor page-decor--dot" aria-hidden="true"></span>

        <div className="container">
          <div className="page-hero-grid">
            <div>
              <span className="eyebrow">About Root Zero</span>
              <h1 className="page-title" data-split="true">We do this <em>properly.</em></h1>
              <div className="page-hero-tags">
                <span className="pill-tag">Since 2024</span>
                <span className="pill-tag">Clear scope</span>
                <span className="pill-tag">Quotes per project</span>
                <span className="pill-tag">Work in your name</span>
              </div>
            </div>
            <p className="page-hero-copy">
              <strong>Root Zero is a digital studio for resumes, websites and social media.</strong>{" "}
              We plan carefully, quote clearly and deliver on time. Good work should not be a luxury.
            </p>
          </div>
        </div>
      </section>

      <div className="services-story">
        <section className="about-root" id="story">
          <div className="container about-root__grid">
            <div className="about-root__lead reveal">
              <span className="eyebrow">Our story</span>
              <h2 className="about-root__title" data-split="true">It started with people getting <em>skipped.</em></h2>
            </div>
            <div className="about-root__body">
              <p className="reveal">
                Friends and classmates kept getting passed over for work they could do. Their resumes
                were filtered out before a person read them, and their projects had no place to be seen.
              </p>
              <p className="reveal">
                So we started Root Zero in 2024. We do the work ourselves, quote clearly and keep prices
                sensible for students and first-time founders.
              </p>
              <p className="about-root__pull reveal">
                “If we can help you get through the door, we have done our job.”
              </p>
            </div>
          </div>

          <div className="container">
            <dl className="about-facts" data-stagger>
              <div className="reveal"><dt>Studio started</dt><dd>2024</dd></div>
              <div className="reveal"><dt>Resumes from</dt><dd>₹299</dd></div>
              <div className="reveal"><dt>Monthly hosting on static sites</dt><dd>₹0</dd></div>
              <div className="reveal"><dt>Work done in-house</dt><dd>100%</dd></div>
            </dl>
          </div>
        </section>

        <section className="team-root" id="standards">
          <div className="container">
            <div className="team-root__head">
              <div className="reveal">
                <span className="eyebrow">Our standards</span>
                <h2 className="section-title" data-split="true">What proper work <em>looks like.</em></h2>
              </div>
              <p className="section-side reveal">
                The rules we run every project by. You are allowed to hold us to them.
              </p>
            </div>

            <div className="principle-grid" data-stagger>
              <article className="principle reveal">
                <div className="principle-top">
                  <span className="principle-num">01 / 03</span>
                  <span className="principle-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 7h16M4 12h10M4 17h7" />
                    </svg>
                  </span>
                </div>
                <h3>Clear scope</h3>
                <p>Scope, price and timeline agreed before we start.</p>
              </article>

              <article className="principle reveal">
                <div className="principle-top">
                  <span className="principle-num">02 / 03</span>
                  <span className="principle-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" /><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.5 18.5 3 20l1.5-4.5Z" />
                    </svg>
                  </span>
                </div>
                <h3>Made by hand</h3>
                <p>Written, designed and built for your brief. No templates, no copy-paste.</p>
              </article>

              <article className="principle principle--wide reveal">
                <div className="principle-top">
                  <span className="principle-num">03 / 03</span>
                  <span className="principle-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l2.5 2.5M14.5 8.5 17 11" />
                    </svg>
                  </span>
                </div>
                <h3>Yours to keep</h3>
                <p>Files, accounts and code stay in your name.</p>
              </article>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
