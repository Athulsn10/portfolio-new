import { site } from "../data";
import type { Project } from "../data";
import Footer from "../components/sections/Footer";
import ButtonLink from "../components/ui/ButtonLink";
import JoinTestingForm from "../components/ui/JoinTestingForm";
import SectionHeader from "../components/ui/SectionHeader";
import TagList from "../components/ui/TagList";

// Rendered width of a full-width image inside .shell (max 1440px, 5vw side padding).
const FULL_WIDTH = "(min-width: 1440px) 1280px, 90vw";
// Gallery tiles after the banner: 3 columns, 2 below 820px (see .case-gallery).
const GRID_THIRD = "(min-width: 1440px) 411px, (max-width: 820px) 44vw, 29vw";

export default function CaseStudyPage({ project }: { project: Project }) {
  return (
    <div className="portfolio-root">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="shell header-inner">
          <a className="wordmark" href="/">
            <i aria-hidden="true" /> {site.name}
          </a>
          <nav className="nav" aria-label="Site">
            <a href="/#work">All work</a>
            <a href="/#contact">Contact</a>
          </nav>
        </div>
      </header>
      <main id="main">
        <section className="shell case" id="top">
          <p className="label">
            <a href="/#work">Selected work</a> / Case study
          </p>
          <h1 className="case-title">{project.name}</h1>
          <p className="case-lead">{project.description}</p>
          <TagList tags={project.techStack} />

          <img
            className="case-shot"
            src={project.hero?.src ?? project.screenshot}
            srcSet={project.hero?.srcSet ?? project.screenshotSrcSet}
            sizes={project.hero || project.screenshotSrcSet ? FULL_WIDTH : undefined}
            alt={project.hero?.alt ?? `Screenshot of ${project.name}`}
            width={project.hero?.width ?? 1200}
            height={project.hero?.height ?? 675}
          />

          <div className="about-grid">
            <h2 className="label">About the project</h2>
            <div className="about-body">
              {(project.details ?? []).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
              {project.outcome ? <p>{project.outcome}</p> : null}
              <div className="hero-cta">
                {project.closedTesting ? (
                  <ButtonLink href="#join-testing" variant="flame">
                    Join the closed test
                  </ButtonLink>
                ) : null}
                {project.links ? (
                  project.links.map((link, i) => (
                    <ButtonLink
                      key={link.href}
                      href={link.href}
                      variant={i === 0 ? "flame" : "default"}
                      external
                    >
                      {link.label}
                    </ButtonLink>
                  ))
                ) : (
                  <ButtonLink
                    href={project.liveUrl}
                    variant={project.closedTesting ? "default" : "flame"}
                    external
                  >
                    View live project
                  </ButtonLink>
                )}
                <ButtonLink href="/#contact">Work with me</ButtonLink>
              </div>
            </div>
          </div>
          {project.closedTesting ? <JoinTestingForm projectName={project.name} /> : null}
        </section>

        {project.gallery ? (
          <section
            className={`shell case-gallery${project.galleryWide ? " case-gallery--wide" : ""}`}
            aria-label={`${project.name} screenshots`}
          >
            {project.gallery.map((img, i) => (
              <img
                key={img.src}
                src={img.src}
                srcSet={img.srcSet}
                sizes={
                  img.srcSet ? (i === 0 || project.galleryWide ? FULL_WIDTH : GRID_THIRD) : undefined
                }
                alt={img.alt}
                width={img.width}
                height={img.height}
                loading="lazy"
                decoding="async"
              />
            ))}
          </section>
        ) : null}

        {project.story ? (
          <section className="shell">
            <SectionHeader title={project.storyTitle ?? "How it ships"} index="Problems and fixes" />
            <ol className="case-story">
              {project.story.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p className="label">The problem</p>
                  <p>{step.problem}</p>
                  <p className="label label--flame">What I built</p>
                  <p>{step.solution}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
