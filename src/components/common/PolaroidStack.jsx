import { useCallback, useEffect, useRef, useState } from "react";

const polaroidImages = [
  { fileName: "liberty.png", alt: "Liberty Polaroid" },
  { fileName: "airport.png", alt: "Airport Polaroid" },
  { fileName: "bull.png", alt: "Bull Polaroid" },
  { fileName: "nyc.png", alt: "New York City Polaroid" },
  { fileName: "rutgers.png", alt: "Rutgers Polaroid" },
  { fileName: "shi.png", alt: "Shi Polaroid" },
  { fileName: "snowny.png", alt: "Snowy New York Polaroid" },
].map((image) => ({
  ...image,
  src: `/polaroid_films/${image.fileName}`,
}));

const flipDuration = 600;
const autoFlipInterval = 3500;

export function PolaroidStack() {
  const [order, setOrder] = useState(polaroidImages);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const flipTimeoutRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);

    updateMotionPreference();
    mediaQuery.addEventListener?.("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", updateMotionPreference);
  }, []);

  const advance = useCallback(() => {
    if (isFlipping) return;

    setIsFlipping(true);
    const duration = reducedMotion ? 0 : flipDuration;
    flipTimeoutRef.current = window.setTimeout(() => {
      setOrder((currentOrder) => [
        ...currentOrder.slice(1),
        currentOrder[0],
      ]);
      setIsFlipping(false);
    }, duration);
  }, [isFlipping, reducedMotion]);

  useEffect(() => {
    if (isPaused || isFlipping) return undefined;

    const interval = window.setTimeout(advance, autoFlipInterval);
    return () => window.clearTimeout(interval);
  }, [advance, isFlipping, isPaused, order]);

  useEffect(
    () => () => window.clearTimeout(flipTimeoutRef.current),
    []
  );

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      advance();
    }
  };

  return (
    <div
      className="polaroid-stack-shell"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="polaroid-stack" aria-label="Interactive Polaroid photo stack">
        {order.map((image, index) => {
          const isTop = index === 0;

          return (
            <button
              className={`polaroid-card${isTop ? " polaroid-card--top" : ""}${
                isTop && isFlipping ? " polaroid-card--flipping" : ""
              }${reducedMotion ? " polaroid-card--reduced-motion" : ""}`}
              key={image.src}
              type="button"
              tabIndex={isTop ? 0 : -1}
              aria-label={`${image.alt}. Flip to the next photo`}
              onClick={isTop ? advance : undefined}
              onKeyDown={isTop ? handleKeyDown : undefined}
              style={{ "--stack-index": index }}
            >
              <img
                src={image.src}
                alt={image.alt}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </button>
          );
        })}
      </div>
      <span className="polaroid-stack-hint" aria-hidden="true">
        <span>flip through</span>
        <span className="polaroid-stack-arrow" />
      </span>
    </div>
  );
}
