import Arrow from "../components/Arrow";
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
              <h1 className="page-title" data-split="true">Meet <em>Root Zero.</em></h1>
              <div className="page-hero-tags">
                <span className="pill-tag">Since 2026</span>
                <a className="pill-tag" href="#story">Our story <Arrow down /></a>
                <a className="pill-tag" href="#standards">Our standards <Arrow down /></a>
              </div>
            </div>
            <p className="page-hero-copy">
              We’re a digital studio working with students, professionals and businesses. We help people explain their work in resumes, on websites and through social media.
            </p>
          </div>
        </div>
      </section>

      <div className="services-story">
        <section className="about-root" id="story">
          <div className="container about-root__grid">
            <div className="about-root__lead reveal">
              <span className="eyebrow">Our story</span>
              <h2 className="about-root__title" data-split="true">It started with our <em>classmates.</em></h2>
            </div>
            <div className="about-root__body">
              <p className="reveal">
                Friends and classmates were getting passed over for roles they could do. Their resumes often left out the most interesting part of a project: the decisions they made and what they found.
              </p>
              <p className="reveal">
                That gap is why we started Root Zero in 2026. A circuit diagram, a graph and a few sentences about a decision can tell someone more than a list of software names.
              </p>
              <p className="about-root__pull reveal">
                <a href="/demos?show=students">See how a student project can look <Arrow /></a>
              </p>
            </div>
          </div>

          <div className="container">
            <dl className="about-facts" data-stagger>
              <div className="reveal"><dt>Studio started</dt><dd>In 2026</dd></div>
              <div className="reveal"><dt>Services</dt><dd>3</dd></div>
              <div className="reveal"><dt>Demo projects</dt><dd>7</dd></div>
              <div className="reveal"><dt>Business days to reply</dt><dd>1</dd></div>
            </dl>
          </div>
        </section>

        <section className="team-root" id="standards">
          <div className="container">
            <div className="team-root__head">
              <div className="reveal">
                <span className="eyebrow">Our standards</span>
                <h2 className="section-title" data-split="true">What you can <em>expect.</em></h2>
              </div>
              <p className="section-side reveal">
                We work remotely. You can review drafts and ask questions by email, WhatsApp or Discord.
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
                <h3>A written quote</h3>
                <p>We confirm the work, delivery date, fee and revisions before you pay.</p>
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
                <h3>Personal review</h3>
                <p>We check the details with you and ask before sharing documents with outside tools.</p>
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
                <p>After final payment, you receive your files, accounts and code.</p>
              </article>
            </div>
            <a className="studio-link" href="/contact#faq">How we handle payments and privacy <Arrow /></a>
          </div>
        </section>
      </div>
    </>
  );
}
