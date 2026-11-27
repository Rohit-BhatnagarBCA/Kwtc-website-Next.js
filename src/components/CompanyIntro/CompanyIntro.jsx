
"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./CompanyIntro.css";

gsap.registerPlugin(ScrollTrigger);

export default function CompanyIntro() {
  const sectionRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const text = textRef.current;

    if (!section || !text) return;

    const ctx = gsap.context(() => {
      const words = text.querySelectorAll(".company-intro__word");
      const links = text.querySelectorAll(".company-intro__link");

      gsap.fromTo(
        words,
        {
          opacity: 0.15,
          y: 18,
          filter: "blur(3px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          stagger: 0.018,
          duration: 0.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "bottom 65%",
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        links,
        {
          backgroundSize: "0% 2px",
        },
        {
          backgroundSize: "100% 2px",
          stagger: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            end: "bottom 55%",
            scrub: 1,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const renderWords = (text) =>
    text.split(" ").map((word, index) => (
      <span className="company-intro__word" key={index}>
        {word}{" "}
      </span>
    ));

  return (
    <section className="company-intro" ref={sectionRef}>
      <div className="company-intro__inner">
        <div className="company-intro__label">
          <span className="company-intro__dot" />
          WHO WE ARE
        </div>

        <p className="company-intro__text" ref={textRef}>
          We are a{" "}
          <a href="#services" className="company-intro__link">
            {renderWords("creative engineering studio")}
          </a>{" "}
          building digital experiences where design, technology, and motion come
          together. We turn{" "}
          <a href="#work" className="company-intro__link">
            {renderWords("ambitious ideas")}
          </a>{" "}
          into meaningful digital products, combining thoughtful design with
          modern engineering to create experiences that feel intuitive,
          distinctive, and built to last. We believe great digital work is not
          just about how it looks, but how it{" "}
          <a href="#contact" className="company-intro__link">
            {renderWords("works, feels, and connects")}
          </a>{" "}
          with people.
        </p>
      </div>
    </section>
  );
}
