import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Skills from "./components/Skills.jsx";
import ProjectShowcase from "./components/ProjectShowcase.jsx";
import ConnectFooter from "./components/ConnectFooter.jsx";
import AdminPage from "./admin/AdminPage.jsx";

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();

  if (hash === "#/admin") return <AdminPage />;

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
