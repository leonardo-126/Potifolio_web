import "./App.css";

function App() {
  return (
    <main>
      <section id="center">
        <span className="status">Disponível para novos projetos</span>
        <span className="role">Desenvolvedor Full Stack</span>
        <h1>Leonardo </h1>
        <p>
          Construo aplicações web do banco de dados à interface, com Laravel no
          backend e React no frontend.
        </p>
        <nav className="links" aria-label="Contato">
          <a className="primary" href="mailto:@sistemaio.com.br">
            Fale comigo
          </a>
          <a href="https://github.com/" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </nav>
      </section>
    </main>
  );
}

export default App;
