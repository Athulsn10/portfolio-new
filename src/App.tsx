import { Analytics } from "@vercel/analytics/react";
import BuddyCursor from "./components/ui/BuddyCursor";
import EasterEggs from "./components/ui/EasterEggs";
import { featuredProjects } from "./data";
import CaseStudyPage from "./page/CaseStudyPage";
import PortfolioPage from "./page/PortfolioPage";

// Path comes from the prerender script on the server, from the URL in the browser.
function App({ path = window.location.pathname }: { path?: string }) {
  const id = path.match(/^\/work\/([\w-]+)\/?$/)?.[1];
  const project = featuredProjects.find((p) => p.id === id);

  return (
    <>
      {project ? <CaseStudyPage project={project} /> : <PortfolioPage />}
      <BuddyCursor />
      <EasterEggs />
      <Analytics />
    </>
  );
}

export default App;
