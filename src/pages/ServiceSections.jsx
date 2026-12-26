import Arrow from "../components/Arrow";
import WebGLBackground from "../components/WebGLBackground";
import { SERVICE_TRACKS } from "../data/services";

const RAIL = [
  {
    id: "resumes",
    label: "Resumes",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v4h4" />
        <path d="M10 12h5M10 16h5" />
      </svg>
    ),
  },
  {
    id: "websites",
    label: "Websites",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
      </svg>
    ),
  },
  {
    id: "social",
    label: "Social",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.6L4 19l1-4.3A7.5 7.5 0 1 1 20 11.5Z" />
        <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
      </svg>
    ),
  },
];

const WHY = {
  resumes: {
    eyebrow: "Why write it with us",
    title: (
      <>
        Four honest reasons to let us <em>redo your resume.</em>
      </>
    ),
    points: [
      [
        "A person writes every line.",
        "No template farms, no one-click generators. Someone reads your draft, asks what you actually did, and writes it properly.",
      ],
      [
        "It gets read by the software first.",
        "Single column, real selectable text, standard section headings. Nothing that makes an ATS parser choke on it.",
      ],
      [
        "We push for specifics.",
        "Duties are easy to list. We dig for numbers, outcomes and the parts of your work that make a hiring manager pause.",
      ],
      [
        "It starts at a student price.",
        "Fresher resumes start from ₹299 because a first job should not require spending money you do not have.",
      ],
    ],
  },
  websites: {
    eyebrow: "Why build it with us",
    title: (
      <>
        A site you own, built by people who <em>answer their email.</em>
      </>
    ),
    points: [
      [
        "One standard, start to finish.",
        "The scope we agree is the scope we deliver, with clear updates and no surprises along the way.",
      ],
      [
        "Your name on everything.",
        "Domain, code and repository stay in your name. No lock-in, no platform fee, no hostage situation.",
      ],
      [
        "Free hosting is the default.",
        "Static builds go on Cloudflare Pages or Vercel. That means no monthly bill just to keep your site online.",
      ],
      [
        "Built for a phone first.",
        "Most people will meet your site on a phone. We design and test it there before anywhere else.",
      ],
    ],
  },
  social: {
    eyebrow: "Why hand us the calendar",
    title: (
      <>
        A social page that shows up, without <em>babysitting it.</em>
      </>
    ),
    points: [
      [
        "Posts are planned ahead.",
        "Content is mapped on a calendar and batched, so there is never a mad scramble the night before.",
      ],
      [
        "You approve in batches.",
        "Nothing gets published behind your back. You see a set, say yes or ask for changes, then it goes out.",
      ],
      [
        "The boring replies are ours.",
        "Comments and DMs get sorted. Real leads and serious questions are flagged straight to you.",
      ],
      [
        "We do not buy followers.",
        "No bots, no engagement pods, no fake numbers. Slow, honest growth is the only kind we report.",
      ],
    ],
  },
};

export function ServiceRail() {
  return (
    <aside className="service-rail" aria-label="Jump to a service">
      <span className="service-rail__label" aria-hidden="true">
        Jump to
      </span>
      {RAIL.map((item) => (
        <a
          key={item.id}
          className="service-rail__link"
          href={`#${item.id}`}
          aria-label={`Jump to ${item.label}`}
          title={item.label}
        >
          {item.icon}
          <span className="service-rail__tip" aria-hidden="true">
            {item.label}
          </span>
        </a>
      ))}
    </aside>
  );
}

