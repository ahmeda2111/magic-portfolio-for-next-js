import { NextRequest, NextResponse } from "next/server";

interface ContactFormData {
  email: string;
  subject: string;
  message: string;
}

function validateFormData(data: ContactFormData): { valid: boolean; error: string } {
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { valid: false, error: "Invalid email address." };
  }
  if (!data.subject || data.subject.trim().length < 3) {
    return { valid: false, error: "Subject must be at least 3 characters." };
  }
  if (!data.message || data.message.trim().length < 10) {
    return { valid: false, error: "Message must be at least 10 characters." };
  }
  return { valid: true, error: "" };
}

async function sendEmailWithResend(data: ContactFormData): Promise<{ success: boolean; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || "Contact Form <contact@yourdomain.com>";
  const toEmail = process.env.CONTACT_TO_EMAIL || "ahmedashrafa2028@gmail.com";

  if (!apiKey) {
    return { success: false, error: "RESEND_API_KEY not configured." };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `Portfolio Contact: ${data.subject}`,
        html: `
          <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1f2937;">New Contact Form Submission</h2>
            <p><strong>From:</strong> ${data.email}</p>
            <p><strong>Subject:</strong> ${data.subject}</p>
            <p><strong>Message:</strong></p>
            <div style="background: #f9fafb; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${data.message}</div>
            <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;" />
            <p style="color: #6b7280; font-size: 14px;">Sent from portfolio contact form</p>
          </div>
        `,
        reply_to: data.email,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to send email via Resend." };
    }

    return { success: true, error: "" };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to send email." };
  }
}

async function sendEmailWithSMTP(data: ContactFormData): Promise<{ success: boolean; error: string }> {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const fromEmail = process.env.SMTP_FROM_EMAIL || "Contact Form <contact@yourdomain.com>";
  const toEmail = process.env.CONTACT_TO_EMAIL || "ahmedashrafa2028@gmail.com";

  if (!host || !user || !pass) {
    return { success: false, error: "SMTP not configured." };
  }

  // Dynamic import of nodemailer (not in dependencies by default)
  let nodemailer: any;
  try {
    // @ts-ignore - nodemailer is dynamically imported for fallback
    nodemailer = (await import("nodemailer")).default;
  } catch {
    return { success: false, error: "nodemailer not installed. Run 'npm install nodemailer'." };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `Portfolio Contact: ${data.subject}`,
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1f2937;">New Contact Form Submission</h2>
          <p><strong>From:</strong> ${data.email}</p>
          <p><strong>Subject:</strong> ${data.subject}</p>
          <p><strong>Message:</strong></p>
          <div style="background: #f9fafb; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${data.message}</div>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;" />
          <p style="color: #6b7280; font-size: 14px;">Sent from portfolio contact form</p>
        </div>
      `,
      replyTo: data.email,
    });

    return { success: true, error: "" };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to send email via SMTP." };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactFormData = await request.json();

    const validation = validateFormData(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Try Resend first, then fallback to SMTP
    let result = { success: false, error: "No email provider configured." };

    if (process.env.RESEND_API_KEY) {
      result = await sendEmailWithResend(body);
    }

    if (!result.success && (process.env.SMTP_HOST || process.env.SMTP_USER || process.env.SMTP_PASS)) {
      result = await sendEmailWithSMTP(body);
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Internal server error. Please try again later." },
      { status: 500 }
    );
  }
}