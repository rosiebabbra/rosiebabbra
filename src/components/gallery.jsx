import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay } from "react-icons/fi";

const images = require.context("../../public/img/portfolio", true);

// These open the slideshow, in this order. Every other photo follows, shuffled.
const FEATURED = [
  "./IMG_1856.jpg",
  "./IMG_4627.jpg",
  "./IMG_5251.jpg",
  "./B55709A7-FA62-429B-A2BD-67D17E5B8DEC.jpg",
];

const toUrl = (key) => {
  const importedImage = images(key);
  return importedImage.default ? importedImage.default : importedImage;
};
const featuredImages = FEATURED.filter((key) => images.keys().includes(key)).map(toUrl);
const otherImages = images.keys().filter((key) => !FEATURED.includes(key)).map(toUrl);

const DISPLAY_MS = 3000;
const FADE_OUT_MS = 400;
const MIN_SWIPE_PX = 40;

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const Gallery = () => {
  const orderedImageList = useMemo(
    () => [...featuredImages, ...shuffle(otherImages)],
    []
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const touchStartRef = useRef(null);

  const count = orderedImageList.length;

  // step is 1 for the next photo, -1 for the previous one
  const showPhoto = useCallback(
    (step) => {
      setCurrentIndex((prev) => (prev + step + count) % count);
      setIsTransitioning(false);
    },
    [count]
  );

  const togglePlaying = () => {
    setIsPlaying((prev) => !prev);
    setIsTransitioning(false);
  };

  // Left and right arrow keys, except while someone is filling in the form
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest?.("input, textarea, select")) return;
      if (e.key === "ArrowRight") showPhoto(1);
      if (e.key === "ArrowLeft") showPhoto(-1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPhoto]);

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
    // Mostly vertical movement is scrolling, not a swipe
    if (Math.abs(dx) < MIN_SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    showPhoto(dx < 0 ? 1 : -1);
  };

  // Auto-advance. Restarts whenever the photo changes, so a photo picked with
  // the buttons also gets its full display time.
  useEffect(() => {
    if (!isPlaying || count < 2) return;

    const fadeTimeout = window.setTimeout(
      () => setIsTransitioning(true),
      DISPLAY_MS
    );
    const nextTimeout = window.setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
      setIsTransitioning(false);
    }, DISPLAY_MS + FADE_OUT_MS);

    return () => {
      window.clearTimeout(fadeTimeout);
      window.clearTimeout(nextTimeout);
    };
  }, [currentIndex, isPlaying, count]);

  // Preload the photos on either side to reduce flicker
  useEffect(() => {
    if (!count) return;

    [1, -1].forEach((step) => {
      const img = new Image();
      img.src = orderedImageList[(currentIndex + step + count) % count];
    });
  }, [currentIndex, orderedImageList, count]);

  if (!count) return null;

  return (
    <div id="gallery" className="image-gallery">
      <div
        className="image-container"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => (touchStartRef.current = null)}
      >
        <img
          key={currentIndex}
          src={orderedImageList[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className={`image ${isTransitioning ? "fade-out" : "fade-in"}`}
          draggable={false}
        />
      </div>
      <div className="gallery-controls">
        <button type="button" aria-label="Previous photo" onClick={() => showPhoto(-1)}>
          <FiChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
          onClick={togglePlaying}
        >
          {isPlaying ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
        </button>
        <button type="button" aria-label="Next photo" onClick={() => showPhoto(1)}>
          <FiChevronRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
