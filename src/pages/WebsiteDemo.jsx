import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const ROOT = "/services#website-demos";

function DemoBar({ tier, price }) {
  return <div className="sample-banner"><span>ROOT ZERO DEMO / {tier} · {price} · FICTIONAL SAMPLE</span><Link to={ROOT}>← All website demos</Link></div>;
}

function SampleFooter({ name }) {
  return <footer className="sample-footer"><span>{name} / SAMPLE CONCEPT</span><Link to={ROOT}>Made to show possibilities · Root Zero</Link></footer>;
}

function Starter() {
  return <div className="sample-site sample-site--starter">
    <DemoBar tier="Starter / Student" price="₹999–₹1,999" />
    <header className="student-nav"><a href="#top" className="student-logo">alex<span>.</span></a><nav aria-label="Portfolio navigation"><a href="#projects">Projects</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header>
    <main id="top">
      <section className="student-hero">
        <div className="student-hero__copy"><span className="student-kicker">DESIGN STUDENT / OPEN TO OPPORTUNITIES</span><h1>Hi, I'm Alex.<br />I make things <em>make sense.</em></h1><p>I'm a product design student who loves turning messy problems into simple, human experiences.</p><div className="student-actions"><a href="#projects">View my projects</a><a href="/demos/alex-morgan-resume.html" download="Alex-Morgan-Sample-Resume.html">Download sample résumé</a></div></div>
        <div className="student-illustration" aria-hidden="true"><span>ideas</span><i></i><small>THINK · TEST · MAKE</small></div>
      </section>
      <section className="student-projects" id="projects"><div className="student-section-heading"><span>01 / THE WORK</span><h2>A few things I've made.</h2></div><div className="student-grid">
        <article className="student-project student-project--one"><div className="student-project__art"><span>◎</span><b>CAMPUS<br />CONNECT</b></div><div><span>UX RESEARCH · APP DESIGN</span><h3>Campus Connect</h3><p>Helping students find their people and the places that matter.</p></div></article>
        <article className="student-project student-project--two"><div className="student-project__art"><span>↝</span><b>GREEN<br />ROUTES</b></div><div><span>PRODUCT DESIGN · PROTOTYPE</span><h3>Green Routes</h3><p>A gentler way to plan journeys around the city.</p></div></article>
      </div></section>
      <section className="student-about" id="about"><span>02 / ABOUT & SKILLS</span><h2>Curious by nature.<br /><em>Useful by design.</em></h2><p>I work across research, interface design and prototyping. I'm learning every day and looking for a team where I can keep growing.</p><div><span>Figma</span><span>UX research</span><span>Prototyping</span><span>HTML & CSS</span></div></section>
      <section className="student-contact" id="contact"><span>03 / GET IN TOUCH</span><h2>Let's make<br />something good.</h2><a href="mailto:alex@student.example">alex@student.example</a><p>Sample contact address. For a real project, <Link to="/contact">talk to Root Zero</Link></p></section>
    </main><SampleFooter name="ALEX MORGAN" />
  </div>;
}

const CASES = [
  { name: "Forma", kind: "Identity & digital", year: "2026", tone: "form", challenge: "Make a new creative practice feel established without losing its experimental spirit.", approach: "A flexible typographic system, expressive colors and a modular digital presence.", result: "A distinctive identity that can grow from the first launch to future campaigns." },
  { name: "The Common", kind: "Editorial & web", year: "2025", tone: "common", challenge: "Turn a collection of voices into a coherent and welcoming editorial home.", approach: "Built a reading-first layout with a strong hierarchy and generous breathing room.", result: "A platform where stories feel connected, not crowded." },
  { name: "Soft State", kind: "Art direction", year: "2025", tone: "soft", challenge: "Give a wellness brand a visual world that feels calm but never generic.", approach: "Paired tactile textures, unexpected crops and a warmer visual palette.", result: "A recognizable world across web, print and social touchpoints." },
];

