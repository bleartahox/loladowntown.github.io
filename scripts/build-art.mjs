// Renders the temporary placeholder scenes (src/components/art) to static
// SVG files in public/art/. Runs automatically before `dev` and `build`.
// Serving them as images keeps thousands of SVG nodes out of each page's
// DOM and hydration payload. Delete once real photography is in place.
import { createJiti } from "jiti";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { jsx: { runtime: "automatic" }, alias: { "@": path.join(root, "src") } });
const React = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { Art } = await jiti.import(path.join(root, "src/components/art/Art.tsx"));
const { ART_KEYS } = await jiti.import(path.join(root, "src/types/content.ts"));

const out = path.join(root, "public/art");
mkdirSync(out, { recursive: true });
for (const key of ART_KEYS) {
  const svg = renderToStaticMarkup(React.createElement(Art, { name: key })).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  writeFileSync(path.join(out, `${key}.svg`), svg);
}
console.log(`art: ${ART_KEYS.length} placeholder scenes → public/art/`);
