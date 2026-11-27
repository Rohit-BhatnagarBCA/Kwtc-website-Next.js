"use client";

// ============================================================
// SmoothScroll.js
// Lenis (smooth scroll) ko GSAP ScrollTrigger ke saath jodta hai,
// taaki scroll animations bilkul smooth chalein.
// Ye component kuch dikhata nahi, sirf background me kaam karta hai.
// ============================================================

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  useEffect(() => {
    // 1) Lenis banao (duration = scroll kitna "lamba" smooth ho)
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    // 2) Jab Lenis scroll kare, ScrollTrigger ko batao
    lenis.on("scroll", ScrollTrigger.update);

    // 3) Lenis ko GSAP ke ticker se chalao (ek hi animation loop)
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // 4) Cleanup: page chhodte waqt sab band karo
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}