import nodemailer from "nodemailer";

const isDev = process.env.NODE_ENV !== "production";
const hasSmtp = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

async function sendEmail(to: string, subject: string, html: string) {
  if (!transporter || !hasSmtp) {
    // Console fallback for development
    console.log("\n📧 [EMAIL - DEV MODE - not actually sent]");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${html.replace(/<[^>]+>/g, "")}`);
    console.log("─────────────────────────────────────────\n");
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? "FieldSync AI <noreply@fieldsync.ai>",
    to,
    subject,
    html,
  });
}

export async function sendVerificationEmail(to: string, name: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/verify-email?token=${token}`;
  await sendEmail(
    to,
    "Verify your FieldSync AI email",
    `<h2>Hi ${name},</h2>
    <p>Please verify your email address to get started with FieldSync AI.</p>
    <a href="${url}" style="background:#FF6B35;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0;">Verify Email</a>
    <p>Or copy this link: <a href="${url}">${url}</a></p>
    <p>This link expires in 24 hours.</p>`
  );
}

export async function sendPasswordResetEmail(to: string, name: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
  await sendEmail(
    to,
    "Reset your FieldSync AI password",
    `<h2>Hi ${name},</h2>
    <p>We received a request to reset your password.</p>
    <a href="${url}" style="background:#FF6B35;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0;">Reset Password</a>
    <p>Or copy this link: <a href="${url}">${url}</a></p>
    <p>This link expires in 1 hour. If you didn't request this, ignore this email.</p>`
  );
}

export async function sendInviteEmail(to: string, inviterName: string, companyName: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/signup?invite=${token}`;
  await sendEmail(
    to,
    `You've been invited to ${companyName} on FieldSync AI`,
    `<h2>You're invited!</h2>
    <p>${inviterName} has invited you to join <strong>${companyName}</strong> on FieldSync AI.</p>
    <a href="${url}" style="background:#FF6B35;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0;">Accept Invitation</a>
    <p>This link expires in 48 hours.</p>`
  );
}
