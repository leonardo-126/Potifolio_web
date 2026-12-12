import { Contact } from "../components/Contact.tsx";
import { Experiences } from "../components/Experiences.tsx";
import { Hero } from "../components/Hero.tsx";
import { Projects } from "../components/Projects.tsx";
import { SiteNav } from "../components/SiteNav.tsx";
import { Skills } from "../components/Skills.tsx";
import { useScrollToHash } from "../hooks/useScrollToHash.ts";

export function Portfolio() {
  useScrollToHash();

  return (
    <>
      <SiteNav />

      <div className="page">
        <Hero />

        <main>
          <Projects />
          <Skills />
          <Experiences />
          <Contact />
        </main>

        <footer className="footer">
          <p>Feito com Laravel e React.</p>
        </footer>
      </div>
    </>
  );
}
