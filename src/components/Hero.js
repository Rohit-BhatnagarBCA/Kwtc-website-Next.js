
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import GridDistortion from "./GridDistortion";
import { site } from "@/data/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });

      intro
        .from(
          ".hero__line > span",
          { yPercent: 110, duration: 1.3, stagger: 0.12 },
          0.4
        )
        .from(
          ".hero__nav > *",
          { y: -20, opacity: 0, duration: 0.8, stagger: 0.08 },
          0.6
        )
        .from(
          ".hero__bottom > *",
          { y: 30, opacity: 0, duration: 1, stagger: 0.1 },
          1.2
        );

      gsap.to(".hero__bg", {
        scale: 1.15,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero__title", {
        yPercent: -25,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: root }
  );

  return (
    <section className="hero" ref={root}>
      {/* Background image fallback */}
      <div className="hero__bg">
        <img
          className="hero__fallback-image"
          src={site.heroImage}
          alt=""
          aria-hidden="true"
        />

        {/* Interactive image distortion */}
        <GridDistortion
          imageSrc={site.heroImage}
          grid={15}
          radius={0.18}
          strength={0.15}
          relaxation={0.96}
          mode="drag"
          softness={0}
          chroma={0}
          idle={0.3}
          clickRipple
          intro
        />
      </div>

      {/* Overlay */}
      <div className="hero__overlay" />

      {/* Navigation */}
      <nav className="hero__nav">
       <a href="#" className="hero__logo" data-kite-home>
  {site.brand}
</a>

        <ul className="hero__links">
          {site.nav.map((item) => (
            <li key={item.label}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Heading */}
      <h1 className="hero__title">
        {site.heroLines.map((line) => (
          <span className="hero__line" key={line}>
            <span>{line}</span>
          </span>
        ))}
      </h1>

      {/* Bottom content */}
      <div className="hero__bottom">
        <p className="hero__tag">{site.heroTag}</p>
        <p className="hero__story">{site.heroStory}</p>
        <p className="hero__scroll">{site.scrollHint} ↓</p>
      </div>
    </section>
  );
}
