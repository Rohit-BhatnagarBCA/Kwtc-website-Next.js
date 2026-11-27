"use client";

import { useEffect, useRef, useState } from "react";
import "./FlowingMenu.css";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function FlowingMenu({
  items = [],
  speed = 60,
  direction = "left",
  followCursor = 0.4,
  duration = 0.5,
  stretch = 0.6,
  magnet = 0.25,
  bandInset = 0,
  bandRadius = 0,
  carryContent = false,
  textColor = "#ffffff",
  bgColor = "#120F17",
  marqueeBgColor = "#ffffff",
  marqueeTextColor = "#120F17",
  borderColor = "rgba(255,255,255,0.14)",
  dividers = true,
  dimInactive = false,
  align = "center",
  showIndex = false,
  showArrow = false,
  imageShape = "pill",
  intro = true,
  activeIndex,
  onItemClick,
  ariaLabel = "Menu",
  className = "",
  style = {},
}) {
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const rowRefs = useRef([]);
  const bandRef = useRef(null);
  const bandTrackRef = useRef(null);
  const animationRef = useRef(0);
  const lastTimeRef = useRef(0);
  const cursorRef = useRef({ x: 0, y: null, velocity: 0, time: 0 });
  const activeRef = useRef(-1);
  const bandPositionRef = useRef({ top: 0, bottom: 0 });
  const targetRef = useRef({ top: 0, bottom: 0 });
  const marqueeXRef = useRef(0);
  const marqueeWidthRef = useRef(0);
  const introTimersRef = useRef([]);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [copies, setCopies] = useState(3);
  const [introFinished, setIntroFinished] = useState(!intro);

  const reducedMotion = prefersReducedMotion();
  const currentIndex =
    typeof activeIndex === "number" ? activeIndex : hoveredIndex;

  const safeDirection = ["left", "right", "alternate"].includes(direction)
    ? direction
    : "left";

  const settings = {
    speed: Math.max(0, speed),
    followCursor: clamp(followCursor, 0, 1),
    duration: Math.max(0.1, duration),
    stretch: clamp(stretch, 0, 1),
    magnet: clamp(magnet, 0, 1),
    bandInset: Math.max(0, bandInset),
    bandRadius: Math.max(0, bandRadius),
  };

  // Measure the menu and create enough marquee copies to avoid empty space.
  useEffect(() => {
    const measure = () => {
      const list = listRef.current;
      const track = bandTrackRef.current;

      if (!list || !track) return;

      const firstPart = track.querySelector(".flowing-menu__part");
      const partWidth = firstPart?.getBoundingClientRect().width || 0;
      const listWidth = list.getBoundingClientRect().width;

      if (partWidth > 0) {
        marqueeWidthRef.current = partWidth;
        setCopies(Math.max(3, Math.ceil(listWidth / partWidth) + 2));
      }

      const rows = rowRefs.current;
      const activeRow = rows[currentIndex];

      if (activeRow && activeIndex !== undefined) {
        const listRect = list.getBoundingClientRect();
        const rowRect = activeRow.getBoundingClientRect();

        targetRef.current = {
          top: rowRect.top - listRect.top + settings.bandInset,
          bottom:
            rowRect.bottom -
            listRect.top -
            settings.bandInset,
        };
      }
    };

    measure();

    const observer = new ResizeObserver(measure);

    if (rootRef.current) observer.observe(rootRef.current);
    if (listRef.current) observer.observe(listRef.current);

    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items, currentIndex, activeIndex, settings.bandInset]);

  // Animate the menu intro without relying on a third-party animation library.
  useEffect(() => {
    if (!intro || reducedMotion) {
      setIntroFinished(true);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const introNodes = root.querySelectorAll("[data-flow-intro]");

    introNodes.forEach((node, index) => {
      node.animate(
        [
          { opacity: 0, transform: "translateY(35px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 750,
          delay: index * 65,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "both",
        }
      );
    });

    const timer = window.setTimeout(() => setIntroFinished(true), 1100);

    return () => window.clearTimeout(timer);
  }, [intro, reducedMotion]);

  // Stop all animation work when the component unmounts.
  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationRef.current);
      introTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const stopAnimation = () => {
    cancelAnimationFrame(animationRef.current);
    animationRef.current = 0;
  };

  const startAnimation = () => {
    if (animationRef.current || reducedMotion) return;
    lastTimeRef.current = performance.now();
    animationRef.current = requestAnimationFrame(animate);
  };

  // Spring animation for the hover band and smooth marquee movement.
  const animate = (now) => {
    animationRef.current = 0;

    const elapsed = clamp(
      (now - lastTimeRef.current) / 1000,
      0,
      1 / 20
    );

    lastTimeRef.current = now;

    const band = bandRef.current;
    const list = listRef.current;

    if (!band || !list) return;

    const current = bandPositionRef.current;
    const target = targetRef.current;

    const springStrength = 1 / settings.duration;
    const springFactor = 1 - Math.exp(-elapsed * springStrength * 8);

    current.top += (target.top - current.top) * springFactor;
    current.bottom += (target.bottom - current.bottom) * springFactor;

    const height = list.clientHeight;
    const inset = settings.bandInset;
    const radius = settings.bandRadius;

    band.style.clipPath = `inset(${Math.max(
      0,
      current.top
    )}px ${inset}px ${Math.max(
      0,
      height - current.bottom
    )}px ${inset}px round ${radius}px)`;

    const cursor = cursorRef.current;
    const velocityPush = clamp(
      cursor.velocity * settings.followCursor * 0.0003,
      -5,
      5
    );

    const active = activeRef.current;
    const activeItem = items[active];

    const shouldMoveMarquee = active >= 0 && activeItem;

    if (shouldMoveMarquee && bandTrackRef.current) {
      const directionMultiplier =
        safeDirection === "right"
          ? 1
          : safeDirection === "alternate"
            ? active % 2 === 0
              ? -1
              : 1
            : -1;

      marqueeXRef.current +=
        (settings.speed * directionMultiplier + velocityPush) * elapsed;

      const width = marqueeWidthRef.current || 1;

      marqueeXRef.current =
        ((marqueeXRef.current % width) + width) % width;

      bandTrackRef.current.style.transform = `translate3d(${-marqueeXRef.current}px,0,0)`;
    }

    const settled =
      Math.abs(target.top - current.top) < 0.2 &&
      Math.abs(target.bottom - current.bottom) < 0.2;

    if (settled && active < 0) {
      band.style.opacity = "0";
      stopAnimation();
      return;
    }

    band.style.opacity = active >= 0 ? "1" : "0";

    animationRef.current = requestAnimationFrame(animate);
  };

  const activateItem = (index, from = "center") => {
    const row = rowRefs.current[index];
    const list = listRef.current;

    if (!row || !list) return;

    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();

    const top = rowRect.top - listRect.top;
    const bottom = rowRect.bottom - listRect.top;
    const height = rowRect.height;

    if (activeRef.current === -1) {
      const start =
        from === "top"
          ? top
          : from === "bottom"
            ? bottom
            : top + height / 2;

      bandPositionRef.current = {
        top: start,
        bottom: start,
      };
    }

    targetRef.current = {
      top: top + settings.bandInset,
      bottom: bottom - settings.bandInset,
    };

    activeRef.current = index;
    setHoveredIndex(index);

    startAnimation();
  };

  const releaseBand = () => {
    activeRef.current = -1;
    setHoveredIndex(-1);

    const current = bandPositionRef.current;
    const middle = (current.top + current.bottom) / 2;

    targetRef.current = {
      top: middle,
      bottom: middle,
    };

    startAnimation();
  };

  const handlePointerMove = (event) => {
    if (event.pointerType === "touch") return;

    const now = performance.now();
    const cursor = cursorRef.current;
    const delta = now - cursor.time;

    if (delta > 0 && delta < 100) {
      const instantVelocity = (event.clientX - cursor.x) / delta;
      cursor.velocity += (instantVelocity - cursor.velocity) * 0.25;
    }

    cursor.x = event.clientX;
    cursor.time = now;

    const list = listRef.current;
    if (!list) return;

    const listRect = list.getBoundingClientRect();
    const localY = event.clientY - listRect.top;

    cursor.y = localY;

    const index = rowRefs.current.findIndex((row) => {
      if (!row) return false;

      const rect = row.getBoundingClientRect();
      const top = rect.top - listRect.top;
      const bottom = rect.bottom - listRect.top;

      return localY >= top && localY <= bottom;
    });

    if (index >= 0 && index !== activeRef.current) {
      const row = rowRefs.current[index];
      const rowRect = row.getBoundingClientRect();
      const relativeY = event.clientY - rowRect.top;

      activateItem(index, relativeY < rowRect.height / 2 ? "top" : "bottom");
    }
  };

  const handlePointerLeave = () => {
    releaseBand();
  };

  const handleItemClick = (event, item, index) => {
    onItemClick?.(item, index, event);
  };

  const getItemClass = (index) => {
    const classes = ["flowing-menu__item"];

    if (index === currentIndex) classes.push("is-active");
    if (dimInactive && currentIndex >= 0 && index !== currentIndex) {
      classes.push("is-dimmed");
    }

    return classes.join(" ");
  };

  return (
    <nav
      ref={rootRef}
      className={`flowing-menu ${className}`}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        "--flowing-menu-border": borderColor,
        "--flowing-menu-marquee-bg": marqueeBgColor,
        "--flowing-menu-marquee-color": marqueeTextColor,
        "--flowing-menu-band-inset": `${settings.bandInset}px`,
        "--flowing-menu-band-radius": `${settings.bandRadius}px`,
        ...style,
      }}
      aria-label={ariaLabel}
      data-align={align}
      data-image-shape={imageShape}
      data-carry-content={carryContent}
      data-intro-finished={introFinished}
    >
      <ul
        ref={listRef}
        className="flowing-menu__list"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {items.map((item, index) => {
          const isActive = index === currentIndex;
          const isLink = Boolean(item.link);

          const content = (
            <>
              <span className="flowing-menu__index" data-flow-intro>
                {showIndex ? String(index + 1).padStart(2, "0") : ""}
              </span>

              <span className="flowing-menu__label">
                <span className="flowing-menu__label-text" data-flow-intro>
                  {item.text}
                </span>

                {isActive && (
                  <span className="flowing-menu__dot" aria-hidden="true" />
                )}
              </span>

              <span className="flowing-menu__end" data-flow-intro>
                {item.meta && (
                  <span className="flowing-menu__meta">{item.meta}</span>
                )}

                {showArrow && (
                  <span className="flowing-menu__arrow" aria-hidden="true">
                    ↗
                  </span>
                )}
              </span>
            </>
          );

          return (
            <li
              key={`${item.text}-${index}`}
              ref={(node) => {
                rowRefs.current[index] = node;
              }}
              className={getItemClass(index)}
            >
              {dividers && index > 0 && (
                <span className="flowing-menu__divider" aria-hidden="true" />
              )}

              {isLink ? (
                <a
                  className="flowing-menu__link"
                  href={item.link}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) =>
                    handleItemClick(event, item, index)
                  }
                  onFocus={() => activateItem(index)}
                  onBlur={releaseBand}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  className="flowing-menu__link"
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) =>
                    handleItemClick(event, item, index)
                  }
                  onFocus={() => activateItem(index)}
                  onBlur={releaseBand}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {/* A shared marquee layer keeps the hover animation lightweight. */}
      <div
        ref={bandRef}
        className="flowing-menu__band"
        aria-hidden="true"
      >
        <div
          ref={bandTrackRef}
          className="flowing-menu__track"
        >
          {Array.from({ length: copies }, (_, copyIndex) => {
            const item = items[currentIndex] || items[0];

            if (!item) return null;

            return (
              <div
                className="flowing-menu__part"
                key={copyIndex}
              >
                <span className="flowing-menu__part-text">
                  {item.marquee || item.text}
                </span>

                {item.image && (
                  <span
                    className="flowing-menu__image"
                    style={{ backgroundImage: `url("${item.image}")` }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