function Creator() {
  const [selected, setSelected] = useState(0);
  const [drafted, setDrafted] = useState(false);
  const project = CASES[selected];
  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    window.location.href = `mailto:hello@mira.example?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(`Name: ${data.get("name")}\nEmail: ${data.get("email")}\nProject: ${data.get("message")}`)}`;
    setDrafted(true);
  };
  return <div className="sample-site sample-site--creator">
    <DemoBar tier="Pro / Creator" price="₹3,999–₹5,999" />
    <header className="creator-nav"><a href="#top">MIRA<span>✳</span>STUDIO</a><nav aria-label="Studio navigation"><a href="#work">Work</a><a href="#process">Process</a><a href="#contact">Let's talk</a></nav></header>
    <main id="top">
      <section className="creator-hero"><div><span>INDEPENDENT DESIGNER / DIGITAL & IDENTITY</span><h1>Ideas made<br /><em>impossible</em><br />to ignore.</h1><p>I create identities and digital experiences for people who see things differently.</p><a href="#work">Explore the work </a></div><aside aria-hidden="true"><div className="creator-orbit"><i>✳</i></div><small>THINKING FORWARD / MAKING WITH FEELING</small></aside></section>
      <section className="creator-work" id="work"><div className="creator-work__heading"><span>01 / SELECTED WORK</span><h2>Stories behind<br /><em>the work.</em></h2><p>Choose a project to see the thinking behind it.</p></div>
        <div className="creator-case-layout"><div className="creator-case-list">{CASES.map((item, index) => <button type="button" key={item.name} className={selected === index ? "is-active" : ""} onClick={() => setSelected(index)} aria-pressed={selected === index}><small>0{index + 1}</small><strong>{item.name}</strong><span>{item.kind} / {item.year}</span></button>)}</div>
          <article className={`creator-case-detail creator-case-detail--${project.tone}`} key={project.name}><div className="creator-case-visual" aria-hidden="true"><span>{project.name}</span><i></i></div><div className="creator-case-content"><span>CASE STUDY / {project.year}</span><h3>{project.name}</h3><dl><div><dt>The challenge</dt><dd>{project.challenge}</dd></div><div><dt>The approach</dt><dd>{project.approach}</dd></div><div><dt>The result</dt><dd>{project.result}</dd></div></dl></div></article>
        </div>
      </section>
      <section className="creator-process" id="process"><span>02 / HOW I WORK</span><h2>Good work begins<br />with <em>good questions.</em></h2><div><article><b>01 / LISTEN</b><p>We get to the heart of the problem, not just the brief.</p></article><article><b>02 / EXPLORE</b><p>Ideas become directions we can test, discuss and refine.</p></article><article><b>03 / MAKE</b><p>Every detail earns its place in a coherent final experience.</p></article></div></section>
      <section className="creator-contact" id="contact"><span>03 / START A CONVERSATION</span><h2>Let's make<br /><em>something matter.</em></h2><form onSubmit={submit}><label>Your name<input name="name" required autoComplete="name" /></label><label>Your email<input type="email" name="email" required autoComplete="email" /></label><label>Tell me about the project<textarea name="message" rows="3" required /></label><button type="submit">Open email draft</button></form><p>This sample form opens an email draft; it does not send or store submissions. {drafted && "Your email app should now open. "}For your own integrated form, <Link to="/contact">contact Root Zero</Link></p></section>
    </main><SampleFooter name="MIRA / STUDIO" />
  </div>;
}

const SPACES = [
  { name: "Aster House", type: "Residential", area: "A light-filled family home", color: "sand" },
  { name: "Field Notes", type: "Commercial", area: "A new kind of workspace", color: "olive" },
  { name: "The Courtyard", type: "Residential", area: "Quiet city living", color: "clay" },
  { name: "Atelier No. 4", type: "Commercial", area: "A studio built for making", color: "stone" },
];

