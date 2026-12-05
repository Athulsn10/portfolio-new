import { renderToString } from "react-dom/server";
import App from "./App";
import { featuredProjects, site } from "./data";

export const routes = [
  { path: "/", title: site.seo.title, description: site.seo.description, jsonLd: null },
  ...featuredProjects.map((p) => {
    const withStack = `${p.description} Built with ${p.techStack.join(", ")}.`;
    const url = `${site.seo.url}work/${p.id}`;
    return {
      path: `/work/${p.id}`,
      title: `${p.name} case study | ${site.name}, Software Engineer in Kochi`,
      // Google truncates descriptions around 160 characters.
      description: withStack.length <= 160 ? withStack : p.description,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.seo.url },
          { "@type": "ListItem", position: 2, name: "Selected work", item: `${site.seo.url}#work` },
          { "@type": "ListItem", position: 3, name: p.name, item: url },
        ],
      },
    };
  }),
];

export const render = (path: string) => renderToString(<App path={path} />);
