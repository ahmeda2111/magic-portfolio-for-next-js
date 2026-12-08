"use client";

import { ProjectThumbnailStrip } from "@/components/ProjectThumbnailStrip";
import { Flex, IconButton } from "@/once-ui/components";
import { useProjectImageGallery } from "@/hooks/useProjectImageGallery";
import React, { useCallback } from "react";

const ANGLE = 42; // درجة التباعد بين الصور على الأسطوانة
const DEPTH = 240; // عمق الأسطوانة (translateZ)

interface ProjectImageGalleryProps {
  images: string[];
  title: string;
}

export function ProjectImageGallery({
  images = [],
  title,
}: ProjectImageGalleryProps) {
  const validImages = images.filter(Boolean);
  const count = validImages.length;
  const { activeIndex, setActiveIndex, goToNext, goToPrevious } = useProjectImageGallery({
    images: validImages,
  });

  const goToOffset = useCallback(
    (offset: number) => {
      const next = ((activeIndex + offset) % count + count) % count;
      setActiveIndex(next);
    },
    [activeIndex, count, setActiveIndex]
  );

  if (count === 0) return null;

  // صورة واحدة فقط: لا حاجة للأسطوانة
  if (count === 1) {
    const containerStyle: React.CSSProperties = {
      position: "relative",
      width: "100%",
      maxWidth: "100%",
      paddingTop: "56.25%",
      overflow: "hidden",
      borderRadius: "var(--radius-m)",
      border: "1px solid var(--neutral-alpha-weak)",
      backgroundColor: "#f0f0f0",
    };
    return (
      <Flex direction="column" gap="m" fillWidth style={{ alignItems: "center" }}>
        <div style={containerStyle}>
          <img
            src={validImages[0]}
            alt={`${title} 1`}
            loading="eager"
            decoding="async"
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              backgroundColor: "#f0f0f0",
              borderRadius: "var(--radius-m)",
            }}
          />
        </div>
      </Flex>
    );
  }

  // الثلاثة صور: السابق (-1)، الحالية (0)، التالي (+1) مع لفّ حول المصفوفة
  const positions = [-1, 0, 1].map((offset) => {
    const index = ((activeIndex + offset) % count + count) % count;
    const baseAngle = offset * ANGLE;
    const absAngle = Math.abs(baseAngle);
    const scale = Math.max(0.72, 1 - absAngle * 0.0038);
    const opacity = Math.max(0.52, 1 - absAngle * 0.01);
    return {
      index,
      offset,
      baseAngle,
      scale,
      opacity,
    };
  });

  const containerStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    maxWidth: "100%",
    paddingTop: "56.25%",
    overflow: "visible",
    borderRadius: "var(--radius-m)",
    border: "1px solid var(--neutral-alpha-weak)",
    backgroundColor: "#f0f0f0",
    cursor: "pointer",
    perspective: "1100px",
    userSelect: "none",
    WebkitUserSelect: "none",
  };

  const wrapperStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    borderRadius: "var(--radius-m)",
    overflow: "hidden",
    transformStyle: "preserve-3d",
  };

  const baseImageStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "contain",
    backgroundColor: "#f0f0f0",
    borderRadius: "var(--radius-m)",
    backfaceVisibility: "hidden",
    willChange: "transform, opacity",
    transition: "transform 550ms cubic-bezier(0.4, 0, 0.2, 1), opacity 550ms ease",
  };

  return (
    <Flex direction="column" gap="m" fillWidth style={{ alignItems: "center" }}>
      <div style={containerStyle}>
        <div style={wrapperStyle}>
          {positions.map((pos) => {
            const isCenter = pos.offset === 0;
            const isPrev = pos.offset < 0;
            const isNext = pos.offset > 0;
            const handleClick = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (isPrev) goToOffset(-1);
              else if (isNext) goToOffset(1);
              else goToNext();
            };
            return (
              <div
                key={pos.index}
                onClick={handleClick}
                style={{
                  ...baseImageStyle,
                  zIndex: isCenter ? 3 : 2,
                  transform: `rotateY(${pos.baseAngle}deg) translateZ(${isCenter ? 0 : -DEPTH}px) scale(${pos.scale})`,
                  opacity: pos.opacity,
                  transformOrigin: "center center",
                  cursor: "pointer",
                }}
              >
                <img
                  src={validImages[pos.index]}
                  alt={`${title} ${pos.index + 1}`}
                  loading={isCenter ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    display: "block",
                    borderRadius: "inherit",
                    backfaceVisibility: "hidden",
                  }}
                />
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <IconButton
              icon="chevronLeft"
              variant="ghost"
              size="m"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                goToPrevious();
              }}
              aria-label="الصورة السابقة"
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                opacity: 0.8,
                transition: "opacity 200ms ease",
              }}
            />
            <IconButton
              icon="chevronRight"
              variant="ghost"
              size="m"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                goToNext();
              }}
              aria-label="الصورة التالية"
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                opacity: 0.8,
                transition: "opacity 200ms ease",
              }}
            />
          </>
        )}
      </div>

      {count > 1 && (
        <ProjectThumbnailStrip
          images={validImages}
          activeIndex={activeIndex}
          onSelect={setActiveIndex}
          title={title}
        />
      )}
    </Flex>
  );
}