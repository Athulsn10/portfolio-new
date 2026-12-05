import { renderToString } from "react-dom/server";
import App from "./App";
import { featuredProjects, site } from "./data";

export const routes = [
  { path: "/", title: site.seo.title, description: site.seo.description },
  ...featuredProjects.map((p) => ({
    path: `/work/${p.id}`,
    title: `${p.name} case study | ${site.name}, Software Engineer in Kochi`,
    description: `${p.description} Built with ${p.techStack.join(", ")}.`,
  })),
];

export const render = (path: string) => renderToString(<App path={path} />);
