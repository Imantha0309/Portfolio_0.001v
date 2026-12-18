import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1];

/**
 * Splits text into letters for an entrance animation.
 * - mode "rise": each letter slides up from behind a mask
 * - mode "fade": each letter fades in
 * Words stay unbroken. Screen readers get the full text.
 * `play` controls when the animation starts (true = run).
 */
export default function SplitText({
  text,
  as = "span",
  className = "",
  mode = "rise",
  play = true,
  delay = 0,
  stagger = 0.06,
  duration = 0.9,
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];

  const parent = {
    hidden: {},
    show: { transition: { delayChildren: delay, staggerChildren: stagger } },
  };
  const letter =
    mode === "rise"
      ? {
          hidden: { y: "110%" },
          show: { y: "0%", transition: { duration, ease: EASE } },
        }
      : {
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { duration: 0.4 } },
        };

  const words = text.split(" ");

  return (
    <Tag
      className={`split ${className}`}
      variants={parent}
      initial={reduce ? "show" : "hidden"}
      animate={reduce || play ? "show" : "hidden"}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <Fragment key={wi}>
            <span className="split-word">
              {[...word].map((ch, ci) => (
                <span
                  className={mode === "rise" ? "split-mask" : "split-fade"}
                  key={ci}
                >
                  <motion.span className="split-letter" variants={letter}>
                    {ch}
                  </motion.span>
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
