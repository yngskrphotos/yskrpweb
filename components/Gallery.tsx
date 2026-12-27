"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { imageSize } from "@/lib/content";
import type { Photo } from "@/lib/content";
import WatermarkedImage from "./WatermarkedImage";

export default function Gallery({
  photos,
  categories,
  filters = true,
}: {
  photos: Photo[];
  categories: string[];
  filters?: boolean;
}) {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);
  const [dir, setDir] = useState<"" | "n" | "p">("");

  const cats = categories.filter((category) =>
    photos.some(
      (photo) =>
        photo.category.trim().toLowerCase() ===
        category.trim().toLowerCase()
    )
  );

  const list = photos.filter(
    (photo) =>
      cat === "All" ||
      photo.category.trim().toLowerCase() ===
        cat.trim().toLowerCase()
  );

  const current = open !== null ? list[open] : null;

  const close = () => {
    if (closing) return;

    setClosing(true);

    setTimeout(() => {
      setOpen(null);
      setClosing(false);
      setDir("");
    }, 240);
  };

  const previous = () => {
    if (!list.length || closing) return;

    setDir("p");

    setOpen(
      (current) =>
        ((current ?? 0) - 1 + list.length) % list.length
    );
  };

  const next = () => {
    if (!list.length || closing) return;

    setDir("n");

    setOpen(
      (current) => ((current ?? 0) + 1) % list.length
    );
  };

  // Paper landing animation

  useEffect(() => {
    const elements = document.querySelectorAll("[data-paper]");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("in");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [cat, photos]);

  // Keyboard navigation

  useEffect(() => {
    if (open === null) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }

      if (event.key === "ArrowRight") {
        next();
      }

      if (event.key === "ArrowLeft") {
        previous();
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, list.length, closing]);

  // Lock background scrolling

  const viewerOpen = Boolean(current);

  useEffect(() => {
    if (!viewerOpen) return;

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [viewerOpen]);

  return (
    <div>
      {filters && (
        <div
          role="group"
          aria-label="Filter by category"
          className="my-8 flex flex-wrap gap-2.5"
        >
          {["All", ...cats].map((category) => (
            <button
              type="button"
              key={category}
              aria-pressed={cat === category}
              onClick={() => {
                setOpen(null);
                setCat(category);
              }}
              className={`border-2 border-ink px-4 py-2 font-semibold ${
                cat === category
                  ? "bg-ink text-paper"
                  : ""
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {list.length === 0 && (
        <p className="text-mute">
          No photographs in this category yet.
        </p>
      )}

      {/* Printed photograph gallery */}

      <div
        key={cat}
        className="columns-1 gap-4 sm:columns-2 lg:columns-3"
      >
        {list.map((photo, i) => (
          <button
            type="button"
            key={`${photo.src}-${i}`}
            onClick={() => {
              setDir("");
              setOpen(i);
            }}
            onContextMenu={(event) => event.preventDefault()}
            aria-label={`Open ${photo.title}`}
            data-paper
            style={
              {
                "--r": `${[-3, 2, -1.5][i % 3]}deg`,
                animationDelay: `${(i % 3) * 90}ms`,
              } as React.CSSProperties
            }
            className="paper torn mb-4 block w-full cursor-zoom-in text-left"
          >
            <WatermarkedImage
              src={imageSize(photo.src, 800)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              wrapperClassName="relative w-full"
              className="block h-auto w-full object-contain"
            />

            <span className="photo-caption block pt-1 text-sm text-mute">
              {photo.title}
            </span>
          </button>
        ))}
      </div>

      {/* Full-screen photograph viewer */}

      {current &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Photograph viewer"
            className="photo-viewer fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black p-5 text-white"
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                close();
              }
            }}
          >
            {/* Close */}

            <button
              type="button"
              className="absolute right-4 top-4 z-30 bg-white px-4 py-3 font-semibold text-black"
              onClick={close}
              autoFocus
            >
              Close
            </button>

            {/* Previous */}

            <button
              type="button"
              aria-label="Previous photograph"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 bg-white px-3 py-3 font-semibold text-black sm:px-4"
              onClick={previous}
            >
              Prev
            </button>

            {/* Next */}

            <button
              type="button"
              aria-label="Next photograph"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 bg-white px-3 py-3 font-semibold text-black sm:px-4"
              onClick={next}
            >
              Next
            </button>

            {/* Full-size photograph with watermark */}

            <WatermarkedImage
              key={current.src}
              src={imageSize(current.src, 2000)}
              alt={current.alt}
              width={current.width}
              height={current.height}
              wrapperClassName={`relative z-0 w-fit max-w-[92vw] min-h-0 ${
                closing
                  ? "lb-out"
                  : dir === "n"
                    ? "slide-n"
                    : dir === "p"
                      ? "slide-p"
                      : "lb-in"
              }`}
              className="block max-h-[74dvh] w-auto max-w-[92vw] object-contain"
            />

            {/* Photograph information */}

            <p className="relative z-10 mt-4 max-w-prose text-center text-sm sm:text-base">
              {current.title}
              {current.description && `. ${current.description}`}
            </p>

            <p className="mt-2 text-sm text-white/60">
              {(open ?? 0) + 1} / {list.length}
            </p>
          </div>,
          document.body
        )}
    </div>
  );
}
