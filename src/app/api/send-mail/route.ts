import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !subject || !message) {
    return NextResponse.json(
      { error: "All fields (name, email, subject, message) are required." },
      { status: 400 }
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const toEmail = process.env.CONTACT_TO_EMAIL || "souvik.dev07@gmail.com";

  if (!smtpUser || !smtpPass || smtpPass === "your_gmail_app_password_here") {
    return NextResponse.json(
      { error: "Mail service is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${smtpUser}>`,
      to: toEmail,
      replyTo: email,
      subject: `[Portfolio] ${subject} — ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          </head>
          <body style="margin:0;padding:24px;background-color:#0b0c10;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#13151b;border:1px solid #262936;border-radius:12px;overflow:hidden;">
              <tr>
                <td style="padding:20px 24px;background-color:#181b23;border-bottom:1px solid #262936;">
                  <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;color:#f59e0b;letter-spacing:0.04em;margin-bottom:6px;">
                    &gt; portfolio.contact()
                  </div>
                  <h1 style="margin:0;font-size:18px;font-weight:600;color:#f9fafb;">
                    ${escapeHtml(subject)}
                  </h1>
                </td>
              </tr>
              <tr>
                <td style="padding:20px 24px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;background-color:#0f1116;border:1px solid #222530;border-radius:8px;">
                    <tr>
                      <td style="padding:12px 16px;font-size:13px;line-height:1.6;">
                        <div style="margin-bottom:4px;">
                          <span style="color:#9ca3af;">From:</span>
                          <strong style="color:#f9fafb;margin-left:6px;">${escapeHtml(name)}</strong>
                        </div>
                        <div>
                          <span style="color:#9ca3af;">Reply-To:</span>
                          <a href="mailto:${escapeHtml(email)}" style="color:#f59e0b;text-decoration:none;margin-left:6px;">${escapeHtml(email)}</a>
                        </div>
                      </td>
                    </tr>
                  </table>
                  <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#9ca3af;margin-bottom:8px;">
                    Message
                  </div>
                  <div style="padding:16px;background-color:#0f1116;border:1px solid #222530;border-radius:8px;font-size:14px;line-height:1.65;color:#e5e7eb;white-space:pre-wrap;">${escapeHtml(message)}</div>
                </td>
              </tr>
              <tr>
                <td style="padding:14px 24px;background-color:#181b23;border-top:1px solid #262936;font-size:12px;color:#6b7280;">
                  Sent from your Portfolio contact form. Hit reply to respond directly to ${escapeHtml(name)}.
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to send contact email:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}
