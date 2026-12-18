import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { projects } from "../data/projects.js";
import { srcSetFor } from "../lib/img.js";
import useTilt from "../hooks/useTilt.js";
import BrowserFrame from "./BrowserFrame.jsx";
import ProjectModal from "./ProjectModal.jsx";

const ROTATE_STEP = 4.5; // degrees per position from centre
const Y_OFFSETS = [0, 12, 40]; // by distance from centre
const FRAME_RATIO = 10 / 16; // 16:10 screenshot frame
const CARD_PADDING = 10; // space around the frame inside the card
const CARD_EXTRA = 20 + 49 + 2; // browser bar + caption + borders

function Tilt({ className, children }) {
  const ref = useTilt(6);
  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}

function useElementWidth(ref) {
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => setW(entry.contentRect.width));
    ro.observe(ref.current);
    setW(ref.current.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function useIsMobile() {
  const query = "(max-width: 767px)";
  const [m, setM] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = (e) => setM(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

export default function ProjectShowcase() {
  const reduce = useReducedMotion();
  const isMobile = useIsMobile();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const width = useElementWidth(stageRef);
  const inView = useInView(sectionRef, { amount: 0.4 });

  const [expanded, setExpanded] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [selected, setSelected] = useState(null);
  const lastFocus = useRef(null);

  // Put the featured project in the middle of the fan
  const ordered = useMemo(() => {
    const feat = projects.find((p) => p.featured) ?? projects[0];
    const rest = projects.filter((p) => p !== feat);
    const mid = Math.floor(projects.length / 2);
    return [...rest.slice(0, mid), feat, ...rest.slice(mid)];
  }, []);
  const mid = Math.floor(ordered.length / 2);

  // Replay: expand when entering the viewport, reset when leaving
  useEffect(() => {
    if (reduce) {
      setExpanded(true);
      return;
    }
    if (!inView) {
      setExpanded(false);
      return;
    }
    const t = setTimeout(() => setExpanded(true), isMobile ? 300 : 900);
    return () => clearTimeout(t);
  }, [inView, reduce, isMobile]);

  const open = (project, el) => {
    lastFocus.current = el;
    setSelected(project);
  };
  const close = () => {
    setSelected(null);
    requestAnimationFrame(() => lastFocus.current?.focus());
  };

  // Desktop fan geometry, computed from the available width
  const cardW = isMobile ? 0 : Math.min(360, Math.max(160, (width || 1200) / 4.2));
  const screenW = Math.max(0, cardW - CARD_PADDING * 2);
  const cardH = screenW * FRAME_RATIO + CARD_EXTRA + CARD_PADDING;
  const step = cardW * 0.78;

  const stateFor = (p, i) => {
    const pos = i - mid;
    const dist = Math.abs(pos);
    const isFeat = pos === 0;

    if (isMobile) {
      return {
        hidden: { opacity: 0, x: 40, scale: 0.96 },
        shown: { opacity: 1, x: 0, scale: 1 },
        delay: i * 0.06,
      };
    }
    return {
      hidden: { x: 0, y: 0, rotate: 0, scale: 0.92, opacity: isFeat ? 1 : 0 },
      shown: {
        x: pos * step,
        y: Y_OFFSETS[Math.min(dist, Y_OFFSETS.length - 1)],
        rotate: pos * ROTATE_STEP,
        scale: isFeat ? 1 : 0.96,
        opacity: 1,
      },
      delay: dist * 0.08,
      pos,
      isFeat,
    };
  };

  const renderCard = (p, i) => {
    const s = stateFor(p, i);
    const isHovered = hoveredId === p.id;
    const canFloat = !reduce && !isMobile && !expanded && s.isFeat;

    let animateTo = expanded ? s.shown : s.hidden;
    let transition;
    if (reduce) {
      transition = { duration: 0 };
    } else if (expanded) {
      transition = { type: "spring", stiffness: 90, damping: 18, delay: s.delay };
    } else {
      transition = { duration: 0.45, ease: "easeInOut" };
    }
    if (canFloat) {
      animateTo = { ...s.hidden, y: [0, -8, 0] };
      transition = { y: { duration: 4, repeat: Infinity, ease: "easeInOut" } };
    }

    const lift =
      expanded && !isMobile && !reduce
        ? {
            y: s.shown.y - 24,
            z: 36,
            scale: 1.04,
            rotate: 0,
            transition: { type: "spring", stiffness: 260, damping: 24 },
          }
        : undefined;

    const sizeStyle = isMobile
      ? {}
      : {
          width: cardW,
          marginLeft: -cardW / 2,
          zIndex: isHovered ? 50 : 10 - Math.abs(s.pos),
        };

    return (
      <li key={p.id} className="project-item">
        <motion.button
          type="button"
          className="project-card"
          style={sizeStyle}
          initial={reduce ? false : s.hidden}
          animate={animateTo}
          transition={transition}
          whileHover={lift}
          onHoverStart={() => setHoveredId(p.id)}
          onHoverEnd={() => setHoveredId(null)}
          onFocus={() => setHoveredId(p.id)}
          onBlur={() => setHoveredId(null)}
          onClick={(e) => open(p, e.currentTarget)}
          tabIndex={expanded || s.isFeat || isMobile ? 0 : -1}
          aria-label={`${p.title}, ${p.category}. Open project details`}
        >
          <motion.span
            className="project-img"
            layoutId={reduce ? undefined : `project-img-${p.id}`}
          >
            <Tilt className="shot-tilt">
              <BrowserFrame tone={p.frameBg} variant="card">
                <img
                  src={p.image}
                  srcSet={srcSetFor(p.image)}
                  sizes="(max-width: 767px) 72vw, 360px"
                  alt={p.imageAlt ?? `Screenshot of ${p.title}`}
                  width="1600"
                  height="1000"
                  loading="lazy"
                  draggable="false"
                />
              </BrowserFrame>
            </Tilt>
          </motion.span>
          <span className="project-caption">
            <span className="project-index">{String(i + 1).padStart(2, "0")}</span>
            <span className="project-title">{p.title}</span>
            <span className="project-cat">{p.category}</span>
          </span>
        </motion.button>
      </li>
    );
  };

  return (
    <section id="projects" className="projects" ref={sectionRef} aria-labelledby="projects-title">
      <div className="projects-head">
        <p className="kicker">
          <span className="kicker-line" /> SELECTED WORK
        </p>
        <h2 id="projects-title" className="section-title">
          Projects I&apos;m proud of
        </h2>
        <p className="section-lede">
          A small selection of things I&apos;ve designed and built. Click a card to see the details.
        </p>
      </div>

      <div
        ref={stageRef}
        className="project-stage"
        style={isMobile ? undefined : { height: cardH + 190 }}
      >
        <ul className={`project-list ${isMobile ? "is-row" : "is-fan"}`}>
          {ordered.map(renderCard)}
        </ul>
      </div>

      <AnimatePresence>
        {selected && <ProjectModal key={selected.id} project={selected} onClose={close} />}
      </AnimatePresence>
    </section>
  );
}
