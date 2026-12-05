export interface Project {
  id: string;
  name: string;
  description: string;
  liveUrl: string;
  screenshot: string;
  techStack: string[];
  featured: boolean;
  outcome?: string;
  /** Case-study paragraphs; featured projects get their own page at /work/<id>. */
  details?: string[];
}

export const projects: Project[] = [
  {
    id: "glance-kit",
    name: "Glance Kit",
    description:
      "Minimal Android home screen widgets for day progress, steps, battery, data, focus and live sky, plus a compass, spirit level and barometer.",
    outcome:
      "Reads everything on-device: no accounts, no sign-in, no internet access.",
    liveUrl: "https://athulsn10.github.io/glance-kit/",
    screenshot: "/projectImage/glance-kit.webp",
    techStack: ["Kotlin", "Android", "WorkManager", "Coroutines"],
    featured: true,
    details: [
      "Glance Kit is a set of small Android home screen widgets that show useful numbers at a glance: how much of the day has passed, step count, battery, mobile data, focus time and a live view of the sky. It also ships a compass, a spirit level and a barometer.",
      "The app is written in Kotlin. Widgets refresh on a schedule with WorkManager, and Coroutines keep sensor and system reads off the main thread so the home screen stays smooth.",
      "Privacy was a hard rule from the start. Every reading comes from the phone itself, so there are no accounts, no sign-in and no network permission at all.",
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
