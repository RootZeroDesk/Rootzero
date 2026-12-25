import WebGLBackground from "../components/WebGLBackground";

export default function Home() {
  return (
    <>
      <section className="hero" aria-label="Introduction">
        <WebGLBackground variant="hero" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow hero-kicker">Root Zero Studio</span>

            <h1 className="hero-title">
              <span className="line">
                <span className="line-inner" style={{ "--d": "0s" }}>
                  Show
                </span>
              </span>
              <span className="line">
                <span className="line-inner" style={{ "--d": ".1s" }}>
                  what you
                </span>
              </span>
              <span className="line">
                <span className="line-inner" style={{ "--d": ".2s" }}>
                  <em>do best.</em>
                </span>
              </span>
            </h1>

            <p className="hero-sub">
              We write resumes, build portfolios and business websites, and
              manage social media for students, creators and businesses.
            </p>

            <div className="hero-actions">
              <a className="btn btn--solid magnetic" href="/services">
                Explore services <span className="arrow">↗</span>
              </a>
              <a className="btn btn--ghost magnetic" href="/demos">
                View demos
              </a>
            </div>

            <ul className="hero-meta">
              <li>Written quotes</li>
              <li>Reply within one business day</li>
            </ul>
          </div>

          <div className="hero-stage" aria-hidden="true">
            <div className="stage-scale">
              <span className="stage-glow"></span>
              <span className="ring ring--a"></span>
              <span className="ring ring--b"></span>
              <span className="ring ring--c"></span>
              <span className="orb orb--lime"></span>
              <span className="orb orb--clay"></span>

              <div className="float-card fc-browser">
                <div className="fc-bar">
                  <i></i>
                  <i></i>
                  <i></i>
                  <span>yourname.studio</span>
                </div>
                <div className="fc-browser-body">
                  <div className="fc-nav"></div>
                  <div className="fc-word">
                    Selected
                    <br />
                    <em>projects.</em>
                  </div>
                  <span className="fc-circle"></span>
                  <div className="fc-pills">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>

              <div className="float-card fc-resume">
                <div className="fc-res-top">
                  <span>ROOT ZERO</span>
                  <span className="fc-tag">SAMPLE</span>
                </div>
                <div className="fc-name">Aarav Mehta</div>
                <div className="fc-role">
                  Product Analyst · 3 yrs experience
                </div>
                <div className="fc-rule"></div>
                <div className="fc-label">EXPERIENCE</div>
                <div className="fc-line"></div>
                <div className="fc-line mid"></div>
                <div className="fc-line short"></div>
                <div className="fc-label">SKILLS</div>
                <div className="fc-line"></div>
                <div className="fc-line mid"></div>
                <span className="fc-stamp">
                  ATS
                  <br />
                  READY
                </span>
              </div>

              <div className="float-card fc-social">
                <div className="fc-social-top">
                  <span>@yourbrand</span>
                  <span>↗</span>
                </div>
                <div className="fc-grid">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
                <div className="fc-foot">PLANNED · DESIGNED · POSTED</div>
              </div>

              <span className="float-chip chip--a">
                <i className="chip-dot"></i>Portfolio preview
              </span>
              <span className="float-chip chip--b">
                <i className="chip-dot"></i>Ready for review
              </span>
            </div>
          </div>
        </div>

        <span className="scroll-cue" aria-hidden="true">
          Scroll to explore <i></i>
        </span>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) =>
            [
              "Resume writing",
              "Student portfolios",
              "Interactive projects",
              "Business websites",
              "Social media",
              "Site care",
            ].map((label) => (
              <span className="marquee-item" key={copy + label}>
                {label} <i>✳</i>
              </span>
            )),
          )}
        </div>
      </div>
      <ServiceCards />
      <Showcase />
      <Process />
    </>
  );
}

