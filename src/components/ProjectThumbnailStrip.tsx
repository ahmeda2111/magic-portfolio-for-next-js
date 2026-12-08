"use client";

import { IconButton } from "@/once-ui/components";
import { useRef, useEffect, useState } from "react";

const THUMB_SIZE = 60;
const GAP = 6;
const MAX_TILT_DISTANCE = 3;
const MAX_TILT_ANGLE = 12;
const ARROW_SIZE = 36;

type Props = {
  images: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
  title: string;
};

export function ProjectThumbnailStrip({
  images,
  activeIndex,
  onSelect,
  title,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => setViewportWidth(el.getBoundingClientRect().width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (images.length === 0) return null;

  const canGoPrev = activeIndex > 0;
  const canGoNext = activeIndex < images.length - 1;

  // Total track width for all thumbnails
  const trackWidth = images.length * THUMB_SIZE + (images.length - 1) * GAP;
  // Offset to center active thumbnail in viewport: (viewportWidth / 2) - (activeIndex * step + THUMB_SIZE / 2)
  const trackOffset = viewportWidth > 0
    ? viewportWidth / 2 - (activeIndex * (THUMB_SIZE + GAP) + THUMB_SIZE / 2)
    : 0;

  return (
    <div style={{ width: "100%", touchAction: "none" }}>
      <div
        style={{
          position: "relative",
          perspective: "800px",
          perspectiveOrigin: "center center",
          display: "flex",
          alignItems: "center",
          width: "100%",
          gap: 0,
        }}
      >
        {/* Left arrow - flex item, not absolute */}
        <div
          style={{
            width: ARROW_SIZE,
            height: ARROW_SIZE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <IconButton
            icon="chevronLeft"
            variant="ghost"
            size="s"
            disabled={!canGoPrev}
            onClick={() => canGoPrev && onSelect(activeIndex - 1)}
            aria-label="Previous image"
            style={{
              opacity: canGoPrev ? 0.8 : 0.3,
              pointerEvents: canGoPrev ? "auto" : "none",
              width: ARROW_SIZE,
              height: ARROW_SIZE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </div>

        {/* Viewport - flex: 1, track positioned from left edge */}
        <div
          ref={viewportRef}
          style={{
            position: "relative",
            flex: 1,
            height: THUMB_SIZE + 8,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: `${GAP}px`,
              transform: `translateX(${trackOffset}px)`,
              transformStyle: "preserve-3d",
              transition: "transform 450ms cubic-bezier(0.4, 0, 0.2, 1)",
              willChange: "transform",
              minWidth: trackWidth,
            }}
          >
            {images.map((img, index) => {
              const distance = index - activeIndex;
              const absDistance = Math.abs(distance);
              const isActive = distance === 0;
              const isOutOfView = absDistance > MAX_TILT_DISTANCE;

              // Symmetrical cylinder transforms based on distance from center
              const tilt = Math.max(-MAX_TILT_DISTANCE, Math.min(MAX_TILT_DISTANCE, distance));
              const rotateY = tilt * MAX_TILT_ANGLE;
              const translateZ = isActive ? 30 : 30 - absDistance * 10;
              const scale = Math.max(0.88, 1 - absDistance * 0.05);
              const opacity = isOutOfView ? 0 : Math.max(0.45, 1 - absDistance * 0.12);

              return (
                <div
                  key={index}
                  onClick={() => onSelect(index)}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(index);
                    }
                  }}
                  tabIndex={isActive ? 0 : -1}
                  role="button"
                  aria-label={`${title} thumbnail ${index + 1}`}
                  aria-selected={isActive}
                  style={{
                    flex: "0 0 auto",
                    width: THUMB_SIZE,
                    height: THUMB_SIZE,
                    borderRadius: "var(--radius-m)",
                    overflow: "hidden",
                    cursor: "pointer",
                    position: "relative",
                    border: isActive ? "2px solid var(--brand-solid-strong)" : "2px solid transparent",
                    boxShadow: isActive
                      ? "0 6px 18px -4px rgba(0,0,0,0.35)"
                      : "0 2px 8px -2px rgba(0,0,0,0.15)",
                    transform: `translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    transformOrigin: "center center",
                    opacity,
                    pointerEvents: isOutOfView ? "none" : "auto",
                    transition:
                      "transform 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 250ms ease, border-color 200ms ease, box-shadow 250ms ease",
                    willChange: "transform, opacity",
                    backfaceVisibility: "hidden",
                  }}
                >
                  <img
                    src={img}
                    alt={`${title} thumbnail ${index + 1}`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                      backfaceVisibility: "hidden",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right arrow - flex item, not absolute */}
        <div
          style={{
            width: ARROW_SIZE,
            height: ARROW_SIZE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <IconButton
            icon="chevronRight"
            variant="ghost"
            size="s"
            disabled={!canGoNext}
            onClick={() => canGoNext && onSelect(activeIndex + 1)}
            aria-label="Next image"
            style={{
              opacity: canGoNext ? 0.8 : 0.3,
              pointerEvents: canGoNext ? "auto" : "none",
              width: ARROW_SIZE,
              height: ARROW_SIZE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </div>
      </div>
    </div>
  );
}