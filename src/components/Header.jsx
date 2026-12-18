import { useEffect, useState } from "react";
import { site } from "../data/site.js";

const SECTION_IDS = ["home", "skills", "projects", "contact"];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  // Highlight the link of the section currently in view
  useEffect(() => {
    const els = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="header">
      <div className="header-inner">
        <a href="#home" className="logo" aria-label={`${site.name} - home`}>
          IU
        </a>

        <nav
          id="site-nav"
          className={`nav ${open ? "is-open" : ""}`}
          aria-label="Main"
        >
          <ul>
            {site.nav.map((item) => {
              const id = item.href.slice(1);
              const current = active === id && item.label !== "Services" && item.label !== "About";
              return (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={current ? "is-active" : ""}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <a className="btn btn-solid nav-cta-mobile" href="#contact" onClick={() => setOpen(false)}>
            Let's Talk <span aria-hidden="true">↗</span>
          </a>
        </nav>

        <a className="btn btn-solid header-cta" href="#contact">
          Let's Talk <span aria-hidden="true">↗</span>
        </a>

        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
