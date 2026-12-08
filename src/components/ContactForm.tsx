"use client";

import { Column, Flex, Heading, Text } from "@/once-ui/components";

/** ===== CONFIG — easy to change ===== */
const CONTACT_EMAIL = "ahmedashrafa2028@gmail.com";
const CONTACT_PHONE = "+201008461899";
const EMAIL_SUBJECT = "Portfolio Inquiry";
const EMAIL_BODY = `Hi Ahmed,

I came across your portfolio and would like to get in touch.

Best regards,
`;
/** ==================================== */

export const ContactForm = ({
  title,
  description,
}: {
  title: string | JSX.Element;
  description: string | JSX.Element;
}) => {
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(EMAIL_SUBJECT)}&body=${encodeURIComponent(EMAIL_BODY)}`;
  const telHref = `tel:${CONTACT_PHONE}`;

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

      <Flex gap="m" wrap vertical="center" horizontal="center" style={{ width: "100%" }}>
        {/* Email button - use actual anchor styled as button */}
        <a
          href={gmailHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 shadow-sm"
          style={{ minWidth: "200px" }}
        >
          <span className="flex items-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            <span className="ml-2">Send Email</span>
          </span>
        </a>

        {/* Call button - use actual anchor styled as button */}
        <a
          href={telHref}
          className="flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-secondary hover:bg-secondary/90 shadow-sm"
          style={{ minWidth: "200px" }}
        >
          <span className="flex items-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 1 .68 3.44 2 2 0 0 1-.44 1.84 2 2 0 0 1-1.1 -.23 12.3 12.3 0 0 1-3.06-4.02 2 2 0 0 1-.78-1.16L2 4.2 22 4.2z" />
            </svg>
            <span className="ml-2">Get a Call</span>
          </span>
        </a>
      </Flex>

      <Text
        variant="label-default-s"
        onBackground="neutral-weak"
        style={{
          marginTop: "16px",
          textAlign: "center",
          maxWidth: "400px",
        }}
      >
        Or reach out directly:
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "inherit", textDecoration: "underline" }}>
          {CONTACT_EMAIL}
        </a>
        {" | "}
        <a href={telHref} style={{ color: "inherit", textDecoration: "underline" }}>
          {CONTACT_PHONE}
        </a>
      </Text>
    </Column>
  );
};