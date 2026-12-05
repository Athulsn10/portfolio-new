export interface Project {
  id: string;
  name: string;
  description: string;
  liveUrl: string;
  screenshot: string;
  /** Optional sharper sizes for the full-width case-study image. */
  screenshotSrcSet?: string;
  /** Optional dedicated banner for the case-study page; falls back to screenshot. */
  hero?: { src: string; srcSet: string; width: number; height: number; alt: string };
  techStack: string[];
  featured: boolean;
  outcome?: string;
  /** Case-study paragraphs; featured projects get their own page at /work/<id>. */
  details?: string[];
  /** Images shown on the case-study page, sized for layout stability. */
  gallery?: { src: string; srcSet?: string; alt: string; width: number; height: number }[];
  /** Stack the gallery as full-width images instead of the banner + grid layout. */
  galleryWide?: boolean;
  /** "Problem I hit, what I built" steps for the case-study page. */
  story?: { title: string; problem: string; solution: string }[];
  /** Heading for the story section; defaults to "How it ships". */
  storyTitle?: string;
  /** Replaces the single "View live project" button, e.g. one link per package. */
  links?: { label: string; href: string }[];
  /** In Google Play closed testing: show the tester sign-up on the case-study page. */
  closedTesting?: boolean;
}

export const projects: Project[] = [
  {
    id: "glance-kit",
    name: "Glance Kit",
    description:
      "Minimal Android home screen widgets for day progress, steps, battery, data and focus, plus a People widget that sends hugs and pokes between phones.",
    outcome:
      "In closed testing on Google Play, with releases to Play and GitHub shipped from a single workflow run and every push built in CI.",
    liveUrl: "https://athulsn10.github.io/glance-kit/",
    screenshot: "/projectImage/glance-kit.webp",
    hero: {
      src: "/projectImage/glance-kit/banner-1200.webp",
      srcSet:
        "/projectImage/glance-kit/banner-800.webp 800w, /projectImage/glance-kit/banner-1200.webp 1200w, /projectImage/glance-kit/banner-2000.webp 2000w",
      width: 2000,
      height: 977,
      alt: "Glance Kit widgets for today's progress, steps and battery, above a People widget with two avatars miles apart",
    },
    techStack: ["Kotlin", "Android", "Firebase", "GitHub Actions", "Google Play"],
    featured: true,
    closedTesting: true,
    details: [
      "Glance Kit is a set of small Android home screen widgets that show useful numbers at a glance: how much of the day has passed, step count, battery health, mobile data, a focus timer and air pressure. It also ships a live compass, spirit level and barometer. The core widgets read everything from the phone itself, with no account or sign-in.",
      "The feature I am proudest of is People. You pair with a partner, a friend or your family (up to five people) using a one-time code, and a widget shows everyone as animated avatars along with how far apart you are. One tap sends a hug, kiss, poke or high five, and each one buzzes the other phone in its own vibration pattern while a short animation plays on both screens.",
      "People runs on Firebase: anonymous sign-in, Firestore for groups, Cloud Functions for pairing codes and actions, and Cloud Messaging to deliver the moment, even when the app is closed. Location sharing is opt-in and rounded, and you choose how often it updates.",
    ],
    gallery: [
      {
        src: "/projectImage/glance-kit/people-hero.webp",
        srcSet:
          "/projectImage/glance-kit/people-hero.webp 1200w, /projectImage/glance-kit/people-hero-2000.webp 2000w",
        alt: "Glance Kit People: two avatars connected by a heart, with the line Feel close, miles apart",
        width: 1200,
        height: 587,
      },
      {
        src: "/projectImage/glance-kit/people-widget.webp",
        srcSet:
          "/projectImage/glance-kit/people-widget.webp 720w, /projectImage/glance-kit/people-widget-1125.webp 1125w",
        alt: "People widget showing two avatars 82 km apart with a Hug button, plus Besties and Family group widgets",
        width: 720,
        height: 1280,
      },
      {
        src: "/projectImage/glance-kit/people-hug-v2.webp",
        srcSet:
          "/projectImage/glance-kit/people-hug-v2.webp 720w, /projectImage/glance-kit/people-hug-v2-1125.webp 1125w",
        alt: "Hug, Kiss, Miss you, High five, Poke and Hang out actions, with a phone showing You sent a hug",
        width: 720,
        height: 1280,
      },
      {
        src: "/projectImage/glance-kit/people-avatars.webp",
        srcSet:
          "/projectImage/glance-kit/people-avatars.webp 720w, /projectImage/glance-kit/people-avatars-1125.webp 1125w",
        alt: "Grid of twelve customisable avatars with 10 outfits, 12 extras and 12 moods",
        width: 720,
        height: 1280,
      },
    ],
    story: [
      {
        title: "Every push gets built",
        problem:
          "Early on, the only proof the app compiled was that it built on my laptop. A broken commit could sit on main for days before I noticed.",
        solution:
          "A Build workflow on GitHub Actions compiles a debug APK on every push and pull request, attaches it to the run for anyone to install, and pulls the Kotlin error lines straight onto the run summary so a failure explains itself.",
      },
      {
        title: "Installable APKs without the Play Store",
        problem:
          "Friends testing the widgets had to wait for me to build and send them a file by hand.",
        solution:
          "The Release workflow builds a signed APK and AAB, tags the commit, and publishes a GitHub release with the APK attached and the notes pulled from the changelog. The README links to the latest release, so anyone can install the newest version in two taps.",
      },
      {
        title: "Play Store releases in one click",
        problem:
          "Uploading to Google Play by hand meant juggling the signing key, remembering to raise the version code, and pasting release notes into the console, and any slip got the upload rejected.",
        solution:
          "The version lives in one file and the Play version code is worked out from it, so it always goes up. The upload key is stored as an encrypted secret, decoded only for the build and deleted straight after. The same Release run then uploads the AAB to the track I pick (internal, closed, open or production) with the What's new text, and it refuses to ship a version that was already released.",
      },
      {
        title: "Widgets that survive real launchers",
        problem:
          "The first People widget failed to load on real phones because it used a view type that home screen widgets do not allow. It worked in the app, so nothing caught it.",
        solution:
          "A Widget test workflow boots Android emulators on API 35 and 36 and draws every widget through a real widget host at several sizes, covering every avatar and scene, so a widget that would not render fails the run instead of a user's home screen.",
      },
      {
        title: "A backend I can deploy and debug from GitHub",
        problem:
          "Hugs stopped arriving after a backend change: Firebase rejected the push message because of a field it did not accept, and I only found out from silence.",
        solution:
          "The People backend now deploys from a workflow that first asks Firebase to validate the push message in a dry run, so a bad message never ships. A separate Backend logs workflow collects error reports from phones and Cloud Functions onto one run summary.",
      },
    ],
  },
  {
    id: "dev-tools",
    name: "Personal dev tools",
    description:
      "Two tools I built to speed up my own work: athul-cli sets up WordPress sites locally in one command, and a1hul-mcp lets AI agents read web pages.",
    outcome:
      "Both are published on npm and run with a single npx command.",
    liveUrl: "https://www.npmjs.com/package/athul-cli",
    links: [
      { label: "athul-cli on npm", href: "https://www.npmjs.com/package/athul-cli" },
      { label: "a1hul-mcp on npm", href: "https://www.npmjs.com/package/a1hul-mcp" },
    ],
    screenshot: "/projectImage/dev-tools.webp",
    screenshotSrcSet:
      "/projectImage/dev-tools-800.webp 800w, /projectImage/dev-tools.webp 1200w, /projectImage/dev-tools-2400.webp 2400w",
    techStack: ["TypeScript", "Node.js", "MCP", "Gemini API", "DDEV", "GitHub Actions"],
    featured: true,
    details: [
      "At White Rabbit Group I work across many client projects, and a lot of the day used to go on the same chores: getting a project running locally, decoding setup errors, and looking things up for AI assistants that could not look them up themselves. I built these two tools in TypeScript and Node.js to take those chores off my plate, and I still use them in my day-to-day work.",
      "athul-cli is a command-line tool for WordPress projects. Run athul init inside a project folder and it checks your machine, starts Docker if it is not running, configures and starts DDEV, downloads WordPress core if needed, imports the database and opens the site. When a step fails, it asks Gemini to explain the error in plain English and suggest a fix, right in the terminal.",
      "a1hul-mcp is a Model Context Protocol server. I built it in mid-2025, when the AI coding agents I worked with could not search or read the web reliably. It gives any MCP-compatible agent an extract_content tool: pass a URL and get back the page title and its main text, with scripts, styles, navigation and footers stripped out.",
    ],
    galleryWide: true,
    gallery: [
      {
        src: "/projectImage/dev-tools/cli.webp",
        srcSet:
          "/projectImage/dev-tools/cli.webp 1200w, /projectImage/dev-tools/cli-2400.webp 2400w",
        alt: "athul init run in a terminal: system checks pass, starting DDEV fails because port 443 is in use, and an AI error analysis explains the cause and the fix",
        width: 1200,
        height: 620,
      },
      {
        src: "/projectImage/dev-tools/mcp.webp",
        srcSet:
          "/projectImage/dev-tools/mcp.webp 1200w, /projectImage/dev-tools/mcp-2400.webp 2400w",
        alt: "a1hul-mcp flow: an AI assistant calls extract_content with a URL, the MCP server fetches the page and strips scripts, styles, nav and footers, and clean text comes back",
        width: 1200,
        height: 560,
      },
    ],
    storyTitle: "Problems they solve",
    story: [
      {
        title: "Local setup ate the morning",
        problem:
          "Every new WordPress client project meant the same manual routine: start Docker, configure DDEV, download WordPress core, find the database dump and import it. The steps differed between macOS and Windows, and one missed step meant starting over.",
        solution:
          "athul init runs the whole routine in order. It detects the OS, offers to start Docker Desktop and waits until it is ready, checks DDEV is installed, confirms the folder has a wp-content/themes theme, skips the core download when WordPress is already there, imports a .sql, .sql.gz or .zip dump, and launches the site.",
      },
      {
        title: "Setup errors nobody could read",
        problem:
          "When Docker or DDEV failed, the output was a wall of container logs. Working out that it was a busy port or a stale container took longer than the fix itself, especially for teammates new to DDEV.",
        solution:
          "When a step fails, athul-cli sends the command, the end of its error output and the OS to Gemini, and prints a short explanation, step-by-step fix and how to avoid it next time. The API key lives in a local .athul-env file or an environment variable, and the CLI walks you through creating one.",
      },
      {
        title: "Keeping the team on the latest version",
        problem:
          "Sharing fixes by sending scripts around meant people ran different versions with different bugs.",
        solution:
          "A GitHub Actions workflow builds and publishes athul-cli to npm on every push to main, so anyone runs the current version with npx athul-cli init and nothing to install.",
      },
      {
        title: "AI agents could not read the web",
        problem:
          "In mid-2025 the AI coding agents I used had no reliable way to search or open web pages. Questions about a library's latest API, a changelog or a client's live page got answers from old training data, and I spent time pasting pages in by hand.",
        solution:
          "a1hul-mcp is an MCP server that gives the agent an extract_content tool. The agent passes a URL, the server fetches the page and returns its text, so the agent can read current docs and live pages itself. It runs over stdio with npx a1hul-mcp, so any MCP client can use it.",
      },
      {
        title: "Raw HTML flooded the context",
        problem:
          "Handing a model a page's raw HTML wastes most of its context on scripts, styles and menus, and the useful text gets lost.",
        solution:
          "The server uses cheerio to remove scripts, styles, nav, header, footer, iframes and noscript blocks, prefers main, article or role=main content, and returns just the title and body text. Zod validates the URL first, and failures come back as tool errors instead of crashing the agent's session.",
      },
    ],
  },
  {
    id: "teachify",
    name: "Teachify",
    description:
      "A notes platform where BSc CS students under Calicut University find and share course material.",
    outcome:
      "Solves notes being scattered across many places by putting them in one searchable library.",
    liveUrl: "https://teachify-swart.vercel.app/",
    screenshot: "/projectImage/teachify.webp",
    techStack: ["Angular", "Node.js", "Express", "MongoDB"],
    featured: true,
    details: [
      "Teachify is a notes platform for BSc Computer Science students at the University of Calicut. Course material used to be spread across chat groups, drives and personal folders, so finding the right notes before an exam took longer than reading them.",
      "Students can browse, search and share notes in one library. The front end is built with Angular, backed by a Node.js and Express REST API with MongoDB for storage.",
      "I studied Computer Science at Calicut myself, so this project came from a problem I had first hand.",
    ],
  },
  {
    id: "chatify",
    name: "Chatify",
    description:
      "Real-time chat app with instant messaging over WebSockets.",
    outcome:
      "Handles presence and message delivery for concurrent users over Socket.IO.",
    liveUrl: "https://chatify-brown.vercel.app/",
    screenshot: "/projectImage/chatify.webp",
    techStack: ["React", "Socket.IO", "Express", "MongoDB"],
    featured: true,
    details: [
      "Chatify is a real-time chat app where messages arrive the moment they are sent, without refreshing the page.",
      "The React client talks to an Express server over Socket.IO WebSockets. The server tracks who is online and delivers messages to everyone in a conversation, with MongoDB storing users and message history.",
      "Building it was a practical lesson in event-driven design: handling connects and disconnects cleanly, and keeping presence accurate when many users are online at once.",
    ],
  },
  {
    id: "enigma",
    name: "Enigma Docs",
    description:
      "Document CRUD app backed by Firebase, with live sync across sessions.",
    liveUrl: "https://enigma-doc-app.vercel.app/",
    screenshot: "/projectImage/enigma.webp",
    techStack: ["React", "Firebase"],
    featured: false,
  },
  {
    id: "contact-manager",
    name: "Contact Manager",
    description:
      "A compact CRUD interface built to practise clean form state and optimistic updates.",
    liveUrl: "https://contact-manager-crud.vercel.app/",
    screenshot: "/projectImage/contact-manager.webp",
    techStack: ["React", "JSON Server"],
    featured: false,
  },
  {
    id: "netflix-clone",
    name: "Netflix Clone",
    description: "Clone app of Netflix created using React.",
    liveUrl: "https://netflix-clone-reactjs-athul.netlify.app/",
    screenshot: "/projectImage/netflix.webp",
    techStack: ["React", "Axios"],
    featured: false,
  },
  {
    id: "google-translate-clone",
    name: "Google Translate Clone",
    description: "Google Translate clone using LibreTranslate API.",
    liveUrl: "https://google-translate-clone-reactjs.netlify.app/",
    screenshot: "/projectImage/google-translate.webp",
    techStack: ["React", "Axios"],
    featured: false,
  },
  {
    id: "nike-parallax",
    name: "Nike webpage clone",
    description: "Parallax landing page clone.",
    liveUrl: "https://athulsn10.github.io/Beki-parallax/",
    screenshot: "/projectImage/beki.webp",
    techStack: ["HTML", "CSS"],
    featured: false,
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
export const archivedProjects = projects.filter((project) => !project.featured);
