import { Contact } from "../components/Contact.tsx";
import { DotGrid } from "../components/DotGrid.tsx";
import { Experiences } from "../components/Experiences.tsx";
import { Footer } from "../components/Footer.tsx";
import { Hero } from "../components/Hero.tsx";
import { Projects } from "../components/Projects.tsx";
import { ScrollToTop } from "../components/ScrollToTop.tsx";
import { SiteNav } from "../components/SiteNav.tsx";
import { Skills } from "../components/Skills.tsx";
import { Stats } from "../components/Stats.tsx";
import { useScrollToHash } from "../hooks/useScrollToHash.ts";

export function Portfolio() {
  useScrollToHash();

  return (
    <>
      <SiteNav />
      <DotGrid />

      <div className="page">
        <Hero />
        <Stats />

        <main>
          <Projects />
          <Skills />
          <Experiences />
          <Contact />
        </main>

        <Footer />
      </div>

      <ScrollToTop />
    </>
  );
}
