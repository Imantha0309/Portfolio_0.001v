import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import SplitText from "./SplitText.jsx";
import { skills } from "../data/skills.js";
import { site } from "../data/site.js";

const EASE = [0.16, 1, 0.3, 1];
const STEP = 360 / skills.length;

export default function Skills() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [paused, setPaused] = useState(false);
  const [spinning, setSpinning] = useState(false);

  // Start the slow orbit after the entrance finishes
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setSpinning(true), 2600);
    return () => clearTimeout(t);
  }, [inView, reduce]);

  const show = reduce || inView;

  return (
    <section id="skills" className="skills" ref={ref} aria-labelledby="skills-title">
      <div className="skills-text">
        <p className="kicker">
          <motion.span
            className="kicker-line"
            initial={reduce ? false : { scaleX: 0 }}
            animate={show ? { scaleX: 1 } : undefined}
            transition={{ duration: 0.6, ease: EASE }}
          />
          <motion.span
            initial={reduce ? false : { opacity: 0 }}
            animate={show ? { opacity: 1 } : undefined}
            transition={{ delay: 0.3 }}
          >
            MY SKILLS
          </motion.span>
        </p>

        <h2 id="skills-title" className="section-title">
          <SplitText as="span" className="line" text="Technologies" play={show} delay={0.4} stagger={0.035} duration={0.8} />
          <SplitText as="span" className="line" text="I Work With" play={show} delay={0.7} stagger={0.035} duration={0.8} />
        </h2>

        <motion.p
          className="section-lede"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={show ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
        >
          A blend of programming languages, frameworks and tools I use to build
          modern, scalable applications.
        </motion.p>

        {!reduce && (
          <button
            type="button"
            className="pause-btn"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "Play orbit animation" : "Pause orbit animation"}
          </button>
        )}
      </div>

      <div
        className={`orbit ${spinning ? "is-spinning" : ""} ${paused ? "is-paused" : ""}`}
      >
        <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
          <motion.circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="#d1d5db"
            strokeWidth="0.25"
            transform="rotate(-90 50 50)"
            initial={reduce ? false : { pathLength: 0 }}
            animate={show ? { pathLength: 1 } : undefined}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 1.4 }}
          />
        </svg>

        <motion.div
          className="disc"
          aria-hidden="true"
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={show ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
        />
        <div className="photo-pos">
          <motion.img
            src={site.skillsImage}
            alt={`${site.name} looking up at the camera`}
            width="290"
            height="460"
            initial={reduce ? false : { y: 60, opacity: 0 }}
            animate={show ? { y: 0, opacity: 1 } : undefined}
            transition={{ duration: 1, ease: EASE, delay: 0.9 }}
          />
        </div>

        <div className="spin-layer dots" aria-hidden="true">
          {skills.map((s, i) => (
            <span
              key={s.id}
              className="dot-pos"
              style={{ "--a": `${i * STEP + STEP / 2}deg` }}
            >
              <motion.i
                className="dot"
                initial={reduce ? false : { scale: 0 }}
                animate={show ? { scale: 1 } : undefined}
                transition={{ duration: 0.3, delay: 3 + i * 0.05 }}
              />
            </span>
          ))}
        </div>

        <ul className="spin-layer skill-list" aria-label="Technologies">
          {skills.map((s, i) => (
            <li
              key={s.id}
              className="skill-pos"
              style={{ "--a": `${i * STEP}deg` }}
            >
              <div className="skill-inner">
                <motion.div
                  className="skill-card"
                  initial={reduce ? false : { scale: 0, opacity: 0 }}
                  animate={show ? { scale: 1, opacity: 1 } : undefined}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 16,
                    delay: 1.8 + i * 0.1,
                  }}
                >
                  <img src={s.icon} alt="" width="48" height="48" loading="lazy" />
                  <span>{s.label}</span>
                </motion.div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
