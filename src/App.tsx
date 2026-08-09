import "./App.css";
import { Hero } from "./components/Hero.tsx";
import { Skills } from "./components/Skills.tsx";
import { Projects } from "./components/Projects.tsx";
import { Experiences } from "./components/Experiences.tsx";
import { Contact } from "./components/Contact.tsx";

function App() {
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

export default App;
