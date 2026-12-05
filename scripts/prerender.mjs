// Runs after `vite build` + `vite build --ssr`: writes full HTML for every route into dist/.
import { readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const SITE = "https://www.athulnair.dev";
const { render, routes } = await import("../dist-ssr/entry-server.js");
const template = readFileSync("dist/index.html", "utf8");

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const { path, title, description, jsonLd } of routes) {
  const url = SITE + path;
  // The hero portrait preload only matters on the home page.
  const base = path === "/" ? template : template.replace(/\s*<link rel="preload" as="image"[^>]*>/, "");
  const html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?title" content=")[^"]*/g, `$1${esc(title)}`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    // JSON-LD is a data block, not executed, so script-src 'self' still applies cleanly.
    .replace("</head>", jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>\n</head>` : "</head>")
    .replace(/(<meta property="og:type" content=")[^"]*/, `$1${path === "/" ? "website" : "article"}`)
    .replace('<div id="root"></div>', `<div id="root">${render(path)}</div>`);

  if (!html.includes(`<title>${esc(title)}</title>`) || html.includes('<div id="root"></div>')) {
    throw new Error(`prerender: template replacement failed for ${path}`);
  }
  // vercel.json cleanUrls serves /work/x from work/x.html
  const file = path === "/" ? "dist/index.html" : `dist${path}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`prerendered ${path} -> ${file}`);
}

rmSync("dist-ssr", { recursive: true, force: true });
