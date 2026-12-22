import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3000";
const b = await chromium.launch(); const p = await b.newPage();
p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && console.log(m.type(), m.text().split("\n").filter(l=>/^[+-]/.test(l.trim())).join("\n")));
for (const path of process.argv.slice(3)) { console.log("==", path); await p.goto(base + path, { waitUntil: "networkidle" }); await p.waitForTimeout(800); }
await b.close();
