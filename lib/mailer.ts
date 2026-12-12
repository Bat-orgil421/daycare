import nodemailer from "nodemailer";

export interface MailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

function getEmailCredentials(): { senderEmail: string; cleanPass: string } {
  const senderEmail = (process.env.EMAIL_USER || "").trim();
  const rawPass = (
    process.env.EMAIL_PASS ||
    process.env.GMAIL_PASS ||
    ""
  ).trim();
  const cleanPass = rawPass
    .replace(/^["']|["']$/g, "")
    .replace(/\s+/g, "")
    .trim();

  if (!senderEmail || !cleanPass) {
    throw new Error(
      "EMAIL_USER болон EMAIL_PASS орчны хувьсагч тохируулагдаагүй байна."
    );
  }

  return { senderEmail, cleanPass };
}

/**
 * Creates a Nodemailer Gmail transporter configured for Little Nest Daycare.
 */
export async function createTransporter() {
  const { senderEmail, cleanPass } = getEmailCredentials();

  return {
    transporter: nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: senderEmail,
        pass: cleanPass,
      },
    }),
    sender: `Бяцхан Үүр Цэцэрлэг <${senderEmail}>`,
    replyTo: senderEmail,
    senderEmail,
  };
}

/**
 * Resolves the public base URL for links inside transactional emails.
 */
export function getAppBaseUrl(): string {
  const configured = (
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (configured) return configured;
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailLayout(params: {
  title: string;
  greetingName: string;
  intro: string;
  buttonLabel: string;
  actionUrl: string;
  outro: string;
}): string {
  const safeName = escapeHtml(params.greetingName || "Эцэг эх");
  const safeTitle = escapeHtml(params.title);
  const safeIntro = escapeHtml(params.intro);
  const safeButton = escapeHtml(params.buttonLabel);
  const safeUrl = escapeHtml(params.actionUrl);
  const safeOutro = escapeHtml(params.outro);

  return `<!DOCTYPE html>
<html lang="mn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#fafaf9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1c1917;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border:1px solid #e7e5e4;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#065f46;padding:24px 28px;color:#ffffff;">
              <div style="font-size:18px;font-weight:700;letter-spacing:-0.01em;">Бяцхан Үүр Цэцэрлэг</div>
              <div style="font-size:12px;color:#d1fae5;margin-top:4px;">Гэр бүлийн цэцэрлэг • Little Nest Childcare</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#1c1917;">${safeTitle}</h1>
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#44403c;">Сайн байна уу, ${safeName}.</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#44403c;">${safeIntro}</p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                <tr>
                  <td style="border-radius:9999px;background-color:#065f46;">
                    <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">${safeButton}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#57534e;">${safeOutro}</p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:#78716c;word-break:break-all;">Хэрэв товч ажиллахгүй бол дараах холбоосыг хуулж нээнэ үү:<br>${safeUrl}</p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#fafaf9;border-top:1px solid #e7e5e4;padding:16px 28px;font-size:12px;color:#78716c;">
              Бяцхан Үүр Цэцэрлэг — Энэ нь автоматаар илгээгдсэн и-мэйл болно.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Sends an email verification link to a newly registered or unverified user.
 */
export async function sendVerificationEmail(params: {
  to: string;
  fullName: string;
  verifyUrl: string;
}): Promise<MailResult> {
  try {
    const { transporter, sender, replyTo } = await createTransporter();
    const html = buildEmailLayout({
      title: "И-мэйл хаягаа баталгаажуулна уу",
      greetingName: params.fullName,
      intro:
        "Бяцхан Үүр цэцэрлэгийн эцэг эхийн порталд бүртгүүлсэнд баярлалаа. Бүртгэлээ баталгаажуулахын тулд доорх товч дээр дарна уу.",
      buttonLabel: "И-мэйл баталгаажуулах",
      actionUrl: params.verifyUrl,
      outro:
        "Энэ холбоос 24 цагийн дараа хүчингүй болно. Хэрэв та бүртгэл үүсгээгүй бол энэ и-мэйлийг үл хэрэгсээрэй.",
    });

    const info = await transporter.sendMail({
      from: sender,
      replyTo,
      to: params.to.trim(),
      subject: "Бяцхан Үүр — И-мэйл баталгаажуулалт",
      text: `Сайн байна уу, ${params.fullName}.\n\nИ-мэйл хаягаа баталгаажуулах холбоос (24 цаг хүчинтэй):\n${params.verifyUrl}\n\nБяцхан Үүр Цэцэрлэг`,
      html,
    });

    return { success: true, messageId: info.messageId };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Баталгаажуулах и-мэйл илгээхэд алдаа гарлаа.";
    console.error("[Mailer] sendVerificationEmail error:", message);
    return { success: false, error: message };
  }
}

/**
 * Sends a password reset link to a user who requested a reset.
 */
export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
}): Promise<MailResult> {
  try {
    const { transporter, sender, replyTo } = await createTransporter();
    const html = buildEmailLayout({
      title: "Нууц үг сэргээх хүсэлт",
      greetingName: params.fullName,
      intro:
        "Та Бяцхан Үүр цэцэрлэгийн бүртгэлийн нууц үгээ сэргээх хүсэлт илгээсэн байна. Шинэ нууц үг тохируулахын тулд доорх товч дээр дарна уу.",
      buttonLabel: "Нууц үг шинэчлэх",
      actionUrl: params.resetUrl,
      outro:
        "Энэ холбоос 1 цагийн дараа хүчингүй болно. Хэрэв та энэ хүсэлтийг илгээгээгүй бол нууц үг тань өөрчлөгдөхгүй бөгөөд энэ и-мэйлийг үл хэрэгсээрэй.",
    });

    const info = await transporter.sendMail({
      from: sender,
      replyTo,
      to: params.to.trim(),
      subject: "Бяцхан Үүр — Нууц үг сэргээх",
      text: `Сайн байна уу, ${params.fullName}.\n\nНууц үгээ шинэчлэх холбоос (1 цаг хүчинтэй):\n${params.resetUrl}\n\nБяцхан Үүр Цэцэрлэг`,
      html,
    });

    return { success: true, messageId: info.messageId };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Нууц үг сэргээх и-мэйл илгээхэд алдаа гарлаа.";
    console.error("[Mailer] sendPasswordResetEmail error:", message);
    return { success: false, error: message };
  }
}
