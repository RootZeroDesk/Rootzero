import WebGLBackground from "./WebGLBackground";

export default function StudioHero({ label, title, children, links }) {
  return (
    <section className="page-hero studio-hero">
      <WebGLBackground variant="page" />
      {["ring", "orb", "dot"].map((shape) => (
        <span
          key={shape}
          aria-hidden="true"
          className={`page-decor page-decor--${shape}`}
        />
      ))}
      <div className="container page-hero-grid">
        <div>
          <span className="eyebrow">{label}</span>
          <h1 className="page-title" data-split>
            {title}
          </h1>
          <div className="page-hero-tags">
            {links.map(([text, href]) => (
              <a className="pill-tag" key={href} href={href}>
                {text}
              </a>
            ))}
          </div>
        </div>
        <p className="page-hero-copy">{children}</p>
      </div>
    </section>
  );
}
