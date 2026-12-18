import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";

// Slab thickness is built from stacked layers (z from -13 to +13 in 1px steps)
// plus two flat side walls so the edge looks solid when the icon is edge-on.
const SIDE_LAYERS = Array.from({ length: 27 }, (_, i) => -13 + i);

export default function SocialIcon3D({ social, index, inView, paused }) {
  const reduce = useReducedMotion();
  const rotateY = useMotionValue(reduce ? 0 : social.startAngle);
  const controls = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = hovered || focused;

  // Rotation: slow continuous spin, eases to front-facing on hover/focus/pause
  useEffect(() => {
    if (reduce) {
      rotateY.set(0);
      return;
    }
    if (!inView) return;

    if (active || paused) {
      controls.current?.stop();
      controls.current = animate(rotateY, Math.round(rotateY.get() / 360) * 360, {
        type: "spring",
        stiffness: 120,
        damping: 20,
      });
      return () => controls.current?.stop();
    }

    const from = rotateY.get();
    controls.current = animate(rotateY, from + 360, {
      duration: social.duration,
      ease: "linear",
      repeat: Infinity,
      repeatType: "loop",
    });
    return () => controls.current?.stop();
  }, [active, paused, inView, reduce, rotateY, social.duration]);

  const floating = !reduce && inView && !paused && !active;
  const d = social.floatDistance;
  const floatTransition = floating
    ? {
        duration: social.floatDuration,
        repeat: Infinity,
        ease: "easeInOut",
        delay: social.floatDelay,
      }
    : { duration: 0.6, ease: "easeOut" };

  const faceBg = social.gradient ?? social.color;

  const isMail = social.url.startsWith("mailto:");

  return (
    <motion.li
      className="social-item"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={reduce || inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.12 }}
    >
      <a
        className="social-link"
        href={social.url}
        {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        aria-label={
          isMail
            ? `${social.label} (opens your mail app)`
            : `${social.label} profile (opens in a new tab)`
        }
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <div className="icon-scene">
          <motion.div
            className="icon-float"
            animate={floating ? { y: [0, -d, 0] } : { y: 0 }}
            transition={{ y: floatTransition }}
          >
            <motion.div
              className="icon-lift"
              animate={{ scale: active ? 1.08 : 1, z: active ? 40 : 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            >
              <motion.div className="icon-spin" style={{ rotateY }}>
                {SIDE_LAYERS.map((z) => (
                  <span
                    key={z}
                    className="icon-layer"
                    style={{ "--z": z, background: social.sideColor }}
                  />
                ))}
                <span className="icon-wall icon-wall-left" style={{ background: social.sideColor }} />
                <span className="icon-wall icon-wall-right" style={{ background: social.sideColor }} />
                <span className="icon-face icon-front" style={{ background: faceBg }}>
                  <svg viewBox={social.viewBox} aria-hidden="true" focusable="false">
                    <path d={social.d} fill="#fff" />
                  </svg>
                  <span className="icon-gloss" />
                </span>
                <span className="icon-face icon-back" style={{ background: social.color }}>
                  <svg viewBox={social.viewBox} aria-hidden="true" focusable="false">
                    <path d={social.d} fill="#fff" />
                  </svg>
                </span>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.span
            className="icon-shadow"
            aria-hidden="true"
            animate={
              active
                ? { scaleX: 1.12, opacity: 1 }
                : floating
                ? { scaleX: [1, 0.82, 1], opacity: [0.9, 0.55, 0.9] }
                : { scaleX: 1, opacity: 0.9 }
            }
            transition={active ? { duration: 0.4 } : { scaleX: floatTransition, opacity: floatTransition }}
          />
        </div>
      </a>
    </motion.li>
  );
}
