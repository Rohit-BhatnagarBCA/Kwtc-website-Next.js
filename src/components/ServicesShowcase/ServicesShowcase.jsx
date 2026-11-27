
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import services from "./servicesData";
import "./ServicesShowcase.css";
import FlowingMenu from "../FlowingMenu/FlowingMenu";

// Register ScrollTrigger with GSAP.
gsap.registerPlugin(ScrollTrigger);

export default function ServicesShowcase() {
  const sectionRef = useRef(null);
  const previewRef = useRef(null);
  const previewImageRef = useRef(null);
  const previewLineRef = useRef(null);
  const modalRef = useRef(null);
  const modalImageRef = useRef(null);
  const modalContentRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [activeGallery, setActiveGallery] = useState(null);

  // Stores the thumbnail's original position so the modal can animate back.
  const originRectRef = useRef(null);

  // Store the current image's gallery position.
  const [galleryIndex, setGalleryIndex] = useState(0);

  // ------------------------------------------------------------
  // Hover preview
  // ------------------------------------------------------------

  const showPreview = (item, event) => {
    setPreview(item);

    const previewElement = previewRef.current;

    if (!previewElement) return;

    const width = 250;
    const height = 190;
    const offset = 24;

    // Keep the floating preview inside the browser viewport.
    let x = event.clientX + offset;
    let y = event.clientY + offset;

    if (x + width > window.innerWidth) {
      x = event.clientX - width - offset;
    }

    if (y + height > window.innerHeight) {
      y = window.innerHeight - height - 20;
    }

    x = Math.max(12, x);
    y = Math.max(12, y);

    gsap.killTweensOf(previewElement);

    gsap.set(previewElement, {
      left: x,
      top: y,
    });

    gsap.to(previewElement, {
      opacity: 1,
      scale: 1,
      duration: 0.35,
      ease: "power3.out",
    });

    if (previewLineRef.current) {
      gsap.fromTo(
        previewLineRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.45,
          ease: "power3.out",
        }
      );
    }
  };

  const movePreview = (event) => {
    const previewElement = previewRef.current;

    if (!previewElement || !preview) return;

    const width = 250;
    const height = 190;
    const offset = 24;

    let x = event.clientX + offset;
    let y = event.clientY + offset;

    if (x + width > window.innerWidth) {
      x = event.clientX - width - offset;
    }

    if (y + height > window.innerHeight) {
      y = window.innerHeight - height - 20;
    }

    gsap.to(previewElement, {
      left: Math.max(12, x),
      top: Math.max(12, y),
      duration: 0.2,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const hidePreview = () => {
    if (!previewRef.current) return;

    gsap.to(previewRef.current, {
      opacity: 0,
      scale: 0.92,
      duration: 0.25,
      ease: "power2.in",
    });
  };

  // ------------------------------------------------------------
  // Open expanded image gallery
  // ------------------------------------------------------------

  const openGallery = (
    service,
    item,
    event,
    fromHoverPreview = false
  ) => {
    event.preventDefault();

    // Use the floating preview as the animation source only on hover devices.
    // On touch devices, animate from the actual clicked button.
    const canUsePreview =
      fromHoverPreview &&
      window.matchMedia("(hover: hover)").matches &&
      previewRef.current &&
      Number(gsap.getProperty(previewRef.current, "opacity")) > 0.4;

    originRectRef.current = canUsePreview
      ? previewRef.current.getBoundingClientRect()
      : event.currentTarget.getBoundingClientRect();

    const gallery = service.gallery;

    // Match the clicked image by its URL path, ignoring query parameters.
    const clickedImageIndex = gallery.findIndex(
      (galleryItem) =>
        galleryItem.image.split("?")[0] === item.image.split("?")[0]
    );

    setGalleryIndex(clickedImageIndex >= 0 ? clickedImageIndex : 0);

    setActiveGallery({
      service,
      selectedImage: item,
    });

    hidePreview();
  };

  // ------------------------------------------------------------
  // Animate image inside the expanded gallery
  // ------------------------------------------------------------

  useEffect(() => {
    if (!activeGallery || !modalImageRef.current) return;

    gsap.fromTo(
      modalImageRef.current,
      { opacity: 0.3 },
      {
        opacity: 1,
        duration: 0.45,
        ease: "power2.out",
      }
    );
  }, [galleryIndex, activeGallery]);

  // ------------------------------------------------------------
  // Close expanded gallery
  // ------------------------------------------------------------

  const closeGallery = () => {
    const image = modalImageRef.current;
    const modal = modalRef.current;
    const sourceRect = originRectRef.current;

    if (!image || !sourceRect) {
      setActiveGallery(null);
      return;
    }

    const targetRect = image.getBoundingClientRect();

    const timeline = gsap.timeline({
      onComplete: () => {
        setActiveGallery(null);
        originRectRef.current = null;
      },
    });

    timeline.to(image, {
      x: sourceRect.left - targetRect.left,
      y: sourceRect.top - targetRect.top,
      scaleX: sourceRect.width / targetRect.width,
      scaleY: sourceRect.height / targetRect.height,
      duration: 0.65,
      ease: "power4.inOut",
    });

    timeline.to(
      modal,
      {
        backgroundColor: "rgba(11, 11, 15, 0)",
        duration: 0.55,
        ease: "power2.in",
      },
      0
    );
  };

  // ------------------------------------------------------------
  // Gallery navigation
  // ------------------------------------------------------------

  const changeGalleryImage = (direction) => {
    if (!activeGallery) return;

    const total = activeGallery.service.gallery.length;

    setGalleryIndex((current) => {
      return (current + direction + total) % total;
    });
  };

  // Animate image changes inside the expanded gallery.
  useEffect(() => {
    if (!activeGallery || !modalImageRef.current) return;

    gsap.fromTo(
      modalImageRef.current,
      {
        opacity: 0.3,
        scale: 1.025,
      },
      {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        ease: "power2.out",
      }
    );
  }, [galleryIndex, activeGallery]);

  // ------------------------------------------------------------
  // Keyboard support
  // ------------------------------------------------------------

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!activeGallery) return;

      if (event.key === "Escape") {
        closeGallery();
      }

      if (event.key === "ArrowRight") {
        changeGalleryImage(1);
      }

      if (event.key === "ArrowLeft") {
        changeGalleryImage(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeGallery, galleryIndex]);

  // ------------------------------------------------------------
  // Scroll reveal animations
  // ------------------------------------------------------------

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const ctx = gsap.context(() => {
      // Main section header reveal.
      const headerTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".services-header",
          start: "top 85%",
          once: true,
        },
      });

      headerTimeline
        .from(".services-header__top", {
          opacity: 0,
          y: 20,
          duration: 0.6,
          ease: "power3.out",
        })
        .from(
          ".services-heading",
          {
            opacity: 0,
            y: 45,
            duration: 0.9,
            ease: "power4.out",
          },
          "-=0.2"
        )
        .from(
          ".services-intro",
          {
            opacity: 0,
            y: 25,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.45"
        );

      // Reveal each service row independently.
      const serviceRows = gsap.utils.toArray(".service-row");

      serviceRows.forEach((row) => {
        const meta = row.querySelector(".service-row__meta");
        const title = row.querySelector(".service-row__title");
        const description = row.querySelector(
          ".service-row__description"
        );
        const links = row.querySelectorAll(".service-link");
        const sideNumber = row.querySelector(
          ".service-row__side-number"
        );
        const sideNote = row.querySelector(
          ".service-row__side-note"
        );
        const exploreButton = row.querySelector(
          ".service-row__explore"
        );
        const revealLine = row.querySelector(
          ".service-row__scroll-line"
        );

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: "top 82%",
            once: true,
          },
        });

        // Draw the horizontal divider first.
        if (revealLine) {
          timeline.from(revealLine, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.8,
            ease: "power3.inOut",
          });
        }

        // Reveal service metadata.
        if (meta) {
          timeline.from(
            meta,
            {
              opacity: 0,
              y: 18,
              duration: 0.45,
              ease: "power2.out",
            },
            "-=0.3"
          );
        }

        // Reveal the heading.
        if (title) {
          timeline.from(
            title,
            {
              opacity: 0,
              y: 45,
              duration: 0.75,
              ease: "power4.out",
            },
            "-=0.15"
          );
        }

        // Reveal the description.
        if (description) {
          timeline.from(
            description,
            {
              opacity: 0,
              y: 24,
              duration: 0.6,
              ease: "power3.out",
            },
            "-=0.4"
          );
        }

        // Reveal links in a staggered sequence.
        if (links.length) {
          timeline.from(
            links,
            {
              opacity: 0,
              y: 18,
              stagger: 0.09,
              duration: 0.45,
              ease: "power2.out",
            },
            "-=0.2"
          );
        }

        // Reveal the right editorial section.
        if (sideNumber) {
          timeline.from(
            sideNumber,
            {
              opacity: 0,
              y: 25,
              duration: 0.6,
              ease: "power3.out",
            },
            "-=0.25"
          );
        }

        if (sideNote) {
          timeline.from(
            sideNote,
            {
              opacity: 0,
              y: 20,
              duration: 0.55,
              ease: "power3.out",
            },
            "-=0.35"
          );
        }

        if (exploreButton) {
          timeline.from(
            exploreButton,
            {
              opacity: 0,
              y: 15,
              duration: 0.45,
              ease: "power2.out",
            },
            "-=0.25"
          );
        }
      });
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  // ------------------------------------------------------------
  // Cleanup
  // ------------------------------------------------------------

  useEffect(() => {
    return () => {
      gsap.killTweensOf([
        previewRef.current,
        previewImageRef.current,
        previewLineRef.current,
        modalImageRef.current,
        modalRef.current,
        modalContentRef.current,
      ]);
    };
  }, []);

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------



  return (
    
    <section
      className="services-showcase"
      ref={sectionRef}
      id="services"
    >
      {/* Section heading */}
      <header className="services-header">
        <div className="services-header__top">
          <span className="services-eyebrow">
            WHAT WE DO / CAPABILITIES
          </span>

          <span className="services-header__count">
            04 — EXPERTISE
          </span>
        </div>

        <h2 className="services-heading">
          Engineering <span> possibilities.</span>
         
        </h2>

        <p className="services-intro">
          We combine technology, engineering and intelligent
          thinking to build solutions for tomorrow.
        </p>
      </header>

      {/* Four alternating service sections */}
      <div className="services-list">
        {services.map((service, serviceIndex) => (
          <article
            className={`service-row ${
              serviceIndex % 2 !== 0
                ? "service-row--reverse"
                : ""
            }`}
            key={service.id}
          >
            {/* Scroll reveal divider */}
            <span
              className="service-row__scroll-line"
              aria-hidden="true"
            />

            <div className="service-row__main">
              <div className="service-row__meta">
                <span>{service.eyebrow}</span>
                <span>{service.number}</span>
              </div>

              <h3 className="service-row__title">
                {service.title}
              </h3>

              <p className="service-row__description">
                {service.description}
              </p>

              <div className="service-row__links">
                {service.keywords.map((item, itemIndex) => (
                  <button
                    className="service-link"
                    key={item.label}
                    type="button"
                    onMouseEnter={(event) =>
                      showPreview(item, event)
                    }
                    onMouseMove={movePreview}
                    onMouseLeave={hidePreview}
                    onFocus={(event) => {
                      const rect =
                        event.currentTarget.getBoundingClientRect();

                      showPreview(item, {
                        clientX: rect.left + rect.width / 2,
                        clientY: rect.top + rect.height / 2,
                      });
                    }}
                    onBlur={hidePreview}
                    onClick={(event) =>
                      openGallery(service, item, event, true)
                    }
                  >
                    <span className="service-link__number">
                      {String(itemIndex + 1).padStart(2, "0")}
                    </span>

                    <span className="service-link__text">
                      {item.label}
                    </span>

                    <span className="service-link__arrow">
                      ↗
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Alternating editorial side */}
            <div className="service-row__side">
              <span className="service-row__side-number">
                {service.number}
              </span>

              <p className="service-row__side-note">
                {service.sideNote}
              </p>

              <button
                className="service-row__explore"
                type="button"
                onClick={(event) =>
                  openGallery(
                    service,
                    service.gallery[0],
                    event
                  )
                }
              >
                EXPLORE SERVICE
                <span>↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Shared floating image preview */}
      <div
        className="service-preview"
        ref={previewRef}
        aria-hidden="true"
      >
        {preview && (
          <>
            <div className="service-preview__frame">
              <img
                src={preview.image}
                alt=""
                ref={previewImageRef}
              />
            </div>

            <div
              className="service-preview__line"
              ref={previewLineRef}
            />

            <div className="service-preview__caption">
              <span>IMAGE PREVIEW</span>
              <span>↗</span>
            </div>
          </>
        )}
      </div>

      {/* Expanded gallery overlay */}
      {activeGallery && (
        <div
          className="service-gallery"
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeGallery.service.title} gallery`}
          onClick={(event) => {
            if (event.target === modalRef.current) {
              closeGallery();
            }
          }}
        >
          <div className="service-gallery__top">
            <span className="service-gallery__brand">
              CAPABILITIES / {activeGallery.service.number}
            </span>

            <button
              type="button"
              className="service-gallery__close"
              onClick={closeGallery}
              aria-label="Close gallery"
            >
              CLOSE <span>×</span>
            </button>
          </div>

          <div className="service-gallery__body">
            <div className="service-gallery__visual">
              <img
                ref={modalImageRef}
                src={
                  activeGallery.service.gallery[galleryIndex].image
                }
                alt={
                  activeGallery.service.gallery[galleryIndex].title
                }
                key={galleryIndex}
              />

              <div className="service-gallery__image-label">
                <span>
                  VISUAL / {activeGallery.service.number}
                </span>

                <span>
                  {String(galleryIndex + 1).padStart(2, "0")} —{" "}
                  {String(
                    activeGallery.service.gallery.length
                  ).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div
              className="service-gallery__content"
              ref={modalContentRef}
            >
              <span className="service-gallery__eyebrow">
                {activeGallery.service.eyebrow}
              </span>

              <h2>{activeGallery.service.title}</h2>

              <p>
                {activeGallery.selectedImage.description ||
                  activeGallery.service.description}
              </p>

              <div className="service-gallery__selected">
                <span>NOW EXPLORING</span>

                <strong>
                  {activeGallery.service.gallery[galleryIndex].title}
                </strong>
              </div>

              <div className="service-gallery__controls">
                <button
                  type="button"
                  onClick={() => changeGalleryImage(-1)}
                  aria-label="Previous image"
                >
                  ←
                </button>

                <button
                  type="button"
                  onClick={() => changeGalleryImage(1)}
                  aria-label="Next image"
                >
                  →
                </button>
              </div>

              <div className="service-gallery__thumbnails">
                {activeGallery.service.gallery.map(
                  (galleryItem, index) => (
                    <button
                      type="button"
                      key={galleryItem.title}
                      className={
                        index === galleryIndex
                          ? "is-active"
                          : ""
                      }
                      onClick={() => setGalleryIndex(index)}
                      aria-label={`View ${galleryItem.title}`}
                    >
                      <img
                        src={galleryItem.image}
                        alt=""
                      />
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="service-gallery__bottom">
            <span>INTERACTIVE EXPERIENCE</span>
            <span>ESC — CLOSE</span>
          </div>
        </div>
      )}
    </section>
  );
}