function WhyBlock({ serviceId }) {
  const why = WHY[serviceId];
  return (
    <div className="why-block">
      <div className="why-block__head reveal">
        <span className="eyebrow eyebrow--bare">{why.eyebrow}</span>
        <h3 className="why-block__title">{why.title}</h3>
      </div>
      <ol className="why-block__list" data-stagger>
        {why.points.map(([title, copy], i) => (
          <li className="why-point reveal" key={title}>
            <span className="why-point__num">0{i + 1}</span>
            <h4>{title}</h4>
            <p>{copy}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function TierCards({ service }) {
  return (
    <div className="tiers">
      <div className="tiers-head reveal">
        <span className="eyebrow eyebrow--bare">Tiers &amp; prices</span>
        <h3 className="tiers-title">
          Pick the level that fits <em>where you are.</em>
        </h3>
        <p className="tiers-lede">
          Start from the listed price. Your final quote depends on scope and
          budget. The quote you get is the amount you pay.{" "}
          <a
            style={{ color: "var(--lime)" }}
            href={`/pricing?service=${service.id === "websites" ? "students" : service.id}`}
          >
            Compare all plans <Arrow />
          </a>
        </p>
      </div>

      <div className="tier-grid" data-stagger>
        {service.tiers.map((tier, i) => (
          <article
            className={`tier-card reveal${tier.featured ? " tier-card--featured" : ""}`}
            key={tier.name}
          >
            <div className="tier-card__top">
              <span className="tier-card__num">0{i + 1}</span>
              <span className="tier-card__badge">{tier.badge}</span>
            </div>

            <h4 className="tier-card__name">{tier.name}</h4>
            <p className="tier-card__audience">{tier.audience}</p>

            <div className="tier-card__price">
              <strong>{tier.price}</strong>
              <span>{tier.priceNote}</span>
            </div>

            <dl className="tier-card__specs">
              <div>
                <dt>{service.specLabel}</dt>
                <dd>{tier.delivery}</dd>
              </div>
              <div>
                <dt>Revisions</dt>
                <dd>{tier.revisions}</dd>
              </div>
            </dl>

            <ul className="tier-card__perks">
              {tier.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>

            <div className="tier-card__foot">
              <small>{tier.footLabel}</small>
              <span>{tier.foot}</span>
            </div>

            <a className="tier-card__cta" href="/contact">
              {tier.cta}
            </a>
          </article>
        ))}
      </div>

      <p className="tiers-note reveal">
        Prices depend on scope. Turnaround starts after payment and a complete
        intake. Revisions are capped by tier. Custom domains and paid
        third-party tools, if needed, are billed separately and stay in your
        name.
      </p>
    </div>
  );
}

export function ServiceIntro({ services }) {
  return (
    <>
      <section className="page-hero services-hero">
        <WebGLBackground variant="page" />
        <span className="page-decor page-decor--ring" aria-hidden="true"></span>
        <span className="page-decor page-decor--orb" aria-hidden="true"></span>
        <span className="page-decor page-decor--dot" aria-hidden="true"></span>

        <div className="container">
          <div className="page-hero-grid">
            <div>
              <span className="eyebrow">Services</span>
              <h1 className="page-title" data-split="true">
                Our <em>services.</em>
              </h1>
              <div className="page-hero-tags">
                <a className="pill-tag" href="/demos">
                  Explore demos <Arrow />
                </a>
                <a className="pill-tag" href="/pricing">
                  Compare plans <Arrow />
                </a>
              </div>
            </div>
            <p className="page-hero-copy">
              <strong>What do you need help with?</strong> Choose a service to
              see what to send us, what we’ll make and how to review a sample
              before you decide.
            </p>
          </div>

          <nav
            className="services-routes"
            aria-label="Choose a service track"
            data-stagger
          >
            {services.map((service, i) => (
              <a
                className={`services-route reveal services-route--${service.id}`}
                href={`#${service.id}`}
                key={service.id}
              >
                <div className="services-route__top">
                  <span className="services-route__index">0{i + 1}</span>
                  <span className="services-route__arrow" aria-hidden="true">
                    <Arrow down />
                  </span>
                </div>
                <h2>{service.title}</h2>
                <p>{service.preview}</p>
                <span className="services-route__more">
                  See what’s included
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}

// Keep earlier copy and tier layouts available without mounting them.
function ArchivedDetails() {
  return (
    <div className="service-details">
      <div className="container">
        <section className="service-detail" id="resumes">
          <div className="service-detail-grid">
            <div className="service-detail-copy reveal">
              <div className="detail-label">
                <span>01</span> ATS-friendly resumes
              </div>
              <h2 className="detail-title">
                A resume that clears the filter and <em>earns the read</em>.
              </h2>
              <p className="detail-copy">
                We rebuild your resume in a strict single-column layout with
                selectable PDF text and no graphic traps, then sharpen every
                bullet around action and measurable impact. Clean enough for
                screening software, persuasive enough for the person behind it.
              </p>
              <p className="detail-copy">
                Scope adapts to where you are: a focused cleanup for students
                and freshers, a full targeted rewrite for professionals and
                career switchers, or a senior-level CV that handles
                confidential, NDA-covered work with care.
              </p>

              <ul className="detail-list" data-stagger>
                <li className="reveal">
                  Single-column, ATS-friendly formatting
                </li>
                <li className="reveal">
                  Selectable text with no images or broken tables
                </li>
                <li className="reveal">
                  Bullet rewrites built on action &amp; impact
                </li>
                <li className="reveal">
                  Keyword alignment to one target job description
                </li>
                <li className="reveal">PDF plus editable Word (.docx) file</li>
                <li className="reveal">
                  NDA-aware redaction &amp; generalisation on request
                </li>
              </ul>

              <div className="detail-tags reveal">
                <span className="detail-tag">Students &amp; freshers</span>
                <span className="detail-tag">Career switchers</span>
                <span className="detail-tag">Mid-level professionals</span>
                <span className="detail-tag">
                  Senior &amp; specialist roles
                </span>
                <span className="detail-tag">Technical / R&amp;D</span>
              </div>

              <div className="detail-note reveal">
                <p>
                  <strong>What we promise:</strong> clean, recruiter-readable
                  documents and careful handling of sensitive details. We don't
                  promise interview calls, ATS scores, or algorithm outcomes. No
                  one honestly can.
                </p>
              </div>
            </div>

            <ResumeVisual />
          </div>

          <WhyBlock serviceId="resumes" />
          <TierCards service={SERVICE_TRACKS[0]} />
        </section>
        <ArchivedWebsites />
        <ArchivedSocial />
      </div>
    </div>
  );
}

export function ResumeVisual() {
  return (
    <div className="detail-visual reveal-scale">
      <div className="paper-resume" aria-hidden="true">
        <div className="paper-top">
          <span>ROOT ZERO · SAMPLE</span>
          <span>RESUME</span>
        </div>
        <div className="paper-name">Ananya Sharma</div>
        <div className="paper-role">Product Analyst · 3 yrs experience</div>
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
      <span className="float-tag float-tag--a">Single column</span>
      <span className="float-tag float-tag--c">PDF + DOCX</span>
      <span className="float-tag float-tag--b float-tag--clay">
        Private details removed
      </span>
    </div>
  );
}
function ArchivedWebsites() {
  return (
    <section className="service-detail service-detail--flip" id="websites">
      <div className="service-detail-grid">
        <div className="service-detail-copy reveal">
          <div className="detail-label">
            <span>02</span> Websites &amp; portfolios
          </div>
          <h2 className="detail-title">
            A site that loads fast, looks sharp, and <em>stays free to host</em>
            .
          </h2>
          <p className="detail-copy">
            We design and build responsive portfolios, landing pages and
            business sites, then deploy them on static hosting like Cloudflare
            Pages or Vercel. That means quick load times, a strong security
            posture, and no monthly hosting fee on standard static builds.
          </p>
          <p className="detail-copy">
            From a single-page student portfolio to a multi-page studio site
            with a working contact form and custom domain, you get clean code
            and everything in your name when it's done.
          </p>

          <ul className="detail-list" data-stagger>
            <li className="reveal">Responsive, mobile-first layout</li>
            <li className="reveal">
              Static deployment on Cloudflare Pages or Vercel
            </li>
            <li className="reveal">
              Zero monthly hosting fees on static builds
            </li>
            <li className="reveal">Contact forms with spam protection</li>
            <li className="reveal">
              Basic SEO tags &amp; social share previews
            </li>
            <li className="reveal">Custom domain, DNS &amp; SSL setup</li>
            <li className="reveal">Full code and repository ownership</li>
            <li className="reveal">
              Performance and accessibility pass before launch
            </li>
          </ul>

          <div className="detail-tags reveal">
            <span className="detail-tag">Student portfolios</span>
            <span className="detail-tag">Creator sites</span>
            <span className="detail-tag">Freelancer pages</span>
            <span className="detail-tag">Small business sites</span>
            <span className="detail-tag">Landing pages</span>
          </div>

          <div className="detail-note reveal">
            <p>
              <strong>What we promise:</strong> a fast, modern site that you own
              outright. Third-party costs, like a custom domain, stay in your
              name and are never marked up by us.
            </p>
          </div>
          <a className="btn btn--solid" href="#website-demos">
            See website demos
          </a>
        </div>

        <WebVisual />
      </div>
      <ArchivedGallery />
    </section>
  );
}
export function WebVisual() {
  return (
    <div className="detail-visual reveal-scale">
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
            Selected
            <br />
            <em>projects.</em>
          </b>
          <span className="mock-browser-orb"></span>
          <div className="mock-browser-pills">
            <i></i>
            <i></i>
            <i></i>
          </div>
        </div>
      </div>
      <span className="float-tag float-tag--a">Mobile preview</span>
      <span className="float-tag float-tag--b">Custom domain</span>
      <span className="float-tag float-tag--c float-tag--clay">
        Full code ownership
      </span>
    </div>
  );
}
function ArchivedGallery() {
  return (
    <>
      <WhyBlock serviceId="websites" />
      <TierCards service={SERVICE_TRACKS[1]} />

      <div className="website-demos" id="website-demos">
        <div className="website-demos__head">
          <div>
            <span className="eyebrow">Website examples / 01 to 03</span>
            <h3 className="section-title">
              See what a site <em>could be.</em>
            </h3>
          </div>
          <p>
            Explore Nandini’s live portfolio, try Ananya’s interactive design
            portfolio or browse Northline’s studio site. Ananya and Northline
            are fictional demo projects.
          </p>
        </div>
        <div className="website-demos__grid">
          <a
            className="website-demo-card website-demo-card--portfolio"
            href="https://nandini-portfolio-bay.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Nandini's portfolio website (Starter / Student example)"
          >
            <div className="website-demo-card__preview website-demo-card__preview--shot">
              <img
                src="/demos/nandini-portfolio.jpg"
                alt="Nandini portfolio homepage: Crafting Digital Experiences That Matter"
                width="1123"
                height="933"
                loading="lazy"
              />
            </div>
            <span className="website-demo-card__meta">
              01 / Starter · Student <b>Visit site</b>
            </span>
            <strong className="website-demo-card__price">From ₹999</strong>
            <p>
              A focused one-page portfolio: projects, skills, résumé and
              contact.
            </p>
          </a>
          <a
            className="website-demo-card"
            href="/demos/pro"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Ananya Rao’s Pro / Creator portfolio demo in a new tab"
          >
            <div className="website-demo-card__preview website-demo-card__preview--shot">
              <img
                src="/demos/ananya-portfolio.jpg"
                alt="Ananya’s name formed from cyan particles on a dark background"
                width="860"
                height="680"
                loading="lazy"
              />
            </div>
            <span className="website-demo-card__meta">
              02 / Pro · Creator <b>Open demo</b>
            </span>
            <strong className="website-demo-card__price">From ₹3,999</strong>
            <p>
              Scroll through Ananya’s projects with animated particles, optional
              sound and five color themes.
            </p>
          </a>
          <a
            className="website-demo-card"
            href="/demos/aster-house"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Enter Aster House, Northline’s Custom / Brand website demo, in a new tab"
          >
            <div className="website-demo-card__preview website-demo-card__preview--shot">
              <img
                src="/demos/northline/house/preview.webp"
                width="960"
                height="600"
                loading="lazy"
                alt="Aster House in 3D, viewed from above its entry garden"
              />
            </div>
            <span className="website-demo-card__meta">
              03 / Custom · Brand <b>Open demo</b>
            </span>
            <strong className="website-demo-card__price">From ₹5,999</strong>
            <p>
              Walk through Aster House in 3D, then visit Northline’s studio to
              save rooms and build a project brief.
            </p>
          </a>
        </div>
      </div>
    </>
  );
}
function ArchivedSocial() {
  return (
    <section className="service-detail" id="social">
      <div className="service-detail-grid">
        <div className="service-detail-copy reveal">
          <div className="detail-label">
            <span>03</span> Social media management
          </div>
          <h2 className="detail-title">
            A social presence that stays <em>alive</em>, without you babysitting
            it.
          </h2>
          <p className="detail-copy">
            For all kinds of businesses. We set up, clean up and run Instagram,
            LinkedIn or YouTube Shorts with a steady cadence: a content
            calendar, captions, designed posts and carousels, and basic Reel
            edits from footage you send. Everything is reviewed in batches
            before it goes live.
          </p>
          <p className="detail-copy">
            Start with a one-time profile setup, or keep us on for monthly
            management with a simple performance summary that tells you what
            actually happened.
          </p>

          <ul className="detail-list" data-stagger>
            <li className="reveal">
              Profile audit, bio rewrite &amp; highlight polish
            </li>
            <li className="reveal">
              Account security check (2FA, access hygiene)
            </li>
            <li className="reveal">
              Content calendar &amp; consistent scheduling
            </li>
            <li className="reveal">
              Designed posts, carousels &amp; basic Reel edits
            </li>
            <li className="reveal">Captions and hashtag formatting</li>
            <li className="reveal">Monthly performance summary</li>
            <li className="reveal">
              Comment &amp; DM triage: serious leads flagged to you
            </li>
            <li className="reveal">
              Batch reviews before anything is published
            </li>
          </ul>

          <div className="detail-tags reveal">
            <span className="detail-tag">All kinds of businesses</span>
            <span className="detail-tag">Instagram</span>
            <span className="detail-tag">LinkedIn</span>
            <span className="detail-tag">YouTube Shorts</span>
            <span className="detail-tag">Creators &amp; coaches</span>
          </div>

          <div className="detail-note reveal">
            <p>
              <strong>What we promise:</strong> consistent, on-brand publishing
              and clear reporting. We don't buy followers, use bot engagement,
              or guarantee growth numbers. Real audiences take time.
            </p>
          </div>
        </div>

        <SocialVisual />
      </div>
      <WhyBlock serviceId="social" />
      <TierCards service={SERVICE_TRACKS[2]} />
    </section>
  );
}
export function SocialVisual() {
  return (
    <div className="detail-visual reveal-scale">
      <div className="mock-social" aria-hidden="true">
        <div className="mock-social-head">
          <span>@yourbrand</span>
          <span></span>
        </div>
        <div className="mock-social-grid">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
        <div className="mock-social-foot">THIS WEEK’S POSTS</div>
      </div>
      <span className="float-tag float-tag--a">Content calendar</span>
      <span className="float-tag float-tag--c float-tag--clay">
        Batch reviews
      </span>
      <span className="float-tag float-tag--b">Monthly summary</span>
    </div>
  );
}

export function ServiceExtras() {
  return (
    <>
      {/* ===================== ADD-ONS ===================== */}
      <section className="extras" id="extras">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">04 / Other services</span>
              <h2 className="section-title reveal" data-split>
                Already have something <em>in place?</em>
              </h2>
            </div>
            <p className="section-side reveal" style={{ "--d": ".15s" }}>
              You can ask for a single update, a review before launch or ongoing
              help after we hand over your site.
            </p>
          </div>

          <div className="extras-grid" data-stagger>
            <article className="extra-card reveal">
              <span className="extra-tag">Websites</span>
              <span className="extra-icon" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
                </svg>
              </span>
              <h3>Site care &amp; maintenance</h3>
              <p>
                We update pages, fix bugs and check the domain settings on sites
                we’ve built. Book a single fix or arrange monthly care.
              </p>
            </article>

            <article className="extra-card reveal">
              <span className="extra-tag">Resumes</span>
              <span className="extra-icon" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
                  <path d="M4 4v4h4" />
                  <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
                  <path d="M20 20v-4h-4" />
                </svg>
              </span>
              <h3>Resume refresh &amp; retargeting</h3>
              <p>
                Already have a Root Zero resume? We update it for a new role, a
                promotion, or a fresh job description so it stays sharp and
                relevant.
              </p>
            </article>

            <article className="extra-card reveal">
              <span className="extra-tag">Accounts</span>
              <span className="extra-icon" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3 5 6v5c0 4.4 2.9 8.1 7 9 4.1-.9 7-4.6 7-9V6z" />
                  <path d="m9.2 12 2 2 3.6-3.8" />
                </svg>
              </span>
              <h3>Security &amp; launch check</h3>
              <p>
                We test your enquiry form, check the site certificate and review
                who has access to your accounts. We can also help set up two
                factor authentication.
              </p>
            </article>

            <article className="extra-card extra-card--soon reveal">
              <span className="extra-tag extra-tag--soon">Coming soon</span>
              <span className="extra-icon" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 8h14l-1 12H6z" />
                  <path d="M9 8a3 3 0 0 1 6 0" />
                </svg>
              </span>
              <h3>Online shops</h3>
              <p>
                Full online shops with product catalogues, cart and checkout
                flows, and payment gateway integrations. In the works. Ask us
                where it stands.
              </p>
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
            <span className="eyebrow eyebrow--bare">
              Not sure which service fits?
            </span>
            <h2 className="cta-title">
              Tell us what you <em>already have.</em>
            </h2>
            <p className="cta-copy">
              A rough draft, a project report or a link to your page is enough
              to start. We’ll suggest what to keep and what’s worth changing.
            </p>
            <div className="cta-actions">
              <a className="btn btn--solid magnetic" href="/contact">
                Contact Us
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
