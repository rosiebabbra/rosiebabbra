import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { trackEvent } from "../analytics";
import credits from "../data/credits.json";

const images = require.context("../../public/img/portfolio", true);
// Small versions for the grid, made by "yarn thumbs"
const thumbs = require.context("../thumbs", true, /\.jpg$/);

// These come first, in this order. Every other photo follows, shuffled.
const FEATURED = [
  "./IMG_1856.jpg",
  "./IMG_4627.jpg",
  "./IMG_5251.jpg",
  "./B55709A7-FA62-429B-A2BD-67D17E5B8DEC.jpg",
];

const toUrl = (context, key) => {
  const importedImage = context(key);
  return importedImage.default ? importedImage.default : importedImage;
};
const toPhoto = (key) => {
  const full = toUrl(images, key);
  const thumbKey = `${key}.jpg`;
  // A photo without a thumbnail yet still shows, using the full file
  const thumb = thumbs.keys().includes(thumbKey) ? toUrl(thumbs, thumbKey) : full;
  // The file name, so reports show which photo was viewed
  const name = key.replace("./", "");
  // Photo credits from src/data/credits.json, or null when none are listed yet
  return { full, thumb, name, credits: credits[name] || null };
};
const featuredImages = FEATURED.filter((key) => images.keys().includes(key)).map(toPhoto);
const otherImages = images.keys().filter((key) => !FEATURED.includes(key)).map(toPhoto);

const MIN_SWIPE_PX = 40;

// Turns "@handle" in a credit line into a link to that Instagram profile
const HANDLE = /(@[\w.]+)/;
const withLinks = (line) =>
  // Splitting on a capture group puts every handle at an odd position
  line.split(HANDLE).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={`https://www.instagram.com/${part.slice(1)}/`} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      part
    )
  );

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const Gallery = () => {
  const photos = useMemo(() => [...featuredImages, ...shuffle(otherImages)], []);
  // Which photo is open large over the page, or null when none is
  const [openIndex, setOpenIndex] = useState(null);
  const dialogRef = useRef(null);
  const touchStartRef = useRef(null);

  const count = photos.length;
  const isOpen = openIndex !== null;

  // step is 1 for the next photo, -1 for the previous one
  const showPhoto = useCallback(
    (step) => setOpenIndex((prev) => (prev + step + count) % count),
    [count]
  );

  // Closing the dialog (button, Escape or outside click) clears openIndex through onClose
  const close = () => dialogRef.current.close();

  useEffect(() => {
    if (!isOpen) return;

    dialogRef.current.showModal();
    // Start on the viewer itself, so no button is outlined until Tab is pressed
    dialogRef.current.focus();

    const handleKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === "ArrowRight") showPhoto(1);
      if (e.key === "ArrowLeft") showPhoto(-1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, showPhoto]);

  // Counts every photo seen large, whether clicked, swiped or stepped to
  useEffect(() => {
    if (openIndex === null) return;
    trackEvent("photo_view", { photo_name: photos[openIndex].name });
  }, [openIndex, photos]);

  // Preload the photos on either side to reduce flicker
  useEffect(() => {
    if (openIndex === null) return;

    [1, -1].forEach((step) => {
      const img = new Image();
      img.src = photos[(openIndex + step + count) % count].full;
    });
  }, [openIndex, photos, count]);

  const handleTouchStart = (e) => {
    // Ignore pinch-zoom and other multi-finger gestures
    touchStartRef.current =
      e.touches.length === 1
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
        : null;
  };

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < MIN_SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    showPhoto(dx < 0 ? 1 : -1);
  };

  if (!count) return null;

  return (
    <div id="gallery" className="container">
      <div className="photo-grid">
        {photos.map((photo, index) => (
          <button
            key={photo.full}
            type="button"
            aria-label={`Open photo ${index + 1}`}
            onClick={() => setOpenIndex(index)}
          >
            <img src={photo.thumb} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        tabIndex={-1}
        aria-label="Photo viewer"
        onClose={() => setOpenIndex(null)}
        onClick={(e) => e.target === e.currentTarget && close()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => (touchStartRef.current = null)}
      >
        {isOpen && (
          <div className="lightbox-content" key={openIndex}>
            <img
              src={photos[openIndex].full}
              alt={`Makeup by Rosie Babbra, ${openIndex + 1} of ${count}`}
              draggable={false}
            />
            {photos[openIndex].credits && (
              <aside className="lightbox-credits" aria-label="Photo credits">
                {photos[openIndex].credits.map((line) => {
                  // "Role: names" lines get a label, other lines (a film or magazine) are a title
                  const match = line.match(/^([^:]+):\s*(.*)$/);
                  return match ? (
                    <p key={line} className="credit">
                      <span className="credit-role">{match[1]}</span>
                      <span className="credit-name">{withLinks(match[2])}</span>
                    </p>
                  ) : (
                    <p key={line} className="credit-title">{line}</p>
                  );
                })}
              </aside>
            )}
          </div>
        )}
        <button type="button" className="lightbox-close" aria-label="Close" onClick={close}>
          <FiX aria-hidden="true" />
        </button>
        <button type="button" className="lightbox-prev" aria-label="Previous photo" onClick={() => showPhoto(-1)}>
          <FiChevronLeft aria-hidden="true" />
        </button>
        <button type="button" className="lightbox-next" aria-label="Next photo" onClick={() => showPhoto(1)}>
          <FiChevronRight aria-hidden="true" />
        </button>
      </dialog>
    </div>
  );
};
