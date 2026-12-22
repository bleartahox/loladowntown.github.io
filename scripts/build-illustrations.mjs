// Exports the original Lola artwork (src/components/brand/Artwork.tsx and
// Ornaments.tsx) as standalone SVG files in public/illustrations/, for use in
// print, social posts or anywhere outside the site. Runs before dev/build.
// CSS custom properties are resolved to their day-mode fallbacks so each file
// renders on its own.
import { createJiti } from "jiti";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { jsx: { runtime: "automatic" }, alias: { "@": path.join(root, "src") } });
const React = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const A = await jiti.import(path.join(root, "src/components/brand/Artwork.tsx"));
const O = await jiti.import(path.join(root, "src/components/brand/Ornaments.tsx"));

const files = {
  "lola-woman": [A.LolaWoman, "#151513"],
  "lolita-woman": [A.LolitaWoman, "#F5F1E8"],
  "yellow-door": [A.YellowDoor, "#151513"],
  cocktail: [A.CocktailArt, "#151513"],
  espresso: [A.EspressoSun, "#151513"],
  "night-poster": [A.NightPoster, "#F5F1E8"],
  "bar-arch": [A.BarArch, "#151513"],
  "olive-branch": [O.Sprig, "#151513"],
  seashell: [O.Shell, "#151513"],
  lemon: [O.Lemon, "#151513"],
  leaf: [O.Leaf, "#151513"],
  star: [O.Star, "#E9B900"],
  crescent: [O.Crescent, "#151513"],
  martini: [O.Martini, "#151513"],
  "wine-glass": [O.WineGlass, "#151513"],
  sun: [O.Sun, "#151513"],
  "hand-arrow": [O.HandArrow, "#151513"],
};

const out = path.join(root, "public/illustrations");
mkdirSync(out, { recursive: true });
for (const [name, [Comp, ink]] of Object.entries(files)) {
  let svg = renderToStaticMarkup(React.createElement(Comp, {}));
  svg = svg
    .replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" color="${ink}" `)
    .replace(/var\(--[\w-]+,\s*([^)]+)\)/g, "$1")
    .replace(/ class="[^"]*"/g, "");
  writeFileSync(path.join(out, `${name}.svg`), svg);
}
console.log(`illustrations: ${Object.keys(files).length} SVG files → public/illustrations/`);
