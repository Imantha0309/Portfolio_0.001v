import { useEffect, useRef } from "react";

// Gentle pointer tilt: rotateX/rotateY are lerped towards the pointer
// position inside a requestAnimationFrame loop. Only runs for fine
// pointers (mouse) and never when the user prefers reduced motion.
export default function useTilt(max = 6) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = { raf: 0, tx: 0, ty: 0, cx: 0, cy: 0 };

    const tick = () => {
      state.cx += (state.tx - state.cx) * 0.14;
      state.cy += (state.ty - state.cy) * 0.14;

      if (Math.abs(state.tx - state.cx) > 0.02 || Math.abs(state.ty - state.cy) > 0.02) {
        el.style.transform = `perspective(1000px) rotateX(${state.cx.toFixed(2)}deg) rotateY(${state.cy.toFixed(2)}deg)`;
        state.raf = requestAnimationFrame(tick);
      } else {
        el.style.transform = "";
        el.style.willChange = "";
        state.raf = 0;
      }
    };

    const move = (e) => {
      if (e.pointerType !== "mouse" || !fine.matches || calm.matches) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      state.tx = -ny * max;
      state.ty = nx * max;
      el.style.willChange = "transform";
      if (!state.raf) state.raf = requestAnimationFrame(tick);
    };

    const leave = () => {
      state.tx = 0;
      state.ty = 0;
      if (!state.raf && (state.cx || state.cy)) state.raf = requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(state.raf);
      el.style.transform = "";
      el.style.willChange = "";
    };
  }, [max]);

  return ref;
}
