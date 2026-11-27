
"use client";

import { useEffect, useRef } from "react";
import "./KiteCursor.css";

const CURSOR_IMAGE = "/images/cursor/kite-cursor.png";

export default function KiteCursor() {
  const cursorRef = useRef(null);
  const trailRef = useRef(null);

  useEffect(() => {
    const desktop = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!desktop || reducedMotion) return;

    const cursor = cursorRef.current;
    const trail = trailRef.current;

    if (!cursor || !trail) return;

    document.body.classList.add("kite-cursor-active");

    // Keep the SVG trail coordinates aligned with the viewport.
    const updateTrailViewBox = () => {
      trail.setAttribute(
        "viewBox",
        `0 0 ${window.innerWidth} ${window.innerHeight}`
      );
    };

    updateTrailViewBox();
    window.addEventListener("resize", updateTrailViewBox);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let currentX = mouseX;
    let currentY = mouseY;

    let previousX = mouseX;
    let previousY = mouseY;

    let targetRotation = 0;
    let currentRotation = 0;

    let isReturningHome = false;
    let idleTimer = null;
    let animationFrame = null;

    const trailPoints = [];
    const MAX_POINTS = 20;

    // Optional target: add data-kite-home to the logo's "i".
    const getHomeTarget = () =>
      document.querySelector("[data-kite-home]");

    const getHomePosition = () => {
      const target = getHomeTarget();

      if (!target) return null;

      const rect = target.getBoundingClientRect();

      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    };

    const clearTrail = () => {
      trailPoints.length = 0;
      trail.setAttribute("d", "");
    };

    const drawTrail = () => {
      if (trailPoints.length < 2) {
        trail.setAttribute("d", "");
        return;
      }

      const points = trailPoints.map((point, index) => {
        if (index === 0 || index === trailPoints.length - 1) {
          return point;
        }

        const previous = trailPoints[index - 1];
        const next = trailPoints[index + 1];

        const dx = next.x - previous.x;
        const dy = next.y - previous.y;
        const length = Math.sqrt(dx * dx + dy * dy) || 1;

        const offset = index % 2 === 0 ? 2 : -2;

        return {
          x: point.x + (-dy / length) * offset,
          y: point.y + (dx / length) * offset,
        };
      });

      let path = `M ${points[0].x} ${points[0].y}`;

      for (let i = 1; i < points.length; i++) {
        const previous = points[i - 1];
        const current = points[i];

        const middleX = (previous.x + current.x) / 2;
        const middleY = (previous.y + current.y) / 2;

        path += ` Q ${previous.x} ${previous.y} ${middleX} ${middleY}`;
      }

      const last = points[points.length - 1];
      path += ` L ${last.x} ${last.y}`;

      trail.setAttribute("d", path);
    };

    const addTrailPoint = (x, y) => {
      trailPoints.push({ x, y });

      if (trailPoints.length > MAX_POINTS) {
        trailPoints.shift();
      }

      drawTrail();
    };

   const returnHome = () => {
  const home = getHomePosition();

  if (!home) {
    cursor.style.opacity = "0";
    clearTrail();
    isReturningHome = false;
    return;
  }

  isReturningHome = true;

  mouseX = home.x;
  mouseY = home.y;

  // Always return to the same kite orientation.
  targetRotation = 0;

  clearTrail();
  cursor.classList.add("kite-cursor--home");
};
    const handleMouseMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      isReturningHome = false;

      cursor.style.opacity = "1";
      cursor.classList.remove("kite-cursor--home");

      const dx = mouseX - previousX;
      const dy = mouseY - previousY;

      if (Math.abs(dx) + Math.abs(dy) > 0.5) {
        targetRotation =
          Math.atan2(dy, dx) * (180 / Math.PI) + 45;
      }

      previousX = mouseX;
      previousY = mouseY;

      addTrailPoint(mouseX, mouseY);

      clearTimeout(idleTimer);

      idleTimer = setTimeout(() => {
        returnHome();
      }, 1400);
    };

    const handleMouseLeave = () => {
      clearTimeout(idleTimer);
      returnHome();
    };

    const animate = () => {
      const followSpeed = isReturningHome ? 0.055 : 0.16;

      currentX += (mouseX - currentX) * followSpeed;
      currentY += (mouseY - currentY) * followSpeed;

      currentRotation +=
        (targetRotation - currentRotation) * 0.12;

      cursor.style.transform =
        `translate3d(${currentX}px, ${currentY}px, 0) ` +
        `rotate(${currentRotation}deg)`;

      animationFrame = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    animationFrame = requestAnimationFrame(animate);

    return () => {
      clearTimeout(idleTimer);
      cancelAnimationFrame(animationFrame);

      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", updateTrailViewBox);
      document.removeEventListener("mouseleave", handleMouseLeave);

      document.body.classList.remove("kite-cursor-active");
    };
  }, []);

  return (
    <div className="kite-cursor-wrapper" aria-hidden="true">
      <svg
        ref={trailRef}
        className="kite-cursor-trail"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path />
      </svg>

      <div ref={cursorRef} className="kite-cursor">
        <img
          src={CURSOR_IMAGE}
          alt=""
          draggable="false"
        />
      </div>
    </div>
  );
}
