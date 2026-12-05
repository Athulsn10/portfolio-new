export interface Project {
  id: string;
  name: string;
  description: string;
  liveUrl: string;
  screenshot: string;
  /** Optional sharper sizes for the full-width case-study image. */
  screenshotSrcSet?: string;
  techStack: string[];
  featured: boolean;
  outcome?: string;
  /** Case-study paragraphs; featured projects get their own page at /work/<id>. */
  details?: string[];
  /** Images shown on the case-study page, sized for layout stability. */
  gallery?: { src: string; srcSet?: string; alt: string; width: number; height: number }[];
  /** "Problem I hit, what I built" steps for the case-study page. */
  story?: { title: string; problem: string; solution: string }[];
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
    screenshotSrcSet:
      "/projectImage/glance-kit-800.webp 800w, /projectImage/glance-kit.webp 1200w, /projectImage/glance-kit-1920.webp 1920w",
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
        src: "/projectImage/glance-kit/people-hug.webp",
        srcSet:
          "/projectImage/glance-kit/people-hug.webp 720w, /projectImage/glance-kit/people-hug-1125.webp 1125w",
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
