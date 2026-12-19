import { useState } from "react";
import { getTheme, themes, THEME_STORAGE_KEY } from "../lib/themes";

export default function ThemeSwitcher() {
  const [selected, setSelected] = useState(
    () => getTheme(document.documentElement.dataset.theme).id
  );

  function selectTheme(id) {
    document.documentElement.dataset.theme = id;
    setSelected(id);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      // Browsers with restricted storage can still switch themes this visit.
    }
    window.dispatchEvent(new CustomEvent("rootzero:theme", { detail: id }));
  }

  return (
    <div className="theme-switcher" role="group" aria-label="Choose a color theme">
      <span className="theme-switcher__caption">Theme</span>
      {themes.map((theme) => (
        <button
          key={theme.id}
          className={`theme-switcher__option${selected === theme.id ? " is-active" : ""}`}
          type="button"
          aria-label={`${theme.name} theme`}
          aria-pressed={selected === theme.id}
          title={`${theme.name} theme`}
          onClick={() => selectTheme(theme.id)}
          style={{
            "--theme-swatch-dark": theme.colors[1],
            "--theme-swatch-light": theme.colors[2],
          }}
        >
          <span className="theme-switcher__swatch" />
          <span className="theme-switcher__name">{theme.name}</span>
        </button>
      ))}
    </div>
  );
}