// Retain the previous long sections without rendering or animating them.
function HiddenHomeSections() {
  return (
    <>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <span className="marquee-item">
            ATS-friendly resumes <i>✦</i>
          </span>
          <span className="marquee-item">
            Fast static websites <i>✦</i>
          </span>
          <span className="marquee-item">
            Social media management <i>✦</i>
          </span>
          <span className="marquee-item">
            NDA-aware handling <i>✦</i>
          </span>
          <span className="marquee-item">
            Zero monthly hosting fees <i>✦</i>
          </span>
          <span className="marquee-item">
            Human-made, always <i>✦</i>
          </span>
          <span className="marquee-item">
            ATS-friendly resumes <i>✦</i>
          </span>
          <span className="marquee-item">
            Fast static websites <i>✦</i>
          </span>
          <span className="marquee-item">
            Social media management <i>✦</i>
          </span>
          <span className="marquee-item">
            NDA-aware handling <i>✦</i>
          </span>
          <span className="marquee-item">
            Zero monthly hosting fees <i>✦</i>
          </span>
          <span className="marquee-item">
            Human-made, always <i>✦</i>
          </span>
        </div>
      </div>

      <section className="section section--light gap-redesign" id="gap">
        <div className="container">
          <div className="section-head gap-redesign__head">
            <div>
              <span className="eyebrow">01 — The gap</span>
              <h2 className="section-title reveal" data-split>
                Good people get <em>overlooked</em> for fixable reasons.
              </h2>
            </div>
            <p className="section-side reveal" style={{ "--d": ".15s" }}>
              Most people don't have a talent problem — they have a presentation
              problem. The good news: presentation is fixable in days, not
              months.
            </p>
          </div>

          <div className="gap-editorial">
            <div className="gap-editorial__intro reveal">
              <span>THE REAL ISSUE</span>
              <p>Great work shouldn’t get lost in the way it’s presented.</p>
            </div>
            <div className="gap-editorial__list" data-stagger>
              <article className="gap-story reveal">
                <span className="gap-story__number">
                  01 <i></i> RESUMES
                </span>
                <div className="gap-story__content">
                  <h3>
                    Resumes that stall <em>before</em> a human reads them.
                  </h3>
                  <p>
                    Cluttered columns, generic bullets, and formatting that
                    trips screening software quietly filter out qualified
                    people. The work was real — the document just didn't show
                    it.
                  </p>
                </div>
                <span className="gap-story__mark" aria-hidden="true">
                  ↗
                </span>
              </article>
              <article className="gap-story reveal">
                <span className="gap-story__number">
                  02 <i></i> WEBSITES
                </span>
                <div className="gap-story__content">
                  <h3>
                    Websites that cost more to <em>keep alive</em> than to
                    build.
                  </h3>
                  <p>
                    Heavy page builders and monthly maintenance retainers turn a
                    simple portfolio or starter site into a subscription. It
                    should be an asset, not a bill.
                  </p>
                </div>
                <span className="gap-story__mark" aria-hidden="true">
                  ↗
                </span>
              </article>
              <article className="gap-story reveal">
                <span className="gap-story__number">
                  03 <i></i> SOCIAL
                </span>
                <div className="gap-story__content">
                  <h3>
                    Social pages that go <em>quiet</em> after week two.
                  </h3>
                  <p>
                    Inconsistent posting, mismatched visuals, and no plan turn a
                    promising profile into a ghost town — right when a new
                    customer is checking you out.
                  </p>
                </div>
                <span className="gap-story__mark" aria-hidden="true">
                  ↗
                </span>
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ServiceCards() {
  return (
    <section className="section" id="services">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">01 / Services</span>
            <h2 className="section-title reveal" data-split>
              What are you <em>working on?</em>
            </h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Applying for an internship, opening a studio or looking after a
            growing business? Start with the part you need help with.
          </p>
        </div>

        <div className="service-grid" data-stagger>
          <article
            className="service-card service-card--resume reveal"
            data-tilt
            data-cursor="View"
          >
            <div className="card-top">
              <span className="card-index">01 / Resumes</span>
              <span className="card-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 3h7l4 4v14H7z" />
                  <path d="M14 3v4h4" />
                  <path d="M10 12h5M10 16h5" />
                </svg>
              </span>
            </div>
            <h3 className="card-title">
              Applying for a <em>new role?</em>
            </h3>
            <p className="card-copy">
              A college project can say a lot about your skills. We help you
              explain what you did, how you did it and what you learned.
            </p>
            <ul className="card-list">
              <li>Campus placements and internships</li>
              <li>Career changes</li>
              <li>Technical and specialist roles</li>
            </ul>
            <a className="card-cta" href="/services#resumes">
              Explore resumes <span aria-hidden="true">↗</span>
            </a>
          </article>

          <article
            className="service-card service-card--web reveal"
            data-tilt
            data-cursor="View"
          >
            <div className="card-top">
              <span className="card-index">02 / Websites</span>
              <span className="card-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 9h18" />
                  <path d="M9 13h6M9 16h4" />
                </svg>
              </span>
            </div>
            <h3 className="card-title">
              Need a place to <em>show your work?</em>
            </h3>
            <p className="card-copy">
              Give someone one link where they can explore your projects, see
              what you offer and get in touch.
            </p>
            <ul className="card-list">
              <li>Student portfolios</li>
              <li>Interactive engineering projects</li>
              <li>Creator and business websites</li>
            </ul>
            <a className="card-cta" href="/services#websites">
              Explore websites <span aria-hidden="true">↗</span>
            </a>
          </article>

          <article
            className="service-card service-card--social reveal"
            data-tilt
            data-cursor="View"
          >
            <div className="card-top">
              <span className="card-index">03 / Social</span>
              <span className="card-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="4" width="7" height="7" rx="1.5" />
                  <rect x="13" y="4" width="7" height="7" rx="1.5" />
                  <rect x="4" y="13" width="7" height="7" rx="1.5" />
                  <path d="M16.5 13.5v6M13.5 16.5h6" />
                </svg>
              </span>
            </div>
            <h3 className="card-title">
              Too busy to <em>post regularly?</em>
            </h3>
            <p className="card-copy">
              Send us the photos and clips you already have. We turn them into a
              week of posts you can review together.
            </p>
            <ul className="card-list">
              <li>Account setup</li>
              <li>Individual designs and Reel edits</li>
              <li>Monthly management</li>
            </ul>
            <a className="card-cta" href="/services#social">
              Explore social <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
function Showcase() {
  return (
    <section className="section section--light" id="work">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">02 / Demos</span>
            <h2 className="section-title reveal" data-split>
              See the work <em>up close.</em>
            </h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            These examples use fictional profiles. Open a sample to try it, or{" "}
            <a className="link-arrow" href="/demos">
              browse all demos ↗
            </a>
          </p>
        </div>

        <div className="showcase-grid">
          <article className="showcase showcase--resume reveal-scale">
            <div className="showcase-visual">
              <div className="paper-resume" aria-hidden="true">
                <div className="paper-top">
                  <span>ROOT ZERO · SAMPLE</span>
                  <span>ATS-READY</span>
                </div>
                <div className="paper-name">Meera Nair</div>
                <div className="paper-role">
                  Electrical Engineering Graduate
                </div>
                <div className="paper-line"></div>
                <div className="paper-label">EXPERIENCE</div>
                <div className="paper-bar w90"></div>
                <div className="paper-bar w78"></div>
                <div className="paper-bar w64"></div>
                <div className="paper-label">SKILLS</div>
                <div className="paper-bar w90"></div>
                <div className="paper-bar w78"></div>
                <span className="paper-stamp">
                  ROOT
                  <br />
                  ZERO
                </span>
              </div>
            </div>
            <div className="showcase-info">
              <div>
                <span className="showcase-tag">Resumes · Sample layout</span>
                <h3>One graduate. Three resume plans.</h3>
                <p>
                  See how Meera’s lab work and internship read in each version
                  of her application.
                </p>
              </div>
              <a
                className="showcase-stretch"
                href="/demos?show=resumes#gallery"
                aria-label="Compare resume samples"
              ></a>
              <a
                className="showcase-arrow"
                href="/demos?show=resumes#gallery"
                aria-hidden="true"
                tabIndex="-1"
              >
                ↗
              </a>
            </div>
          </article>

          <article className="showcase reveal-scale">
            <div className="showcase-visual">
              <div className="mock-browser" aria-hidden="true">
                <div className="mock-browser-bar">
                  <i></i>
                  <i></i>
                  <i></i>
                  <span>yourname.studio</span>
                </div>
                <div className="mock-browser-page">
                  <small>PORTFOLIO · BUILT BY ROOT ZERO</small>
                  <b>
                    Kavya’s
                    <br />
                    <em>circuits.</em>
                  </b>
                  <span className="mock-browser-orb"></span>
                  <div className="mock-browser-pills">
                    <i></i>
                    <i></i>
                    <i></i>
                  </div>
                </div>
              </div>
            </div>
            <div className="showcase-info">
              <div>
                <span className="showcase-tag">Websites · Sample build</span>
                <h3>What happens when the frequency changes?</h3>
                <p>
                  Try Kavya’s circuit models. Switch the input frequency and
                  compare the voltage traces.
                </p>
              </div>
              <a
                className="showcase-stretch"
                href="/demos?show=students"
                aria-label="View student portfolios"
              ></a>
              <a
                className="showcase-arrow"
                href="/demos?show=students"
                aria-hidden="true"
                tabIndex="-1"
              >
                ↗
              </a>
            </div>
          </article>

          <article className="showcase reveal-scale">
            <div className="showcase-visual">
              <div className="mock-social" aria-hidden="true">
                <div className="mock-social-head">
                  <span>@yourbrand</span>
                  <span>↗</span>
                </div>
                <div className="mock-social-grid">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
                <div className="mock-social-foot">
                  CONTENT THAT STAYS CONSISTENT
                </div>
              </div>
            </div>
            <div className="showcase-info">
              <div>
                <span className="showcase-tag">Social · Sample grid</span>
                <h3>A week at Northline Studio.</h3>
                <p>
                  See how a room tour, a materials poll and a look inside Aster
                  House fit into one week.
                </p>
              </div>
              <a
                className="showcase-stretch"
                href="/demos?show=social"
                aria-label="See sample posts"
              ></a>
              <a
                className="showcase-arrow"
                href="/demos?show=social"
                aria-hidden="true"
                tabIndex="-1"
              >
                ↗
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
function HiddenComparison() {
  return (
    <section className="section" id="why">
      <div className="container">
        <div className="why-layout">
          <div className="why-sticky reveal">
            <span className="eyebrow">04 — Why humans</span>
            <h2 className="section-title">
              AI can draft fast. It can't <em>care</em> about your deadline.
            </h2>
            <p>
              We're not anti-AI — we're anti-slop. Tools help us move quicker.
              People with names, judgment, and accountability decide what
              actually gets sent.
            </p>
            <a className="link-arrow" href="/why-us">
              Read our full stance <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="why-points" data-stagger>
            <div className="why-point reveal">
              <span className="num">01</span>
              <div>
                <h3>We ask before we assume</h3>
                <p>
                  A resume for a campus placement and one for a senior R&amp;D
                  role are different jobs. We read the brief, the background,
                  and the job description before touching a word.
                </p>
              </div>
            </div>
            <div className="why-point reveal">
              <span className="num">02</span>
              <div>
                <h3>A named person owns your work</h3>
                <p>
                  No ticket roulette. The person who scoped your project is the
                  one who delivers it — and the one who answers when you have a
                  question.
                </p>
              </div>
            </div>
            <div className="why-point reveal">
              <span className="num">03</span>
              <div>
                <h3>Judgment where it counts</h3>
                <p>
                  What to cut, what to emphasise, what to keep private. Those
                  calls take taste and context — not just a prompt and a
                  paragraph.
                </p>
              </div>
            </div>
            <div className="why-point reveal">
              <span className="num">04</span>
              <div>
                <h3>We hand over the keys</h3>
                <p>
                  Files, code, repositories, and accounts are yours once the
                  project settles. No hostage hosting, no lock-in, no mystery
                  logins.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
function Process() {
  return (
    <>
      <section className="section" id="process">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">03 / How we work</span>
              <h2 className="section-title reveal" data-split>
                From your first message to the <em>final files.</em>
              </h2>
            </div>
            <p className="section-side reveal" style={{ "--d": ".15s" }}>
              We work over email, WhatsApp or Discord. You can review the draft
              in your own time and send your feedback in one place.
            </p>
          </div>

          <div className="process-grid" data-stagger>
            <article className="process-card reveal">
              <span className="process-step">01</span>
              <h3>Tell us the goal</h3>
              <p>
                Send the job listing, a project report or a link to your page.
                Include your deadline and anything you want kept private.
              </p>
              <small>Intake</small>
            </article>
            <article className="process-card reveal">
              <span className="process-step">02</span>
              <h3>Get a clear scope</h3>
              <p>
                We confirm deliverables, timeline, revision rounds, and the fee
                before any work begins. You'll know exactly what you're getting.
              </p>
              <small>Fixed quote</small>
            </article>
            <article className="process-card reveal">
              <span className="process-step">03</span>
              <h3>We build, you review</h3>
              <p>
                Once we have your materials and advance, we prepare a draft.
                Point out anything that feels off and we’ll make the agreed
                changes.
              </p>
              <small>Revisions</small>
            </article>
            <article className="process-card reveal">
              <span className="process-step">04</span>
              <h3>Handover &amp; ownership</h3>
              <p>
                After final payment, we send the files included in your plan.
                For websites, you also get the code and account access.
              </p>
              <small>Yours to keep</small>
            </article>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-panel reveal-scale">
            <WebGLBackground variant="cta" />
            <div className="cta-orbit" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <i></i>
            </div>
            <span className="eyebrow eyebrow--bare">Get in touch</span>
            <h2 className="cta-title">
              What’s your <em>deadline?</em>
            </h2>
            <p className="cta-copy">
              If you have an application closing soon or a launch date in mind,
              tell us when. We’ll check what we can finish in time.
            </p>
            <div className="cta-actions">
              <a className="btn btn--solid magnetic" href="/contact">
                Start a brief <span className="arrow">↗</span>
              </a>
              <a className="btn btn--ghost magnetic" href="/pricing">
                Compare plans
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
