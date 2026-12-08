"use client";

import { Button, Column, Flex, Heading, Input, Text, Background, Textarea } from "@/once-ui/components";
import { opacity, SpacingToken } from "@/once-ui/types";
import { useState } from "react";
import { mailchimp } from "@/app/resources";

interface ContactFormData {
  email: string;
  subject: string;
  message: string;
}

interface ContactFormErrors {
  email: string;
  subject: string;
  message: string;
}

interface ContactFormState {
  status: "idle" | "loading" | "success" | "error";
  errorMessage: string;
}

export const ContactForm = ({
  title,
  description,
}: {
  title: string | JSX.Element;
  description: string | JSX.Element;
}) => {
  const [formData, setFormData] = useState<ContactFormData>({
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<ContactFormErrors>({
    email: "",
    subject: "",
    message: "",
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({
    email: false,
    subject: false,
    message: false,
  });

  const [state, setState] = useState<ContactFormState>({
    status: "idle",
    errorMessage: "",
  });

  const validateEmail = (email: string): boolean => {
    if (email === "") return false;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  };

  const validateSubject = (subject: string): boolean => {
    return subject.trim().length >= 3;
  };

  const validateMessage = (message: string): boolean => {
    return message.trim().length >= 10;
  };

  const handleChange = (field: keyof ContactFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (touched[field]) {
      let error = "";
      switch (field) {
        case "email":
          error = validateEmail(value) ? "" : "Please enter a valid email address.";
          break;
        case "subject":
          error = validateSubject(value) ? "" : "Subject must be at least 3 characters.";
          break;
        case "message":
          error = validateMessage(value) ? "" : "Message must be at least 10 characters.";
          break;
      }
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleBlur = (field: keyof ContactFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    let error = "";
    switch (field) {
      case "email":
        error = validateEmail(formData.email) ? "" : "Please enter a valid email address.";
        break;
      case "subject":
        error = validateSubject(formData.subject) ? "" : "Subject must be at least 3 characters.";
        break;
      case "message":
        error = validateMessage(formData.message) ? "" : "Message must be at least 10 characters.";
        break;
    }
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const validateForm = (): boolean => {
    const newErrors: ContactFormErrors = {
      email: validateEmail(formData.email) ? "" : "Please enter a valid email address.",
      subject: validateSubject(formData.subject) ? "" : "Subject must be at least 3 characters.",
      message: validateMessage(formData.message) ? "" : "Message must be at least 10 characters.",
    };
    setErrors(newErrors);
    setTouched({ email: true, subject: true, message: true });
    return !Object.values(newErrors).some((e) => e !== "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setState({ status: "loading", errorMessage: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message. Please try again.");
      }

      setState({ status: "success", errorMessage: "" });
      setFormData({ email: "", subject: "", message: "" });
      setTouched({ email: false, subject: false, message: false });
    } catch (err) {
      setState({
        status: "error",
        errorMessage: err instanceof Error ? err.message : "Something went wrong. Please try again.",
      });
    }
  };

  const handleReset = () => {
    setState({ status: "idle", errorMessage: "" });
    setFormData({ email: "", subject: "", message: "" });
    setTouched({ email: false, subject: false, message: false });
    setErrors({ email: "", subject: "", message: "" });
  };

  const handleBackToForm = () => {
    setState({ status: "idle", errorMessage: "" });
    // Keep form data on error so user can retry; only clear on success
  };

  return (
    <Column
      overflow="hidden"
      fillWidth
      padding="xl"
      radius="l"
      marginBottom="m"
      horizontal="center"
      align="center"
      background="surface"
      border="neutral-alpha-weak"
    >
      <Background
        position="absolute"
        mask={{
          x: mailchimp.effects.mask.x,
          y: mailchimp.effects.mask.y,
          radius: mailchimp.effects.mask.radius,
          cursor: mailchimp.effects.mask.cursor,
        }}
        gradient={{
          display: mailchimp.effects.gradient.display,
          opacity: mailchimp.effects.gradient.opacity as opacity,
          x: mailchimp.effects.gradient.x,
          y: mailchimp.effects.gradient.y,
          width: mailchimp.effects.gradient.width,
          height: mailchimp.effects.gradient.height,
          tilt: mailchimp.effects.gradient.tilt,
          colorStart: mailchimp.effects.gradient.colorStart,
          colorEnd: mailchimp.effects.gradient.colorEnd,
        }}
        dots={{
          display: mailchimp.effects.dots.display,
          opacity: mailchimp.effects.dots.opacity as opacity,
          size: mailchimp.effects.dots.size as SpacingToken,
          color: mailchimp.effects.dots.color,
        }}
        grid={{
          display: mailchimp.effects.grid.display,
          opacity: mailchimp.effects.grid.opacity as opacity,
          color: mailchimp.effects.grid.color,
          width: mailchimp.effects.grid.width,
          height: mailchimp.effects.grid.height,
        }}
        lines={{
          display: mailchimp.effects.lines.display,
          opacity: mailchimp.effects.lines.opacity as opacity,
          size: mailchimp.effects.lines.size as SpacingToken,
          thickness: mailchimp.effects.lines.thickness,
          angle: mailchimp.effects.lines.angle,
          color: mailchimp.effects.lines.color,
        }}
      />
      <Heading style={{ position: "relative" }} marginBottom="s" variant="display-strong-xs">
        {title}
      </Heading>
      <Text
        style={{
          position: "relative",
          maxWidth: "var(--responsive-width-xs)",
          textAlign: "center",
        }}
        wrap="balance"
        marginBottom="l"
        onBackground="neutral-medium"
      >
        {description}
      </Text>

      {state.status === "success" && (
        <Flex
          fillWidth
          vertical="center"
          horizontal="center"
          gap="m"
          padding="l"
          radius="m"
          background="success-weak"
          border="success-weak"
          style={{ position: "relative" }}
          direction="column"
        >
          <Text variant="heading-default-m" onBackground="success-strong" style={{ textAlign: "center" }}>
            Thank you! Your message has been sent successfully.
          </Text>
          <Button
            variant="secondary"
            size="m"
            onClick={handleBackToForm}
            style={{ marginTop: "8px" }}
          >
            ← Back to form
          </Button>
        </Flex>
      )}

      {state.status === "error" && (
        <Flex
          fillWidth
          vertical="center"
          horizontal="center"
          gap="m"
          padding="l"
          radius="m"
          background="danger-weak"
          border="danger-weak"
          style={{ position: "relative" }}
          direction="column"
        >
          <Text variant="heading-default-m" onBackground="danger-strong" style={{ textAlign: "center" }}>
            {state.errorMessage}
          </Text>
          <Button
            variant="secondary"
            size="m"
            onClick={handleBackToForm}
            style={{ marginTop: "8px" }}
          >
            ← Back to form
          </Button>
        </Flex>
      )}

      {(state.status === "idle" || state.status === "loading") && (
        <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: "520px", marginInline: "auto" }}>
          <Flex
            id="contact-form-fields"
            fillWidth
            mobileDirection="column"
            gap="m"
            direction="column"
            horizontal="center"
            style={{ width: "100%" }}
          >
            <Input
              labelAsPlaceholder
              id="contact-email"
              name="email"
              type="email"
              label="Email"
              required
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              errorMessage={touched.email ? errors.email : undefined}
              disabled={state.status === "loading"}
              style={{ width: "100%" }}
            />
            <Flex gap="m" mobileDirection="column" style={{ width: "100%" }}>
              <Input
                labelAsPlaceholder
                id="contact-subject"
                name="subject"
                type="text"
                label="Subject"
                required
                value={formData.subject}
                onChange={(e) => handleChange("subject", e.target.value)}
                onBlur={() => handleBlur("subject")}
                errorMessage={touched.subject ? errors.subject : undefined}
                disabled={state.status === "loading"}
                style={{ flex: 1, width: "100%" }}
              />
            </Flex>
            <Textarea
              labelAsPlaceholder
              id="contact-message"
              name="message"
              label="Message"
              required
              rows={5}
              value={formData.message}
              onChange={(e) => handleChange("message", e.target.value)}
              onBlur={() => handleBlur("message")}
              errorMessage={touched.message ? errors.message : undefined}
              disabled={state.status === "loading"}
              style={{ width: "100%" }}
            />
            <Flex height="48" vertical="center" horizontal="center" style={{ width: "100%", maxWidth: "320px", marginInline: "auto" }}>
              <Button
                id="contact-submit"
                type="submit"
                size="m"
                fillWidth
                disabled={state.status === "loading"}
              >
                {state.status === "loading" ? "Sending..." : "Send Message"}
              </Button>
            </Flex>
          </Flex>
        </form>
      )}
    </Column>
  );
};