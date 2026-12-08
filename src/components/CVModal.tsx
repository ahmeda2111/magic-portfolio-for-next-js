"use client";

import { useState, useEffect } from "react";
import { Dialog, Flex, Heading, Text, DropdownWrapper, Dropdown, Option, Button, Spinner } from "@/once-ui/components";
import { CursorSpotlight } from "@/components/CursorSpotlight";

interface CVItem {
  id: string;
  label: string;
  category: string;
  filename: string;
}

export const CVModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [cvItems, setCvItems] = useState<CVItem[]>([]);
  const [selectedCV, setSelectedCV] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      fetchCVOptions();
    }
  }, [isOpen]);

  const fetchCVOptions = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/cv");
      if (!response.ok) throw new Error("Failed to load CV options");
      const data = await response.json();
      setCvItems(data.items || []);
      if (data.items?.length > 0) {
        setSelectedCV(data.items[0].id);
      }
    } catch (err) {
      setError("Unable to load CV options. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!selectedCV || isDownloading) return;
    setIsDownloading(true);
    setError("");

    try {
      const response = await fetch(`/api/cv/download/${encodeURIComponent(selectedCV)}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to download CV");
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "cv.pdf";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Download My CV"
      minHeight={420}
      style={{
        background: "linear-gradient(135deg, rgba(15, 15, 26, 0.98) 0%, rgba(26, 26, 46, 0.95) 50%, rgba(15, 15, 26, 0.98) 100%)",
        border: "1px solid rgba(99, 102, 241, 0.2)",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(99, 102, 241, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
      }}
    >
      {/* Cursor spotlight inside modal - absolute to modal container, above content */}
      <CursorSpotlight mode="modal" />
      <Flex direction="column" gap="m" style={{ position: "relative", zIndex: 1 }}>
        <Flex direction="column" gap="s" padding="s"
          style={{
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%)",
            border: "1px solid rgba(99, 102, 241, 0.3)",
            borderRadius: "12px",
            backdropFilter: "blur(10px)"
          }}>
          <Heading variant="heading-strong-s" onBackground="brand-strong">
            A quick note for recruiters
          </Heading>
          <Text variant="body-default-m" onBackground="neutral-strong">
            I apologize for asking you to choose between several versions, but I&apos;ve found that providing a tailored CV
            for each specialization — instead of a single generic one — helps highlight the most relevant experience for
            each role. Please pick the version that best matches the position you&apos;re hiring for.
          </Text>
        </Flex>

        {isLoading ? (
          <Flex vertical="center" horizontal="center" padding="xl">
            <Spinner size="l" />
            <Text variant="body-default-m" style={{ marginLeft: "12px" }}>
              Loading CV options...
            </Text>
          </Flex>
        ) : error && !cvItems.length ? (
          <Flex vertical="center" horizontal="center" padding="xl"
            style={{
              background: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.1) 100%)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "12px",
              backdropFilter: "blur(10px)"
            }}>
            <Text variant="body-default-m" onBackground="danger-strong" style={{ textAlign: "center" }}>
              {error}
            </Text>
          </Flex>
        ) : (
          <>
            <Flex direction="column" gap="s">
              <Text variant="label-strong-m" onBackground="neutral-strong">
                Select a CV version
              </Text>
              <DropdownWrapper
                fillWidth
                minWidth={280}
                trigger={
                  <Flex
                    fillWidth
                    horizontal="space-between"
                    vertical="center"
                    padding="12"
                    radius="m"
                    style={{
                      border: "1px solid rgba(99, 102, 241, 0.3)",
                      background: "linear-gradient(135deg, rgba(15, 15, 26, 0.9) 0%, rgba(26, 26, 46, 0.85) 100%)",
                      backdropFilter: "blur(10px)"
                    }}
                    cursor="interactive"
                  >
                    <Text variant="body-default-m" onBackground="neutral-strong">
                      {cvItems.find((item) => item.id === selectedCV)?.label || "Choose a version"}
                    </Text>
                    <Flex gap="4" vertical="center">
                      <span style={{ fontSize: "12px", color: "rgba(99, 102, 241, 0.7)" }}>▼</span>
                    </Flex>
                  </Flex>
                }
                dropdown={
                  <Flex direction="column" gap="2" style={{
                    background: "linear-gradient(135deg, rgba(15, 15, 26, 0.98) 0%, rgba(26, 26, 46, 0.95) 100%)",
                    border: "1px solid rgba(99, 102, 241, 0.2)",
                    borderRadius: "12px",
                    padding: "8px",
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
                  }}>
                    {cvItems.map((item) => (
                      <Option
                        key={item.id}
                        value={item.id}
                        label={item.label}
                        description={item.category}
                        selected={item.id === selectedCV}
                        onClick={(value) => setSelectedCV(value)}
                      />
                    ))}
                  </Flex>
                }
                closeAfterClick
              />
            </Flex>

            {error && (
              <Flex
                padding="m"
                radius="m"
                style={{
                  background: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.1) 100%)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  backdropFilter: "blur(10px)"
                }}
                horizontal="center"
              >
                <Text variant="body-default-s" onBackground="danger-strong" style={{ textAlign: "center" }}>
                  {error}
                </Text>
              </Flex>
            )}

            <Flex horizontal="end" gap="s" paddingTop="s">
              <Button
                variant="secondary"
                size="m"
                onClick={onClose}
                disabled={isDownloading}
                style={{
                  border: "1px solid rgba(99, 102, 241, 0.3)",
                  background: "linear-gradient(135deg, rgba(15, 15, 26, 0.9) 0%, rgba(26, 26, 46, 0.85) 100%)"
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="m"
                onClick={handleDownload}
                disabled={isDownloading || !selectedCV}
              >
                {isDownloading ? (
                  <>
                    <Spinner size="s" style={{ marginRight: "8px" }} />
                    Downloading...
                  </>
                ) : (
                  "Download"
                )}
              </Button>
            </Flex>
          </>
        )}
      </Flex>
    </Dialog>
  );
};