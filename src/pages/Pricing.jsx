import Arrow from "../components/Arrow";
import { useState } from "react";
import StudioHero from "../components/StudioHero";
import { useSearchParams } from "react-router-dom";
import { categories, extras } from "../data/pricing";
import ThemeSwitcher from "../components/ThemeSwitcher";
import "../styles/pricing.css";

function Options({ title, items, prefix, note }) {
  return (
    <details className="rates-options">
      <summary>
        {title}
        <span>
          {items.length === 1 ? items[0][1] : `${items.length} options`}
        </span>
      </summary>
      {note && <p>{note}</p>}
      {items.map(([name, price], i) => (
        <a
          key={name}
          href={`/contact?plan=${prefix}-${prefix === "extra" ? encodeURIComponent(name) : i}`}
        >
          {name}
          <strong>{price} <Arrow /></strong>
        </a>
      ))}
    </details>
  );
}

function Comparison({ category: c }) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? [...c.rows, ...c.more] : c.rows;
  const student = c.id === "students";
  return (
    <section className="rates-sheet" aria-label={c.label}>
      <p className="rates-intro">{c.intro}</p>
      {student && (
        <p className="rates-notice">
          <strong>Civil Engineering:</strong> Premium is currently unavailable.
          Starter and Advanced are available.
        </p>
      )}
      <div className="rates-grid">
        <table aria-label={`${c.label} comparison`}>
          <thead>
            <tr>
              <th scope="col">
                Starting prices
                <small>{c.id === "social" ? "Per month" : "One time"}</small>
              </th>
              {c.plans.map(([name, price]) => (
                <th scope="col" key={name}>
                  {name}
                  <strong>{price}</strong>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.id === "resumes" && (
              <tr>
                <th scope="row">Sample resume</th>
                {c.plans.map(([name]) => (
                  <td key={name}>
                    <a
                      className="studio-link"
                      aria-label={`View ${name} sample`}
                      href={`/demos?show=resumes&sample=${name.toLowerCase()}#gallery`}
                    >
                      View <Arrow />
                    </a>
                  </td>
                ))}
              </tr>
            )}
            {rows.map(([feature, ...cells]) => (
              <tr key={feature}>
                <th scope="row">{feature}</th>
                {cells.map((v, i) => (
                  <td key={i}>
                    {typeof v === "boolean" ? (
                      <span className={v ? "rates-yes" : "rates-no"}>
                        <span aria-hidden="true">{v ? "✓" : "×"}</span>
                        <span className="sr-only">
                          {v ? "Included" : "Not included"}
                        </span>
                      </span>
                    ) : (
                      v
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Get a quote</th>
              {c.plans.map(([name]) => (
                <td key={name}>
                  <a
                    aria-label={`Ask about ${c.label} ${name}`}
                    href={`/contact?plan=${c.id}-${name}`}
                  >
                    Enquire <Arrow />
                  </a>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
        {c.more && (
          <button
            className="rates-expand"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded
              ? "Show fewer features"
              : `Compare ${c.more.length} more features +`}
          </button>
        )}
      </div>
      <p className="rates-note">{c.note}</p>
      {c.extras && (
        <Options
          title={c.extraTitle}
          items={c.extras}
          prefix={c.id}
          note={c.extraNote}
        />
      )}
      <Options
        title="Individual services"
        items={extras.filter(([, , services]) => services.includes(c.id))}
        prefix="extra"
      />
    </section>
  );
}

export default function Pricing() {
  const [params, setParams] = useSearchParams();
  const current =
    categories.find((c) => c.id === params.get("service")) || categories[0];
  return (
    <>
      <StudioHero
        label="Pricing"
        title={
          <>
            Compare <em>plans.</em>
          </>
        }
        links={[
          [<>See prices <Arrow down /></>, "#plans"],
          [<>View demos <Arrow /></>, "/demos"],
        ]}
      >
        Choose a service to compare starting prices, delivery times and
        revisions. We’ll confirm your full price in writing before you pay.
      </StudioHero>
      <div className="rates" id="plans">
        <div className="rates-nav" role="group" aria-label="Choose a service">
          {categories.map((c) => (
            <button
              key={c.id}
              aria-pressed={current.id === c.id}
              onClick={() => setParams({ service: c.id }, { replace: true })}
            >
              {c.label}
            </button>
          ))}
        </div>
        <Comparison key={current.id} category={current} />
        <ThemeSwitcher />
      </div>
    </>
  );
}
