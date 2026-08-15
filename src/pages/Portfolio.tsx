import { Contact } from "../components/Contact.tsx";
import { Experiences } from "../components/Experiences.tsx";
import { Hero } from "../components/Hero.tsx";
import { Projects } from "../components/Projects.tsx";
import { Skills } from "../components/Skills.tsx";

export function Portfolio() {
  return (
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
  );
}
