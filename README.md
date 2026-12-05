# athulnair.dev

Personal portfolio of **Athul S Nair**, a software engineer in Kochi, Kerala, building production web platforms with Next.js, React and TypeScript and integrating AI into real development workflows.

**Live site:** [www.athulnair.dev](https://www.athulnair.dev)

![athulnair.dev preview](public/images/og.jpg)

## Highlights

- **Fast, crawlable pages.** Built with Vite and React, then prerendered at build time so every route ships full HTML for search engines, link previews and visitors without JavaScript.
- **Case studies.** Each featured project gets its own page at `/work/<id>` with a gallery and a "problems and fixes" story.
- **Content in one place.** All copy, projects, experience and skills live in typed data files under `src/data`, so updating the site rarely means touching components.
- **SEO built in.** Per-page titles, descriptions and canonical URLs, Open Graph and Twitter cards, JSON-LD (Person and breadcrumbs), `sitemap.xml`, `robots.txt` and [`llms.txt`](https://www.athulnair.dev/llms.txt).
- **Motion with care.** GSAP-driven intro and scroll animations, plus "Buddy", a custom cursor with a face that reacts to what it is over. All motion respects `prefers-reduced-motion`.
- **Accessible by default.** Skip link, visible focus styles, semantic landmarks, AA colour contrast, and a custom cursor that only appears for a mouse or trackpad and never gets in the way of keyboard or touch users.
- **Hardened headers.** Strict Content Security Policy, `X-Frame-Options`, COOP, `nosniff` and long-lived caching for static assets, configured in `vercel.json`.

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 18, TypeScript |
| Build | Vite 5, build-time prerendering with `react-dom/server` |
| Motion | GSAP (`@gsap/react`), CSS animations |
| Styling | Plain CSS with design tokens (`src/styles/tokens.css`), self-hosted fonts |
| Icons | `simple-icons` |
| Analytics | Vercel Web Analytics |
| Hosting | Vercel |
| Quality | ESLint, TypeScript strict build |

## Getting started

**Requirements:** Node.js 26.x (see `engines` in `package.json`) and npm.

```bash
git clone https://github.com/Athulsn10/portfolio-new.git
cd portfolio-new
npm install
npm run dev
```

The dev server runs at <http://localhost:5173>. In development the page renders on the client; prerendered HTML is only produced by `npm run build`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Type-check, build the client, build the SSR bundle, then prerender every route into `dist/` |
| `npm run preview` | Serve the production build locally at <http://localhost:4173> |
| `npm run lint` | Run ESLint with zero warnings allowed |

### Docker

```bash
docker build -t athulnair-dev .
docker run -p 5173:5173 athulnair-dev
```

The container runs the dev server, which is handy for a quick local look without installing Node.

## Project structure

```text
.
├── public/                 Static files served as-is
│   ├── fonts/              Self-hosted WOFF2 fonts
│   ├── images/             Portrait and Open Graph image
│   ├── projectImage/       Project screenshots and case-study images
│   ├── resume/             Downloadable resume PDF
│   ├── llms.txt            Summary of the site for AI tools
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── prerender.mjs       Writes full HTML for each route after the build
├── src/
│   ├── components/
│   │   ├── sections/       Page sections (Hero, Work, Experience, Toolkit, Contact…)
│   │   └── ui/             Small building blocks (ButtonLink, TagList, BuddyCursor…)
│   ├── data/               All site content, typed
│   ├── hooks/              usePortfolioMotion (GSAP intro and scroll effects)
│   ├── page/               PortfolioPage and CaseStudyPage
│   ├── styles/             Tokens, base, components, sections and cursor CSS
│   ├── App.tsx             Picks the page from the URL path
│   ├── entry-server.tsx    SSR entry: routes, titles, descriptions, JSON-LD
│   └── main.tsx            Client entry: hydrates prerendered HTML
├── index.html              HTML template, meta tags and Person JSON-LD
└── vercel.json             Clean URLs, security headers and cache rules
```

## Editing content

Almost everything you see on the site comes from `src/data`:

| File | Controls |
| --- | --- |
| `site.ts` | Name, hero copy, about text, contact email, socials, navigation, SEO title and description |
| `projects.ts` | Selected work, archived projects and case-study content |
| `experience.ts` | Work history and bullet points |
| `skills.ts` | Toolkit groups |
| `brandLogos.ts` | Logos in the marquee |

### Adding a case study

1. Add the project to `src/data/projects.ts` with `featured: true`. Optional fields add more to its page: `details`, `gallery`, `story`, `links` and `outcome`.
2. Put its images in `public/projectImage/` (WebP, with larger sizes in `srcSet` for sharp screens).
3. Add `https://www.athulnair.dev/work/<id>` to `public/sitemap.xml` and a line to `public/llms.txt`.
4. Run `npm run build` and check that `dist/work/<id>.html` was written.

The route, page title, description and breadcrumb JSON-LD are generated automatically from the project data.

## How prerendering works

`npm run build` runs three steps:

1. `vite build` bundles the client into `dist/`.
2. `vite build --ssr src/entry-server.tsx` builds a server bundle.
3. `scripts/prerender.mjs` renders every route from `entry-server.tsx` to HTML, fills in its title, description, canonical URL, Open Graph tags and JSON-LD, and writes it to `dist/` (for example `dist/work/glance-kit.html`).

In the browser, `main.tsx` hydrates that HTML instead of rendering from scratch. Vercel's `cleanUrls` serves `/work/glance-kit` from `work/glance-kit.html`.

## Accessibility and motion

- Everything works with a keyboard, with visible focus outlines.
- With **Reduce motion** turned on in the operating system, intro and scroll animations are skipped and the cursor keeps its expressions without any movement.
- The Buddy cursor (`src/components/ui/BuddyCursor.tsx`) only replaces the system cursor on devices with a mouse or trackpad. Text fields keep the normal text cursor, it hides while you press Tab, and it is hidden from screen readers.

## Deployment

The site is deployed on Vercel. Every push creates a preview deployment, and the branch set as the production branch in the Vercel project settings deploys to [www.athulnair.dev](https://www.athulnair.dev). Security headers and caching are defined in `vercel.json`.

After adding pages, resubmit `https://www.athulnair.dev/sitemap.xml` in Google Search Console so the new URLs are picked up sooner.

## Contact

- Email: [athulsn32@gmail.com](mailto:athulsn32@gmail.com)
- LinkedIn: [athul-nair123](https://www.linkedin.com/in/athul-nair123/)
- GitHub: [Athulsn10](https://github.com/Athulsn10)
