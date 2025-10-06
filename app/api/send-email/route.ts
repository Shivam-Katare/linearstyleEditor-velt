import { NextResponse } from "next/server";
import { Resend } from "resend";

const resendApiKey = process.env.NEXT_PUBLIC_RESEND_API_KEY;
const resendFromAddress =
  process.env.NEXT_PUBLIC_RESEND_FROM ?? "Linear Dashboard <onboarding@resend.dev>";
const resendClient = resendApiKey ? new Resend(resendApiKey) : null;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

export async function POST(request: Request) {
  if (!resendClient) {
    console.error("Resend API key is missing. Ensure NEXT_PUBLIC_RESEND_API_KEY is set.");
    return NextResponse.json(
      { error: "Email service is not configured. Please contact the administrator." },
      { status: 500 }
    );
  }

  try {
    const { to, subject, message } = await request.json();

    if (!to || !subject || !message) {
      return NextResponse.json(
        { error: "Recipient, subject, and message are all required." },
        { status: 400 }
      );
    }

    if (typeof to !== "string" || !emailPattern.test(to)) {
      return NextResponse.json(
        { error: "Provide a valid recipient email address." },
        { status: 400 }
      );
    }

    if (typeof subject !== "string" || subject.trim().length === 0) {
      return NextResponse.json(
        { error: "Subject must be a non-empty string." },
        { status: 400 }
      );
    }

    if (typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message must be a non-empty string." },
        { status: 400 }
      );
    }

    const sanitizedSubject = escapeHtml(subject.trim());
    const htmlMessage = message
      .split("\n")
      .map((line) => {
        const sanitizedLine = escapeHtml(line.trim());
        return `<p style="margin: 0 0 12px;">${
          sanitizedLine.length > 0 ? sanitizedLine : "&nbsp;"
        }</p>`;
      })
      .join("");

    const { data, error } = await resendClient.emails.send({
      from: resendFromAddress,
      to,
      subject: subject.trim(),
      html: `
        <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.6;">
          <h2 style="font-size: 16px; margin-bottom: 16px;">${sanitizedSubject}</h2>
          ${htmlMessage}
        </div>
      `,
      text: message,
    });

    if (error) {
      console.error("Resend error response:", error);
      return NextResponse.json(
        { error: "Failed to send email. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, id: data?.id }, { status: 200 });
  } catch (error) {
    console.error("Unexpected error while sending email:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred while sending email." },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";