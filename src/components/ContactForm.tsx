"use client";

import { Button, Column, Flex, Heading, Text, Background } from "@/once-ui/components";
import { opacity, SpacingToken } from "@/once-ui/types";
import { mailchimp } from "@/app/resources";

/** ===== CONFIG — easy to change ===== */
const CONTACT_EMAIL = "ahmedashrafa2028@gmail.com";
const CONTACT_PHONE = "+201234567890"; // <-- change to your phone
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

      <Flex gap="m" wrap vertical="center" horizontal="center" style={{ width: "100%" }}>
        {/* Email button */}
        <Button
          variant="primary"
          size="l"
          prefixIcon="mail"
          label="Send Email"
          as="a"
          href={gmailHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ minWidth: "200px" }}
        />

        {/* Call button */}
        <Button
          variant="secondary"
          size="l"
          prefixIcon="phone"
          label="Get a Call"
          as="a"
          href={telHref}
          style={{ minWidth: "200px" }}
        />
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
        Or reach out directly:{" "}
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