export const themes = [
  {
    id: "forest",
    name: "Forest",
    colors: ["#06120e", "#0f372b", "#ccf56d", "#ff744d"],
  },
  {
    id: "ocean",
    name: "Ocean",
    colors: ["#061721", "#13516b", "#92e3f7", "#ffae83"],
  },
  {
    id: "dusk",
    name: "Dusk",
    colors: ["#1a1221", "#56344f", "#f0c9e9", "#ffa76b"],
  },
  {
    id: "violet",
    name: "Violet",
    colors: ["#120d25", "#3b2b77", "#b69bff", "#ff9bc9"],
  },
];

export const THEME_STORAGE_KEY = "root-zero-theme";

export function getTheme(id) {
  return themes.find((theme) => theme.id === id) || themes[0];
}
