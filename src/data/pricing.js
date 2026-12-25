import { SERVICE_TRACKS } from "./services.js";

const price = (id, index) =>
  SERVICE_TRACKS.find((track) => track.id === id).tiers[index].price.replace(
    "From ",
    "",
  );
const website = "Portfolio or business website";
const resume = "Resume / CV";
const social = "Social media management";
export const categories = [
  {
    id: "students",
    label: "Student portfolios",
    service: website,
    plans: [
      ["Starter", price("websites", 0)],
      ["Advanced", "₹1,999"],
      ["Premium", "₹2,999"],
    ],
    intro:
      "Every portfolio includes a mobile layout, skills, project cards, a resume download, contact links and free static hosting.",
    rows: [
      ["Projects included", "Up to 3", "Up to 4", "Up to 5"],
      ["Animated circuits and plots", true, true, true],
      ["Interactive results tables", true, true, true],
      ["Case studies and reports", false, true, true],
      ["Interactive block diagrams", false, true, true],
      ["Simulation playback", false, false, true],
      ["Delivery", "2 to 3 days", "4 to 5 days", "5 to 7 days"],
      ["Revision rounds", 1, 2, 3],
    ],
    more: [
      ["Block details and waveforms", false, true, true],
      ["Zoom and pan", false, true, true],
      ["Explore subsystems", false, false, true],
      ["Compare simulation runs", false, false, true],
      ["3D visuals and custom motion", false, false, true],
      ["Custom themes", false, false, true],
    ],
    note: "Advanced and Premium include one detailed project. We use your exported results for playback. Extra projects and live simulations are quoted separately.",
    extras: [
      ["Fresher resume + Starter portfolio", "₹1,199"],
      ["Professional resume + Advanced portfolio", "₹2,399"],
      ["Premium resume + Premium portfolio", "₹3,699"],
    ],
    extraTitle: "Student bundles",
    extraNote:
      "Premium bundles are currently unavailable for Civil Engineering students.",
  },
  {
    id: "resumes",
    label: "Resumes",
    service: resume,
    plans: [
      ["Fresher", price("resumes", 0)],
      ["Professional", price("resumes", 1)],
      ["Premium", price("resumes", 2)],
    ],
    intro:
      "Every resume includes a grammar check, clear formatting for applicant tracking systems and a searchable PDF.",
    rows: [
      ["Length", "1 page", "1 page", "1 or 2 pages"],
      ["Full rewrite and project descriptions", false, true, true],
      ["Job specific keywords", false, true, true],
      ["Editable Word file", false, true, true],
      ["Cover letter", false, false, true],
      ["LinkedIn profile update", false, false, true],
      ["Delivery", "24 hours", "36 hours", "48 hours"],
      ["Revision rounds", 1, 2, 3],
    ],
    note: "Fresher covers edits to your existing draft. Professional targets one job description. Premium can cover multiple roles.",
  },
  {
    id: "business",
    label: "Business websites",
    service: website,
    plans: [
      ["Creator", price("websites", 1)],
      ["Brand", price("websites", 2)],
    ],
    intro:
      "Both plans include mobile design, a contact form, WhatsApp links, basic SEO, SSL and your own source code.",
    rows: [
      ["Best for", "Individuals", "Businesses"],
      ["Pages", "Up to 3", "Up to 5"],
      ["Project showcase", true, true],
      ["Domain connection", true, true],
      ["Service or product catalogue", false, true],
      ["Maps and analytics", false, true],
      ["Launch support", "7 days", "14 days"],
      ["Delivery", "4 to 7 days", "10 to 14 days"],
      ["Revision rounds", 2, 3],
    ],
    note: "Need payments, a content editor or a 3D walkthrough? We’ll quote those separately. Domain registration, paid hosting and subscriptions are extra.",
  },
  {
    id: "social",
    label: "Social media",
    service: social,
    plans: [
      ["Starter", "₹2,499"],
      ["Growth", price("social", 1)],
      ["Brand", price("social", 2)],
    ],
    intro:
      "Monthly plans include a content calendar, captions, hashtag research, scheduled publishing and a monthly report.",
    rows: [
      ["Platforms", 1, 2, 3],
      ["Designed posts", 8, 12, 16],
      ["Stories", 4, 8, 12],
      ["Reel edits", 1, 3, 6],
      ["Carousels and trend research", false, true, true],
      ["Comment management", false, true, true],
      ["DMs and lead tracking", false, false, true],
      ["Revisions per batch", 1, 2, 3],
    ],
    more: [
      ["Competitor research", false, true, true],
      ["Monthly strategy call", false, false, true],
      ["Ad campaign setup", false, false, true],
    ],
    note: "Monthly totals cover all platforms combined. We edit footage you supply. Filming, photography and ad spend cost extra.",
    extraTitle: "One time setup",
    extras: [["Social account setup", price("social", 0)]],
    extraNote:
      "Includes a profile review, bio rewrite, profile picture and highlight covers, security check, three post designs and content suggestions.",
  },
];

export const extras = [
  ["Resume review", "Free", ["resumes", "students"]],
  ["Cover letter", "₹199", ["resumes"]],
  ["LinkedIn profile update", "₹399", ["resumes", "students", "social"]],
  ["Extra resume version", "₹199", ["resumes"]],
  ["Extra portfolio project", "₹299", ["students"]],
  ["Extra interactive project", "From ₹799", ["students"]],
  ["Extra website page", "From ₹499", ["business", "students"]],
  ["Email signature", "₹199", ["business", "resumes"]],
  ["Business card", "₹299", ["business"]],
  ["Social post", "₹199", ["social"]],
  ["Reel editing", "From ₹399", ["social"]],
  ["Basic logo", "From ₹799", ["business", "social"]],
  ["Website maintenance", "From ₹499/month", ["business", "students"]],
];

// Only use known plan names to prefill an enquiry.
export const enquiries = new Map([
  ...categories.flatMap((c) => [
    ...c.plans.map(([name]) => [
      `${c.id}-${name}`,
      { service: c.service, name: `${c.label}: ${name}` },
    ]),
    ...(c.extras || []).map(([name], i) => [
      `${c.id}-${i}`,
      { service: c.service, name },
    ]),
  ]),
  ...extras.map(([name]) => [
    `extra-${name}`,
    { service: "Site care or add-on", name },
  ]),
]);
