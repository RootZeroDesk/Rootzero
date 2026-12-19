import WebGLBackground from "../components/WebGLBackground";

export default function Home() {
  return (
    <>

    
    <section className="hero" aria-label="Introduction">
      <WebGLBackground variant="hero" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow hero-kicker">Root Zero · Remote-first digital studio</span>

          <h1 className="hero-title">
            <span className="line"><span className="line-inner" style={{ "--d": "0s" }}>Built by</span></span>
            <span className="line"><span className="line-inner" style={{ "--d": ".1s" }}><em>people</em>, not</span></span>
            <span className="line"><span className="line-inner" style={{ "--d": ".2s" }}><em>prompts.</em></span></span>
          </h1>

          <p className="hero-sub">
            We're a small, remote-first studio making resumes that read clean, websites that
            load fast and stay free to host, and social pages that don't go quiet after week two.
          </p>

          <div className="hero-actions">
            <a className="btn btn--solid magnetic" href="/services">Explore services <span className="arrow">↗</span></a>
            <a className="btn btn--ghost magnetic" href="/why-us">Why a human studio?</a>
          </div>

          <ul className="hero-meta">
            <li>Resumes · Websites · Social</li>
            <li>Async-first, worldwide</li>
            <li>You keep every file</li>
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
              <div className="fc-bar"><i></i><i></i><i></i><span>yourname.studio</span></div>
              <div className="fc-browser-body">
                <div className="fc-nav"></div>
                <div className="fc-word">Work that<br /><em>speaks</em> first.</div>
                <span className="fc-circle"></span>
                <div className="fc-pills"><span></span><span></span><span></span></div>
              </div>
            </div>

            
            <div className="float-card fc-resume">
              <div className="fc-res-top"><span>ROOT ZERO</span><span className="fc-tag">SAMPLE</span></div>
              <div className="fc-name">Aarav Mehta</div>
              <div className="fc-role">Product Analyst · 3 yrs experience</div>
              <div className="fc-rule"></div>
              <div className="fc-label">EXPERIENCE</div>
              <div className="fc-line"></div>
              <div className="fc-line mid"></div>
              <div className="fc-line short"></div>
              <div className="fc-label">SKILLS</div>
              <div className="fc-line"></div>
              <div className="fc-line mid"></div>
              <span className="fc-stamp">ATS<br />READY</span>
            </div>

            
            <div className="float-card fc-social">
              <div className="fc-social-top"><span>@yourbrand</span><span>↗</span></div>
              <div className="fc-grid"><i></i><i></i><i></i><i></i></div>
              <div className="fc-foot">PLANNED · DESIGNED · POSTED</div>
            </div>

            <span className="float-chip chip--a"><i className="chip-dot"></i>Human-written, start to finish</span>
            <span className="float-chip chip--b"><i className="chip-dot"></i>One team, start to handover</span>
          </div>
        </div>
      </div>

      <span className="scroll-cue" aria-hidden="true">Scroll to explore <i></i></span>
    </section>

    
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        <span className="marquee-item">ATS-friendly resumes <i>✦</i></span>
        <span className="marquee-item">Fast static websites <i>✦</i></span>
        <span className="marquee-item">Social media management <i>✦</i></span>
        <span className="marquee-item">NDA-aware handling <i>✦</i></span>
        <span className="marquee-item">Zero monthly hosting fees <i>✦</i></span>
        <span className="marquee-item">Human-made, always <i>✦</i></span>
        <span className="marquee-item">ATS-friendly resumes <i>✦</i></span>
        <span className="marquee-item">Fast static websites <i>✦</i></span>
        <span className="marquee-item">Social media management <i>✦</i></span>
        <span className="marquee-item">NDA-aware handling <i>✦</i></span>
        <span className="marquee-item">Zero monthly hosting fees <i>✦</i></span>
        <span className="marquee-item">Human-made, always <i>✦</i></span>
      </div>
    </div>

    
    <section className="section section--light gap-redesign" id="gap">
      <div className="container">
        <div className="section-head gap-redesign__head">
          <div>
            <span className="eyebrow">01 — The gap</span>
            <h2 className="section-title reveal" data-split>Good people get <em>overlooked</em> for fixable reasons.</h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Most people don't have a talent problem — they have a presentation problem.
            The good news: presentation is fixable in days, not months.
          </p>
        </div>

        <div className="gap-editorial">
          <div className="gap-editorial__intro reveal">
            <span>THE REAL ISSUE</span>
            <p>Great work shouldn’t get lost in the way it’s presented.</p>
          </div>
          <div className="gap-editorial__list" data-stagger>
            <article className="gap-story reveal">
              <span className="gap-story__number">01 <i></i> RESUMES</span>
              <div className="gap-story__content">
                <h3>Resumes that stall <em>before</em> a human reads them.</h3>
                <p>Cluttered columns, generic bullets, and formatting that trips screening software quietly filter out qualified people. The work was real — the document just didn't show it.</p>
              </div>
              <span className="gap-story__mark" aria-hidden="true">↗</span>
            </article>
            <article className="gap-story reveal">
              <span className="gap-story__number">02 <i></i> WEBSITES</span>
              <div className="gap-story__content">
                <h3>Websites that cost more to <em>keep alive</em> than to build.</h3>
                <p>Heavy page builders and monthly maintenance retainers turn a simple portfolio or starter site into a subscription. It should be an asset, not a bill.</p>
              </div>
              <span className="gap-story__mark" aria-hidden="true">↗</span>
            </article>
            <article className="gap-story reveal">
              <span className="gap-story__number">03 <i></i> SOCIAL</span>
              <div className="gap-story__content">
                <h3>Social pages that go <em>quiet</em> after week two.</h3>
                <p>Inconsistent posting, mismatched visuals, and no plan turn a promising profile into a ghost town — right when a new customer is checking you out.</p>
              </div>
              <span className="gap-story__mark" aria-hidden="true">↗</span>
            </article>
          </div>
        </div>
      </div>
    </section>

    
    <section className="section" id="services">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">02 — What we do</span>
            <h2 className="section-title reveal" data-split>Three tracks. One standard: <em>work we'd sign.</em></h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Pick one track or combine them. Every project starts with a short brief and a
            clear written scope — deliverables, timeline, revision rounds, and fee.
          </p>
        </div>

        <div className="service-grid" data-stagger>
          
          <article className="service-card service-card--resume reveal" data-tilt data-cursor="View">
            <div className="card-top">
              <span className="card-index">01 / Resumes</span>
              <span className="card-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /><path d="M10 12h5M10 16h5" />
                </svg>
              </span>
            </div>
            <h3 className="card-title">Resumes that read <em>clean</em> — to systems and to people.</h3>
            <p className="card-copy">Single-column, recruiter-readable documents rebuilt around your real impact. No keyword stuffing, no formatting tricks that backfire.</p>
            <ul className="card-list">
              <li>Strict single-column, ATS-friendly layout</li>
              <li>Bullet rewrites built on action and impact</li>
              <li>PDF + editable Word file</li>
              <li>NDA-aware redaction on request</li>
            </ul>
            <a className="card-cta" href="/services#resumes">Explore resumes <span aria-hidden="true">↗</span></a>
          </article>

          
          <article className="service-card service-card--web reveal" data-tilt data-cursor="View">
            <div className="card-top">
              <span className="card-index">02 / Websites</span>
              <span className="card-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18" /><path d="M9 13h6M9 16h4" />
                </svg>
              </span>
            </div>
            <h3 className="card-title">Websites that load fast and stay <em>free to host</em>.</h3>
            <p className="card-copy">Portfolios, landing pages, and business sites built for static hosting — quick, secure, and deployed without a monthly hosting bill.</p>
            <ul className="card-list">
              <li>Responsive, mobile-first builds</li>
              <li>Deployed on Cloudflare Pages or Vercel</li>
              <li>Contact forms with spam protection</li>
              <li>Full code &amp; repository handover</li>
            </ul>
            <a className="card-cta" href="/services#websites">Explore websites <span aria-hidden="true">↗</span></a>
          </article>

          
          <article className="service-card service-card--social reveal" data-tilt data-cursor="View">
            <div className="card-top">
              <span className="card-index">03 / Social</span>
              <span className="card-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" />
                  <rect x="4" y="13" width="7" height="7" rx="1.5" /><path d="M16.5 13.5v6M13.5 16.5h6" />
                </svg>
              </span>
            </div>
            <h3 className="card-title">Social pages that stay <em>alive</em>, on brand and on schedule.</h3>
            <p className="card-copy">Profile polish, a content calendar, and designed posts that keep showing up — so your feed looks like one brand, not a scrapbook.</p>
            <ul className="card-list">
              <li>Profile audit, bio &amp; highlight polish</li>
              <li>Content calendar and captions</li>
              <li>Carousels, posts &amp; basic Reel edits</li>
              <li>Monthly performance summary</li>
            </ul>
            <a className="card-cta" href="/services#social">Explore social <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </div>
    </section>

    
    <section className="section section--light" id="work">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">03 — Inside the work</span>
            <h2 className="section-title reveal" data-split>What actually lands in your <em>inbox</em>.</h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Real formats, not mood boards. Every track ends with clean, usable files —
            and you keep all of them.
          </p>
        </div>

        <div className="showcase-grid">
          
          <article className="showcase showcase--resume reveal-scale">
            <div className="showcase-visual">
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
            </div>
            <div className="showcase-info">
              <div>
                <span className="showcase-tag">Resumes · Sample layout</span>
                <h3>One clean page. Nothing for a parser to trip on.</h3>
                <p>Single-column structure, selectable text, and bullets that lead with impact. Sensitive details can be generalised or redacted on request.</p>
              </div>
              <a className="showcase-stretch" href="/services#resumes" aria-label="Explore resume services"></a>
              <a className="showcase-arrow" href="/services#resumes" aria-hidden="true" tabIndex="-1">↗</a>
            </div>
          </article>

          
          <article className="showcase reveal-scale">
            <div className="showcase-visual">
              <div className="mock-browser" aria-hidden="true">
                <div className="mock-browser-bar"><i></i><i></i><i></i><span>yourname.studio</span></div>
                <div className="mock-browser-page">
                  <small>PORTFOLIO · BUILT BY ROOT ZERO</small>
                  <b>Work that<br /><em>speaks</em> first.</b>
                  <span className="mock-browser-orb"></span>
                  <div className="mock-browser-pills"><i></i><i></i><i></i></div>
                </div>
              </div>
            </div>
            <div className="showcase-info">
              <div>
                <span className="showcase-tag">Websites · Sample build</span>
                <h3>Fast to load. Free to keep online.</h3>
                <p>Responsive builds deployed on static hosting like Cloudflare Pages or Vercel — no monthly hosting bill for us to pass on to you.</p>
              </div>
              <a className="showcase-stretch" href="/services#websites" aria-label="Explore website services"></a>
              <a className="showcase-arrow" href="/services#websites" aria-hidden="true" tabIndex="-1">↗</a>
            </div>
          </article>

          
          <article className="showcase reveal-scale">
            <div className="showcase-visual">
              <div className="mock-social" aria-hidden="true">
                <div className="mock-social-head"><span>@yourbrand</span><span>↗</span></div>
                <div className="mock-social-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>
                <div className="mock-social-foot">CONTENT THAT STAYS CONSISTENT</div>
              </div>
            </div>
            <div className="showcase-info">
              <div>
                <span className="showcase-tag">Social · Sample grid</span>
                <h3>A feed that looks like one brand.</h3>
                <p>Profile polish, a content calendar, and designed posts that stay consistent even when you're busy running the business.</p>
              </div>
              <a className="showcase-stretch" href="/services#social" aria-label="Explore social media services"></a>
              <a className="showcase-arrow" href="/services#social" aria-hidden="true" tabIndex="-1">↗</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    
    <section className="section" id="why">
      <div className="container">
        <div className="why-layout">
          <div className="why-sticky reveal">
            <span className="eyebrow">04 — Why humans</span>
            <h2 className="section-title">AI can draft fast. It can't <em>care</em> about your deadline.</h2>
            <p>
              We're not anti-AI — we're anti-slop. Tools help us move quicker. People with
              names, judgment, and accountability decide what actually gets sent.
            </p>
            <a className="link-arrow" href="/why-us">Read our full stance <span aria-hidden="true">↗</span></a>
          </div>

          <div className="why-points" data-stagger>
            <div className="why-point reveal">
              <span className="num">01</span>
              <div>
                <h3>We ask before we assume</h3>
                <p>A resume for a campus placement and one for a senior R&amp;D role are different jobs. We read the brief, the background, and the job description before touching a word.</p>
              </div>
            </div>
            <div className="why-point reveal">
              <span className="num">02</span>
              <div>
                <h3>A named person owns your work</h3>
                <p>No ticket roulette. The person who scoped your project is the one who delivers it — and the one who answers when you have a question.</p>
              </div>
            </div>
            <div className="why-point reveal">
              <span className="num">03</span>
              <div>
                <h3>Judgment where it counts</h3>
                <p>What to cut, what to emphasise, what to keep private. Those calls take taste and context — not just a prompt and a paragraph.</p>
              </div>
            </div>
            <div className="why-point reveal">
              <span className="num">04</span>
              <div>
                <h3>We hand over the keys</h3>
                <p>Files, code, repositories, and accounts are yours once the project settles. No hostage hosting, no lock-in, no mystery logins.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    
    <section className="section" id="process" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">05 — How we work</span>
            <h2 className="section-title reveal" data-split>Simple, async, and <em>accountable</em>.</h2>
          </div>
          <p className="section-side reveal" style={{ "--d": ".15s" }}>
            Remote-first across Discord, WhatsApp, and email — so progress never waits
            for a meeting that could have been a message.
          </p>
        </div>

        <div className="process-grid" data-stagger>
          <article className="process-card reveal">
            <span className="process-step">01</span>
            <h3>Tell us the goal</h3>
            <p>Share the role, the business, or the brand — plus anything that's off limits. A short brief is enough to start.</p>
            <small>Intake</small>
          </article>
          <article className="process-card reveal">
            <span className="process-step">02</span>
            <h3>Get a clear scope</h3>
            <p>We confirm deliverables, timeline, revision rounds, and the fee before any work begins. You'll know exactly what you're getting.</p>
            <small>Fixed quote</small>
          </article>
          <article className="process-card reveal">
            <span className="process-step">03</span>
            <h3>We build, you review</h3>
            <p>Work starts once the brief and advance are in. You review against the agreed scope, with capped rounds so nothing drags.</p>
            <small>Capped revisions</small>
          </article>
          <article className="process-card reveal">
            <span className="process-step">04</span>
            <h3>Handover &amp; ownership</h3>
            <p>Final files, code, and account access are transferred after settlement. Everything we made is yours to keep.</p>
            <small>Yours to keep</small>
          </article>
        </div>
      </div>
    </section>

    
    <section className="cta-section">
      <div className="container">
        <div className="cta-panel reveal-scale">
          <WebGLBackground variant="cta" />
          <div className="cta-orbit" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <span className="eyebrow eyebrow--bare">Ready when you are</span>
          <h2 className="cta-title">Let's make your next move look <em>serious</em>.</h2>
          <p className="cta-copy">
            Tell us what you need — a resume, a website, or a social presence — and we'll reply
            with a clear scope, an honest timeline, and a fee. No pressure, no jargon.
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
