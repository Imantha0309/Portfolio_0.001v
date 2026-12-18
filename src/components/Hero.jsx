import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SplitText from "./SplitText.jsx";
import { site } from "../data/site.js";

const EASE = [0.16, 1, 0.3, 1];

export default function Hero() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);

  // Start after fonts load to avoid a flash of fallback font
  useEffect(() => {
    let on = true;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const timeout = setTimeout(() => on && setReady(true), 1500); // safety net
    fonts.then(() => on && setReady(true));
    return () => {
      on = false;
      clearTimeout(timeout);
    };
  }, []);

  const go = reduce || ready;
  const fadeUp = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: go ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.8, ease: EASE, delay },
  });

  return (
    <section id="home" className="hero" aria-labelledby="hero-name">
      <div className="hero-text">
        <p className="hero-kicker">
          <SplitText
            text={site.firstLine.toUpperCase()}
            mode="fade"
            play={go}
            delay={0.2}
            stagger={0.035}
          />
        </p>

        <h1 id="hero-name" className="hero-name">
          <SplitText
            text={site.displayName.toUpperCase()}
            play={go}
            delay={0.6}
            stagger={0.06}
          />
        </h1>

        <div className="hero-role">
          <SplitText
            as="span"
            className="hero-role-text"
            text={site.role.toUpperCase()}
            mode="fade"
            play={go}
            delay={1.5}
            stagger={0.04}
          />
          <motion.span
            className="hero-role-line"
            initial={reduce ? false : { scaleX: 0 }}
            animate={go ? { scaleX: 1 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 1.9 }}
          />
        </div>

        <motion.p className="hero-intro" {...fadeUp(1.8)}>
          {site.intro}
        </motion.p>

        <motion.div className="hero-actions" {...fadeUp(2.0)}>
          <a className="btn btn-solid" href="#projects">
            View Projects <span aria-hidden="true">↗</span>
          </a>
          <a className="btn btn-outline" href="#skills">
            About Me
          </a>
        </motion.div>

        <motion.ul className="hero-stats" aria-label="Quick facts" {...fadeUp(2.2)}>
          {site.stats.map((s) => (
            <li key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </li>
          ))}
        </motion.ul>
      </div>

      <div className="hero-visual">
        <motion.span
          className="hero-frame"
          aria-hidden="true"
          initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
          animate={go ? { clipPath: "inset(0% 0 0 0)" } : undefined}
          transition={{ duration: 1.1, ease: EASE, delay: 0.9 }}
        />
        <motion.div
          className="hero-portrait"
          initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
          animate={go ? { clipPath: "inset(0% 0 0 0)" } : undefined}
          transition={{ duration: 1.3, ease: EASE, delay: 0.4 }}
        >
          <img
            src={site.heroImage}
            alt={`Portrait of ${site.name}`}
            width="514"
            height="628"
            fetchpriority="high"
          />
        </motion.div>
        <motion.span
          className="hero-square"
          aria-hidden="true"
          initial={reduce ? false : { scale: 0 }}
          animate={go ? { scale: 1 } : undefined}
          transition={{ duration: 0.5, ease: EASE, delay: 2.3 }}
        />
      </div>
    </section>
  );
}
