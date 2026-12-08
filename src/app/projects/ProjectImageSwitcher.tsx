"use client";

import { Flex } from "@/once-ui/components";
import { ProjectImageGallery } from "@/components/ProjectImageGallery";

type Props = {
  images: string[];
  alt: string;
};

export function ProjectImageSwitcher({ images, alt }: Props) {
  const validImages = images.filter(Boolean);

  if (validImages.length === 0) {
    return null;
  }

  return (
    <Flex direction="column" align="center" gap="m">
      <ProjectImageGallery images={validImages} title={alt} />
    </Flex>
  );
}
