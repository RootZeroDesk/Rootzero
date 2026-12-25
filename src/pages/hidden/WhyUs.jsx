import WebGLBackground from "../../components/WebGLBackground";

export default function WhyUs() {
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
            <span className="eyebrow">Why Root Zero</span>
            <h1 className="page-title" data-split="true">AI is fast. <em>Judgment</em> is the difference.</h1>
            <div className="page-hero-tags">
              <span className="pill-tag">Human-made</span>
              <span className="pill-tag">NDA-aware</span>
              <span className="pill-tag">Direct communication</span>
              <span className="pill-tag">Full ownership on settlement</span>
            </div>
          </div>
          <p className="page-hero-copy">
            <strong>Anyone can generate a resume or a landing page in thirty seconds.</strong>
            Very few will read your job description closely, ask what's off limits, ship on time,
            and hand over clean files with their name attached. That's the job we've signed up for.
          </p>
        </div>
      </div>
    </section>

    
    <section className="section" id="compare" style={{ paddingTop: "clamp(56px, 7vw, 96px)" }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">01 — The honest comparison</span>
            <h2 className="section-title reveal" data-split>Where a generic AI draft falls short — and where <em>we don't</em>.</h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            AI is a genuinely useful tool, and we use it for speed. What it can't do is
            understand your context or own the outcome.
          </p>
        </div>

        <div className="versus-grid" data-stagger>
          
          <article className="versus-card versus-card--ai reveal">
            <div className="versus-head">
              <span className="versus-badge">Generic AI output</span>
            </div>
            <h3>Fast drafts. Flat, risky results.</h3>
            <p className="versus-lead">A prompt can produce something that looks like a resume or a website in seconds. Look closer and the cracks show.</p>
            <ul className="versus-list">
              <li>One generic voice, with no context about you, the role, or your audience</li>
              <li>Confident-sounding claims that can be exaggerated, vague, or simply wrong</li>
              <li>No one accountable when a deadline slips or a detail is off</li>
              <li>Your personal or client documents may be used to train models</li>
              <li>Pretty drafts that were never checked for ATS-safe structure or real handover</li>
            </ul>
          </article>

          
          <article className="versus-card versus-card--human reveal">
            <div className="versus-head">
              <span className="versus-badge">Root Zero</span>
            </div>
            <h3>Considered work. A real person behind it.</h3>
            <p className="versus-lead">We use tools for speed, then apply human context, review, and care before anything reaches you.</p>
            <ul className="versus-list">
              <li>Reads the brief, the job description, and what you'd rather keep private</li>
              <li>Rewrites for real impact instead of padding with buzzwords</li>
              <li>Capped revision rounds and clear delivery windows, agreed in writing</li>
              <li>NDA-aware redaction and careful handling of sensitive details</li>
              <li>Files, code, repositories, and accounts handed over cleanly once settled</li>
            </ul>
          </article>
        </div>

        
        <div className="proof-strip" data-stagger>
          <div className="proof-stat reveal">
            <strong>03</strong>
            <span>service tracks — resumes, websites, social — built to work alone or together</span>
          </div>
          <div className="proof-stat reveal">
            <strong>04</strong>
            <span>founding members, each owning a craft and a deliverable</span>
          </div>
          <div className="proof-stat reveal">
            <strong>0</strong>
            <span>monthly hosting fees on standard static website builds</span>
          </div>
          <div className="proof-stat reveal">
            <strong>1:1</strong>
            <span>direct access to the people doing the work — no account managers in between</span>
          </div>
        </div>
      </div>
    </section>

    
    <section className="section" id="principles" style={{ paddingTop: "clamp(40px, 5vw, 70px)" }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">02 — How we think</span>
            <h2 className="section-title reveal" data-split>Five habits that keep our work <em>honest</em>.</h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Not values on a wall. The rules we actually run projects by — and the things
            you're allowed to hold us to.
          </p>
        </div>

        <div className="principle-grid" data-stagger>
          <article className="principle reveal">
            <div className="principle-top">
              <span className="principle-num">01 / 05</span>
              <span className="principle-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5 10 17l9-10" />
                </svg>
              </span>
            </div>
            <h3>Clean beats clever</h3>
            <p>A resume should be readable by a screening system and a tired recruiter at 11pm. A website should load before your visitor's coffee cools. We optimise for the outcome, not the flex.</p>
          </article>

          <article className="principle reveal">
            <div className="principle-top">
              <span className="principle-num">02 / 05</span>
              <span className="principle-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" fill="currentColor" />
                </svg>
              </span>
            </div>
            <h3>One target at a time</h3>
            <p>A resume aimed at everyone speaks to no one. Each document is aligned to one real role or job description — and we'll tell you honestly when a light tweak won't be enough.</p>
          </article>

          <article className="principle reveal">
            <div className="principle-top">
              <span className="principle-num">03 / 05</span>
              <span className="principle-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v2.5" />
                </svg>
              </span>
            </div>
            <h3>Privacy is not optional</h3>
            <p>Sensitive details get redacted or generalised on request. Your documents, accounts, and brief stay limited to the people working on your project — never fed into random tools or shared outside the team.</p>
          </article>

          <article className="principle reveal">
            <div className="principle-top">
              <span className="principle-num">04 / 05</span>
              <span className="principle-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h16" /><path d="m14 6 6 6-6 6" />
                </svg>
              </span>
            </div>
            <h3>Careful with claims</h3>
            <p>No "guaranteed interview" promises, no bought followers, no mysterious metrics. If we can't stand behind a statement, it doesn't go on your resume, your website, or ours.</p>
          </article>

          <article className="principle principle--wide reveal">
            <div className="principle-top">
              <span className="principle-num">05 / 05</span>
              <span className="principle-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
                </svg>
              </span>
            </div>
            <h3>AI is our tool, never the author</h3>
            <p>We use AI the way a designer uses a calculator: for speed on small, low-stakes steps. Every decision that affects your story, your privacy, or your deadline stays with a person who is accountable to you.</p>
          </article>
        </div>

        
        <div className="ai-band reveal-scale">
          <div className="ai-band-grid">
            <div>
              <span className="eyebrow">Our working policy</span>
              <h3 style={{ marginTop: "18px" }}>Where we use AI — and where we <em>never</em> will.</h3>
              <p>
                We're not going to pretend the technology doesn't exist. Here's the short version
                of how it fits into a Root Zero project, in plain language.
              </p>
            </div>
            <div className="ai-rules">
              <div className="ai-rule"><b>OK</b> Brainstorming angles and rough outlines</div>
              <div className="ai-rule"><b>OK</b> Grammar checks and consistency sweeps</div>
              <div className="ai-rule"><b>OK</b> Background research on a role or industry</div>
              <div className="ai-rule ai-rule--muted"><b>NO</b> Sending your documents to tools without consent</div>
              <div className="ai-rule ai-rule--muted"><b>NO</b> Publishing generated copy without human review</div>
              <div className="ai-rule ai-rule--muted"><b>NO</b> Fake followers, automated DMs, or bot engagement</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    
    <section className="cta-section">
      <div className="container">
        <div className="cta-panel reveal-scale">
          <WebGLBackground variant="cta" />
          <div className="cta-orbit" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <span className="eyebrow eyebrow--bare">Sound like your kind of studio?</span>
          <h2 className="cta-title">Let's build something you're <em>proud to send</em>.</h2>
          <p className="cta-copy">
            Whether it's one resume or a full website and social setup, you'll get a clear scope,
            an honest timeline, and a person who answers.
          </p>
          <div className="cta-actions">
            <a className="btn btn--solid magnetic" href="/contact">Start a brief <span className="arrow">↗</span></a>
            <a className="btn btn--ghost magnetic" href="/services">Browse services</a>
          </div>
        </div>
      </div>
    </section>
  
    </>
  );
}
