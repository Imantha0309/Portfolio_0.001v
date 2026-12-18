import { useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import SocialIcon3D from "./SocialIcon3D.jsx";
import { socials } from "../data/socials.js";
import { site } from "../data/site.js";

export default function ConnectFooter() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [paused, setPaused] = useState(false);

  return (
    <footer id="contact" className="footer" ref={ref}>
      <p className="footer-label">LET&apos;S CONNECT</p>
      <h2 className="footer-title">
        <a href={`mailto:${site.email}`}>Have a project in mind? Let&apos;s talk.</a>
      </h2>

      <ul className="social-row" aria-label="Social profiles">
        {socials.map((s, i) => (
          <SocialIcon3D key={s.id} social={s} index={i} inView={inView} paused={paused} />
        ))}
      </ul>

      {!reduce && (
        <button
          type="button"
          className="pause-btn"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? "Play animation" : "Pause animation"}
        </button>
      )}

      <p className="footer-copy">
        © 2026 {site.name}. Designed &amp; Developed with care.
      </p>
    </footer>
  );
}
