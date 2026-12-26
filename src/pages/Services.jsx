import Arrow from "../components/Arrow";
import { Navigate, useLocation } from "react-router-dom";
import {
  ServiceIntro,
  ServiceRail,
  ResumeVisual,
  WebVisual,
  SocialVisual,
  ServiceExtras,
} from "./ServiceSections";

const services = [
  {
    id: "resumes",
    title: "Resume writing",
    preview: "For a first internship, a promotion or a change of field.",
    headline: (
      <>
        What did <em>you</em> contribute?
      </>
    ),
    Visual: ResumeVisual,
    example:
      "For a group project, tell us which part was yours. If you tested a filter, we’ll ask what frequencies you tried, which tools you used and what changed at the output.",
    steps: [
      "Send a draft or notes, plus the job description.",
      "Flag any names, figures or client details we should leave out.",
      "Check the dates and technical details in the draft before we prepare the PDF.",
    ],
    pricing: "resumes",
    demo: "resumes",
    intro:
      "Send your draft and a role you’re interested in. We’ll help you explain your projects, skills and experience in a resume a recruiter can scan.",
    detail:
      "We use one column, standard headings and selectable PDF text. Rewrites can include job specific keywords and an editable Word file. We can remove confidential details on request.",
    note: "We can’t guarantee an interview, a job or an ATS score.",
  },
  {
    id: "websites",
    title: "Websites & portfolios",
    preview: "From a student project to a full studio website.",
    headline: (
      <>
        Give visitors something to <em>explore.</em>
      </>
    ),
    Visual: WebVisual,
    example:
      "For an engineering portfolio, we can turn exported simulation data into a graph you can inspect. For a design studio, we can pair each drawing with the finished room and a way to enquire.",
    steps: [
      "Share your project files, approved images and the details you want public.",
      "Review a working preview on your phone or laptop.",
      "We test the links and forms, connect your domain and hand over the code.",
    ],
    pricing: "students",
    demo: "websites",
    intro:
      "Show a recruiter how your project works, or give customers a place to see your services and get in touch.",
    detail:
      "We test on mobile and desktop. Standard static sites can use free hosting. Business sites can include contact forms, search previews, domain setup and SSL.",
    note: "You own the code and accounts. Domain registration and paid services are separate, with no markup from us.",
  },
  {
    id: "social",
    title: "Social media",
    preview: "A new profile, a batch of posts or regular publishing.",
    headline: (
      <>
        Plan a week of posts <em>together.</em>
      </>
    ),
    Visual: SocialVisual,
    example:
      "One finished room can give a studio three posts. On Monday we show the layout, on Wednesday we ask followers to choose a finish and on Friday we share the walkthrough.",
    steps: [
      "Tell us what’s coming up and send your photos or footage.",
      "Review the designs, captions and publishing dates in one batch.",
      "On monthly plans, see which posts earned saves, replies and enquiries.",
    ],
    pricing: "social",
    demo: "social",
    intro:
      "We plan posts, write captions and edit your footage for Instagram, LinkedIn or YouTube Shorts. You approve each batch before it goes live.",
    detail:
      "Choose profile setup or monthly management. Monthly plans include scheduling and a report. We can also manage comments and flag enquiries for you.",
    note: "We don’t buy followers or guarantee growth. You supply the footage. Filming and ad spend are separate.",
  },
];

export function ServiceList({ compact = false }) {
  return (
    <div className="studio-list">
      {services.map((s, i) => (
        <section
          className="studio-row"
          id={compact ? undefined : s.id}
          key={s.id}
        >
          <span className="studio-num">0{i + 1}</span>
          <h3>{s.title}</h3>
          <div>
            <p>{s.intro}</p>
            {!compact && (
              <>
                <p>{s.detail}</p>
                <p className="studio-note">{s.note}</p>
              </>
            )}
          </div>
          <div className="studio-links">
            {compact ? (
              <a href={`/services#${s.id}`}>View service <Arrow /></a>
            ) : (
              <>
                <a href={`/demos?show=${s.demo}`}>View demos <Arrow /></a>
                <a href={`/pricing?service=${s.pricing}`}>
                  {s.id === "websites" ? "Student plans" : "Compare prices"} <Arrow />
                </a>
                {s.id === "websites" && (
                  <a href="/pricing?service=business">Business plans <Arrow /></a>
                )}
              </>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function Services() {
  const { hash } = useLocation();
  if (hash === "#website-demos")
    return <Navigate to="/demos?show=websites" replace />;
  return (
    <>
      <ServiceIntro services={services} />
      <ServiceRail />
      <div className="service-details">
        <div className="container">
          {services.map(({ Visual, ...s }, i) => (
            <section
              key={s.id}
              id={s.id}
              className={`service-detail${i === 1 ? " service-detail--flip" : ""}`}
            >
              <div className="service-detail-grid">
                <div className="service-detail-copy">
                  <div className="detail-label reveal">
                    <span>0{i + 1}</span>
                    {s.title}
                  </div>
                  <h2 className="detail-title" data-split>
                    {s.headline}
                  </h2>
                  <p className="detail-copy reveal">{s.intro}</p>
                  <p className="detail-copy reveal">{s.example}</p>
                  <ul className="detail-list" data-stagger>
                    {s.steps.map((step) => (
                      <li className="reveal" key={step}>
                        {step}
                      </li>
                    ))}
                  </ul>
                  <div className="detail-note reveal">
                    <p>{s.detail}</p>
                    <p>{s.note}</p>
                  </div>
                  <div className="service-actions reveal">
                    <a
                      className="btn btn--solid magnetic"
                      href={`/demos?show=${s.demo}`}
                    >
                      View demos <Arrow />
                    </a>
                    <a
                      className="studio-link"
                      href={`/pricing?service=${s.pricing}`}
                    >
                      {i === 1 ? "Student plans" : "Compare plans"} <Arrow />
                    </a>
                    {i === 1 && (
                      <a
                        className="studio-link"
                        href="/pricing?service=business"
                      >
                        Business plans <Arrow />
                      </a>
                    )}
                  </div>
                </div>
                <Visual />
              </div>
            </section>
          ))}
        </div>
      </div>
      <ServiceExtras />
    </>
  );
}

function CompactServices() {
  return (
    <div className="studio-page">
      <div className="studio-heading">
        <h1>
          Our <em>services.</em>
        </h1>
        <p>
          Choose a service to see examples or compare plans. We’ll confirm the
          fee, timeline and revisions before you commit.
        </p>
      </div>
      <ServiceList />
      <section id="extras" className="studio-extra">
        <h2>
          Other <em>services.</em>
        </h2>
        <p>
          We also update existing resumes, maintain websites and check domain
          settings, forms and account security before launch. Online shops with
          checkout are coming soon.
        </p>
        <a
          className="studio-link"
          href="/contact?plan=extra-Website%20maintenance"
        >
          Ask about site care <Arrow />
        </a>
      </section>
      <a className="btn btn--solid" href="/contact">
        Start a brief <Arrow />
      </a>
    </div>
  );
}
