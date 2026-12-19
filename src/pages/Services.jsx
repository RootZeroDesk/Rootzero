import WebGLBackground from "../components/WebGLBackground";

export default function Services() {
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
            <span className="eyebrow">Services</span>
            <h1 className="page-title" data-split="true">Three tracks. One standard: work we'd <em>sign.</em></h1>
            <div className="page-hero-tags">
              <span className="pill-tag">ATS-friendly resumes</span>
              <span className="pill-tag">Static websites</span>
              <span className="pill-tag">Social media management</span>
              <span className="pill-tag">Scoped after the brief</span>
            </div>
          </div>
          <p className="page-hero-copy">
            <strong>Pick the track that fits — or combine them.</strong> Every project starts with
            a short brief and a written scope: deliverables, timeline, revision rounds, and fee,
            all agreed before we begin. No packages to decode, no surprise invoices.
          </p>
        </div>
      </div>
    </section>

    
    <nav className="subnav" aria-label="On this page">
      <div className="container subnav-inner">
        <span className="subnav-label">On this page</span>
        <a href="#resumes">Resumes</a>
        <a href="#websites">Websites</a>
        <a href="#social">Social</a>
        <a href="#extras">Add-ons</a>
        <a className="subnav-cta" href="/contact">Start a brief ↗</a>
      </div>
    </nav>

    
    <div className="service-details">
      <div className="container">

        
        <section className="service-detail" id="resumes">
          <div className="service-detail-grid">
            <div className="service-detail-copy reveal">
              <div className="detail-label"><span>01</span> ATS-friendly resumes</div>
              <h2 className="detail-title">A resume that clears the filter and <em>earns the read</em>.</h2>
              <p className="detail-copy">
                We rebuild your resume in a strict single-column layout with selectable PDF text
                and zero graphic traps — then sharpen every bullet around action and measurable
                impact. Clean enough for screening software, persuasive enough for the person behind it.
              </p>
              <p className="detail-copy">
                Scope adapts to where you are: a focused cleanup for students and freshers, a full
                targeted rewrite for professionals and career switchers, or a senior-level CV that
                can handle confidential, NDA-covered work with care.
              </p>

              <ul className="detail-list" data-stagger>
                <li className="reveal">Single-column, ATS-friendly formatting</li>
                <li className="reveal">Selectable text — no images or broken tables</li>
                <li className="reveal">Bullet rewrites built on action &amp; impact</li>
                <li className="reveal">Keyword alignment to one target job description</li>
                <li className="reveal">PDF plus editable Word (.docx) file</li>
                <li className="reveal">NDA-aware redaction &amp; generalisation on request</li>
              </ul>

              <div className="detail-tags reveal">
                <span className="detail-tag">Students &amp; freshers</span>
                <span className="detail-tag">Career switchers</span>
                <span className="detail-tag">Mid-level professionals</span>
                <span className="detail-tag">Senior &amp; specialist roles</span>
                <span className="detail-tag">Technical / R&amp;D</span>
              </div>

              <div className="detail-note reveal">
                <p><strong>What we promise:</strong> clean, recruiter-readable documents and careful handling of sensitive details. We don't promise interview calls, ATS scores, or algorithm outcomes — no one honestly can.</p>
              </div>
            </div>

            <div className="detail-visual reveal-scale">
              <div className="paper-resume" aria-hidden="true">
                <div className="paper-top"><span>ROOT ZERO · SAMPLE</span><span>ATS-READY</span></div>
                <div className="paper-name">Aarav Mehta</div>
                <div className="paper-role">Product Analyst · 3 yrs experience</div>
                <div className="paper-line"></div>
                <div className="paper-label">EXPERIENCE</div>
                <div className="paper-bar w90"></div>
                <div className="paper-bar w78"></div>
                <div className="paper-bar w64"></div>
                <div className="paper-label">SKILLS</div>
                <div className="paper-bar w90"></div>
                <div className="paper-bar w78"></div>
                <span className="paper-stamp">HUMAN<br />MADE</span>
              </div>
              <span className="float-tag float-tag--a">Single column</span>
              <span className="float-tag float-tag--c">PDF + DOCX</span>
              <span className="float-tag float-tag--b float-tag--clay">NDA-aware on request</span>
            </div>
          </div>
        </section>

        
        <section className="service-detail service-detail--flip" id="websites">
          <div className="service-detail-grid">
            <div className="service-detail-copy reveal">
              <div className="detail-label"><span>02</span> Websites &amp; portfolios</div>
              <h2 className="detail-title">A site that loads fast, looks sharp, and <em>stays free to host</em>.</h2>
              <p className="detail-copy">
                We design and build responsive portfolios, landing pages, and business sites, then
                deploy them on static hosting like Cloudflare Pages or Vercel. That means quick load
                times, a strong security posture, and no monthly hosting fee on standard static builds.
              </p>
              <p className="detail-copy">
                From a single-page student portfolio to a multi-page studio site with a working
                contact form and custom domain, you get clean code and a proper handover when it's done.
              </p>

              <ul className="detail-list" data-stagger>
                <li className="reveal">Responsive, mobile-first layout</li>
                <li className="reveal">Static deployment on Cloudflare Pages or Vercel</li>
                <li className="reveal">Zero monthly hosting fees on static builds</li>
                <li className="reveal">Contact forms with spam protection</li>
                <li className="reveal">Basic SEO tags &amp; social share previews</li>
                <li className="reveal">Custom domain, DNS &amp; SSL setup</li>
                <li className="reveal">Full code and repository handover</li>
                <li className="reveal">Performance and accessibility pass before launch</li>
              </ul>

              <div className="detail-tags reveal">
                <span className="detail-tag">Student portfolios</span>
                <span className="detail-tag">Creator sites</span>
                <span className="detail-tag">Freelancer pages</span>
                <span className="detail-tag">Small business sites</span>
                <span className="detail-tag">Landing pages</span>
              </div>

              <div className="detail-note reveal">
                <p><strong>What we promise:</strong> a fast, modern site that you own outright. Third-party costs — like a custom domain — stay in your name and are never marked up by us.</p>
              </div>
            </div>

            <div className="detail-visual reveal-scale">
              <div className="mock-browser" aria-hidden="true">
                <div className="mock-browser-bar"><i></i><i></i><i></i><span>yourname.studio</span></div>
                <div className="mock-browser-page">
                  <small>PORTFOLIO · BUILT BY ROOT ZERO</small>
                  <b>Work that<br /><em>speaks</em> first.</b>
                  <span className="mock-browser-orb"></span>
                  <div className="mock-browser-pills"><i></i><i></i><i></i></div>
                </div>
              </div>
              <span className="float-tag float-tag--a">Zero hosting fees</span>
              <span className="float-tag float-tag--b">Static &amp; fast</span>
              <span className="float-tag float-tag--c float-tag--clay">Full code handover</span>
            </div>
          </div>
        </section>

        
        <section className="service-detail" id="social">
          <div className="service-detail-grid">
            <div className="service-detail-copy reveal">
              <div className="detail-label"><span>03</span> Social media management</div>
              <h2 className="detail-title">A social presence that stays <em>alive</em> — without you babysitting it.</h2>
              <p className="detail-copy">
                We set up, clean up, and run Instagram, LinkedIn, or YouTube Shorts with a steady
                cadence: a content calendar, captions, designed posts and carousels, and basic Reel
                edits from footage you send. Everything is reviewed in batches before it goes live.
              </p>
              <p className="detail-copy">
                Start with a one-time profile setup, or keep us on for monthly management with a
                simple performance summary that tells you what actually happened.
              </p>

              <ul className="detail-list" data-stagger>
                <li className="reveal">Profile audit, bio rewrite &amp; highlight polish</li>
                <li className="reveal">Account security check (2FA, access hygiene)</li>
                <li className="reveal">Content calendar &amp; consistent scheduling</li>
                <li className="reveal">Designed posts, carousels &amp; basic Reel edits</li>
                <li className="reveal">Captions and hashtag formatting</li>
                <li className="reveal">Monthly performance summary</li>
                <li className="reveal">Comment &amp; DM triage — serious leads flagged to you</li>
                <li className="reveal">Batch reviews before anything is published</li>
              </ul>

              <div className="detail-tags reveal">
                <span className="detail-tag">Instagram</span>
                <span className="detail-tag">LinkedIn</span>
                <span className="detail-tag">YouTube Shorts</span>
                <span className="detail-tag">Small businesses</span>
                <span className="detail-tag">Creators &amp; coaches</span>
              </div>

              <div className="detail-note reveal">
                <p><strong>What we promise:</strong> consistent, on-brand publishing and clear reporting. We don't buy followers, use bot engagement, or guarantee growth numbers — real audiences take time.</p>
              </div>
            </div>

            <div className="detail-visual reveal-scale">
              <div className="mock-social" aria-hidden="true">
                <div className="mock-social-head"><span>@yourbrand</span><span>↗</span></div>
                <div className="mock-social-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>
                <div className="mock-social-foot">CONTENT THAT STAYS CONSISTENT</div>
              </div>
              <span className="float-tag float-tag--a">Content calendar</span>
              <span className="float-tag float-tag--c float-tag--clay">Batch reviews</span>
              <span className="float-tag float-tag--b">Monthly summary</span>
            </div>
          </div>
        </section>
      </div>
    </div>

    
    <section className="extras" id="extras">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">04 — Add-ons &amp; what's next</span>
            <h2 className="section-title reveal" data-split>Extra hands, when you <em>need them</em>.</h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Small, scoped pieces of work that plug into any track — or stand on their own.
          </p>
        </div>

        <div className="extras-grid" data-stagger>
          <article className="extra-card reveal">
            <span className="extra-tag">Add-on</span>
            <span className="extra-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
              </svg>
            </span>
            <h3>Site care &amp; maintenance</h3>
            <p>Content updates, bug fixes, uptime and DNS checks, and minor security reviews for sites we've built. Taken on as a light retainer or a one-off.</p>
          </article>

          <article className="extra-card reveal">
            <span className="extra-tag">Add-on</span>
            <span className="extra-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4" />
                <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" />
              </svg>
            </span>
            <h3>Resume refresh &amp; retargeting</h3>
            <p>Already have a Root Zero resume? We update it for a new role, a promotion, or a fresh job description so it stays sharp and relevant.</p>
          </article>

          <article className="extra-card reveal">
            <span className="extra-tag">Add-on</span>
            <span className="extra-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3 5 6v5c0 4.4 2.9 8.1 7 9 4.1-.9 7-4.6 7-9V6z" /><path d="m9.2 12 2 2 3.6-3.8" />
              </svg>
            </span>
            <h3>Security &amp; handover check</h3>
            <p>DNS/SSL hygiene, form-spam protection, 2FA, and account-access review — a tidy, secure handover for any web or social project.</p>
          </article>

          <article className="extra-card extra-card--soon reveal">
            <span className="extra-tag extra-tag--soon">Coming soon</span>
            <span className="extra-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 8h14l-1 12H6z" /><path d="M9 8a3 3 0 0 1 6 0" />
              </svg>
            </span>
            <h3>E-commerce storefronts</h3>
            <p>Full online shops with product catalogues, cart and checkout flows, and payment gateway integrations. In the works — ask us where it stands.</p>
          </article>
        </div>
      </div>
    </section>

    
    <section className="cta-section">
      <div className="container">
        <div className="cta-panel reveal-scale">
          <WebGLBackground variant="cta" />
          <div className="cta-orbit" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <span className="eyebrow eyebrow--bare">Not sure which track fits?</span>
          <h2 className="cta-title">Tell us the outcome. We'll suggest the <em>route</em>.</h2>
          <p className="cta-copy">
            A resume, a website, or a social presence — or all three working together.
            Describe the goal and we'll come back with a clear scope and fee.
          </p>
          <div className="cta-actions">
            <a className="btn btn--solid magnetic" href="/contact">Start a brief <span className="arrow">↗</span></a>
            <a className="btn btn--ghost magnetic" href="/why-us">Why Root Zero?</a>
          </div>
        </div>
      </div>
    </section>
  
    </>
  );
}