function Brand() {
  const [filter, setFilter] = useState("All");
  const [service, setService] = useState("Residential design");
  const visible = filter === "All" ? SPACES : SPACES.filter((space) => space.type === filter);
  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    window.location.href = `mailto:studio@northline.example?subject=${encodeURIComponent(`Consultation · ${service}`)}&body=${encodeURIComponent(`Name: ${data.get("name")}\nEmail: ${data.get("email")}\nService: ${service}\nProject: ${data.get("message")}`)}`;
  };
  return <div className="sample-site sample-site--brand">
    <DemoBar tier="Custom / Brand" price="₹5,999–₹8,999+" />
    <header className="brand-nav"><a href="#top">NORTHLINE <span>INTERIOR STUDIO</span></a><nav aria-label="Business navigation"><a href="#services">Expertise</a><a href="#projects">Projects</a><a href="#studio">Studio</a><a href="#enquire">Enquire</a></nav></header>
    <main id="top">
      <section className="brand-hero"><div className="brand-hero__scene" aria-hidden="true"><div className="brand-hero__arch"><span></span></div><div className="brand-hero__plinth"></div><div className="brand-hero__orb"></div></div><div className="brand-hero__copy"><span>CONSIDERED INTERIORS / EST. 2018</span><h1>Space to<br /><em>feel at home.</em></h1><p>Thoughtful interiors for the places we live, work and gather. Designed around life, not the other way around.</p><a href="#projects">Explore our projects </a></div><div className="brand-hero__index">01 / SPACES WITH PURPOSE</div></section>
      <section className="brand-intro" id="studio"><span>THE STUDIO / NORTHLINE</span><h2>Beautiful is only<br />the <em>beginning.</em></h2><p>We believe great spaces are felt before they're noticed. Our process brings together function, feeling and the details that make a place unmistakably yours.</p></section>
      <section className="brand-services" id="services"><div className="brand-heading"><span>01 / EXPERTISE</span><h2>How we can help.</h2></div><div className="brand-service-grid"><article><span>01</span><h3>Residential</h3><p>Homes built around the way you actually live, from first plans to finishing touches.</p><a href="#enquire" onClick={() => setService("Residential design")}>Enquire about a home</a></article><article><span>02</span><h3>Commercial</h3><p>Workplaces and hospitality spaces with a clear point of view and room to grow.</p><a href="#enquire" onClick={() => setService("Commercial interiors")}>Discuss a space</a></article><article><span>03</span><h3>Consultation</h3><p>A fresh perspective and practical direction, even if you're not ready for a full redesign.</p><a href="#enquire" onClick={() => setService("Design consultation")}>Book a conversation</a></article></div></section>
      <section className="brand-projects" id="projects"><div className="brand-heading"><span>02 / SELECTED SPACES</span><h2>Made to be lived in.</h2></div><div className="brand-filters" role="group" aria-label="Filter projects">{["All", "Residential", "Commercial"].map((option) => <button type="button" key={option} className={filter === option ? "is-active" : ""} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}</div><div className="brand-project-grid">{visible.map((space) => <article key={space.name} className={`brand-project brand-project--${space.color}`}><div className="brand-project__art" aria-hidden="true"><i></i><b></b></div><div><span>{space.type}</span><h3>{space.name}</h3><p>{space.area}</p></div></article>)}</div></section>
      <section className="brand-process"><span>03 / OUR PROCESS</span><h2>From first thought<br />to final detail.</h2><div><article><b>01 / DISCOVER</b><p>We listen, visit and understand what your space needs to become.</p></article><article><b>02 / DESIGN</b><p>We shape ideas into a practical, personal and considered direction.</p></article><article><b>03 / DELIVER</b><p>We coordinate the details and bring the vision into focus.</p></article></div></section>
      <section className="brand-enquiry" id="enquire"><div><span>04 / START YOUR PROJECT</span><h2>Tell us what<br />you imagine.</h2><p>Share a few details and we'll take the conversation from there.</p></div><form onSubmit={submit}><label>Your name<input name="name" required autoComplete="name" /></label><label>Email address<input name="email" type="email" required autoComplete="email" /></label><label>I'm interested in<select value={service} onChange={(event) => setService(event.target.value)}><option>Residential design</option><option>Commercial interiors</option><option>Design consultation</option></select></label><label>Tell us about the space<textarea name="message" rows="4" required /></label><button type="submit">Open enquiry email</button><p>This sample opens an email draft; it does not send or store submissions. For a custom build with integrations, <Link to="/contact">ask Root Zero</Link></p></form></section>
    </main><SampleFooter name="NORTHLINE" />
  </div>;
}

export default function WebsiteDemo() {
  const { type } = useParams();
  useEffect(() => {
    // Local previews and static hosts without Vercel's /demos/pro rewrite.
    if (type === "pro") {
      window.location.replace("/demos/website%20demos/starter%20or%20student%20tier/index.html" + window.location.hash);
      return;
    }
    const titles = { starter: "Alex Morgan | Starter / Student demo", creator: "Mira Studio | Pro / Creator demo", brand: "Northline | Custom / Brand demo" };
    document.title = titles[type] || "Website demos | Root Zero";
    window.scrollTo(0, 0);
  }, [type]);
  if (type === "pro") return null;
  if (type === "starter") return <Starter />;
  if (type === "creator") return <Creator />;
  if (type === "brand") return <Brand />;
  return <div className="sample-missing"><p>That demo doesn't exist.</p><Link to={ROOT}>Browse website demos</Link></div>;
}
