"use client";

import { useState } from "react";
import { Button } from "@/once-ui/components";
import { CVModal } from "@/components/CVModal";

export function DownloadCvSection() {
  const [cvModalOpen, setCvModalOpen] = useState(false);

  return (
    <>
      <Button
        variant="primary"
        size="m"
        prefixIcon="download"
        label="Download My CV"
        onClick={() => setCvModalOpen(true)}
      />
      <CVModal isOpen={cvModalOpen} onClose={() => setCvModalOpen(false)} />
    </>
  );
}