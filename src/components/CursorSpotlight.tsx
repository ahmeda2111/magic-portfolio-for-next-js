"use client";

import { useEffect, useRef, useState } from "react";

interface CursorSpotlightProps {
  /** "global" = fixed to viewport (default), "modal" = absolute to parent stacking context */
  mode?: "global" | "modal";
  /** Custom z-index (default: 0 for global, 10 for modal) */
  zIndex?: number;
}

export const CursorSpotlight = ({ mode = "global", zIndex }: CursorSpotlightProps) => {
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const animationRef = useRef<number | null>(null);
  const targetPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    setIsPointerFine(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsPointerFine(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      targetPositionRef.current = {
        x: e.clientX,
        y: e.clientY,
      };
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const animate = () => {
      const target = targetPositionRef.current;
      const current = currentPositionRef.current;

      current.x += (target.x - current.x) * 0.1;
      current.y += (target.y - current.y) * 0.1;

      setMousePosition({ x: current.x, y: current.y });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (!isPointerFine || !mousePosition) {
    return null;
  }

  const isModal = mode === "modal";
  const effectiveZIndex = zIndex ?? (isModal ? 10 : 0);

  return (
    <div
      style={{
        pointerEvents: "none",
        position: isModal ? "absolute" : "fixed",
        inset: 0,
        zIndex: effectiveZIndex,
        background: `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(99, 102, 241, 0.22), transparent 70%)`,
        transition: "background 0.1s ease-out",
      }}
      aria-hidden="true"
    />
  );
};