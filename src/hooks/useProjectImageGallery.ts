"use client";

import { useState, useCallback, useEffect, useRef } from "react";

interface UseProjectImageGalleryProps {
  images: string[];
  autoAdvance?: boolean;
  autoAdvanceInterval?: number;
}

interface UseProjectImageGalleryReturn {
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  goToNext: () => void;
  goToPrevious: () => void;
  goToFirst: () => void;
  goToLast: () => void;
  isAnimating: boolean;
  direction: "next" | "prev" | "none";
}

export function useProjectImageGallery({
  images,
  autoAdvance = false,
  autoAdvanceInterval = 5000,
}: UseProjectImageGalleryProps): UseProjectImageGalleryReturn {
  const [activeIndex, setActiveIndexState] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev" | "none">("none");
  const animatingRef = useRef(false);
  const autoAdvanceRef = useRef<NodeJS.Timeout | null>(null);
  const pendingIndexRef = useRef<number | null>(null);

  const validImages = images.filter(Boolean);
  const imageCount = validImages.length;

  const setActiveIndex = useCallback(
    (index: number) => {
      if (imageCount <= 1 || animatingRef.current) return;

      const clampedIndex = Math.max(0, Math.min(index, imageCount - 1));
      if (clampedIndex === activeIndex) return;

      // Determine direction for animation
      setDirection(clampedIndex > activeIndex ? "next" : "prev");

      animatingRef.current = true;
      setIsAnimating(true);
      setActiveIndexState(clampedIndex);

      // Animation duration: 600ms for page flip
      setTimeout(() => {
        animatingRef.current = false;
        setIsAnimating(false);
        setDirection("none");
      }, 600);
    },
    [activeIndex, imageCount]
  );

  const goToNext = useCallback(() => {
    if (imageCount <= 1) return;
    setActiveIndex((activeIndex + 1) % imageCount);
  }, [activeIndex, imageCount, setActiveIndex]);

  const goToPrevious = useCallback(() => {
    if (imageCount <= 1) return;
    setActiveIndex((activeIndex - 1 + imageCount) % imageCount);
  }, [activeIndex, imageCount, setActiveIndex]);

  const goToFirst = useCallback(() => {
    if (imageCount <= 1) return;
    setActiveIndex(0);
  }, [imageCount, setActiveIndex]);

  const goToLast = useCallback(() => {
    if (imageCount <= 1) return;
    setActiveIndex(imageCount - 1);
  }, [imageCount, setActiveIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (animatingRef.current) return;

      switch (e.key) {
        case "ArrowRight":
          e.preventDefault();
          goToNext();
          break;
        case "ArrowLeft":
          e.preventDefault();
          goToPrevious();
          break;
        case "Home":
          e.preventDefault();
          goToFirst();
          break;
        case "End":
          e.preventDefault();
          goToLast();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrevious, goToFirst, goToLast]);

  // Auto-advance
  useEffect(() => {
    if (!autoAdvance || imageCount <= 1) return;

    autoAdvanceRef.current = setInterval(() => {
      if (!animatingRef.current) {
        goToNext();
      }
    }, autoAdvanceInterval);

    return () => {
      if (autoAdvanceRef.current) {
        clearInterval(autoAdvanceRef.current);
      }
    };
  }, [autoAdvance, autoAdvanceInterval, imageCount, goToNext]);

  // Reset to first image when images change
  useEffect(() => {
    if (activeIndex >= imageCount && imageCount > 0) {
      setActiveIndexState(0);
    }
  }, [imageCount, activeIndex]);

  return {
    activeIndex,
    setActiveIndex,
    goToNext,
    goToPrevious,
    goToFirst,
    goToLast,
    isAnimating,
    direction,
  };
}