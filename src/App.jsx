import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Skills from "./components/Skills.jsx";
import ProjectShowcase from "./components/ProjectShowcase.jsx";
import ConnectFooter from "./components/ConnectFooter.jsx";

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Skills />
        <ProjectShowcase />
      </main>
      <ConnectFooter />
    </>
  );
}
