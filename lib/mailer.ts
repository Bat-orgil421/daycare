import nodemailer from "nodemailer";

export async function createTransporter() {
  const senderEmail = (process.env.EMAIL_USER || "").trim();
  const rawPass = (
    process.env.EMAIL_PASS ||
    process.env.GMAIL_PASS ||
    ""
  ).trim();
  // Remove surrounding quotes and spaces from the Google App Password
  const cleanPass = rawPass
    .replace(/^["']|["']$/g, "")
    .replace(/\s+/g, "")
    .trim();

  if (!senderEmail || !cleanPass) {
    throw new Error(
      "EMAIL_USER болон EMAIL_PASS production environment-д тохируулагдаагүй байна",
    );
  }

  return {
    transporter: nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: senderEmail,
        pass: cleanPass,
      },
    }),
    sender: `Bat <${senderEmail}>`,
    replyTo: senderEmail,
    senderEmail,
  };
}

export type SendLetterNotificationParams = {
  to: string;
};

export async function sendLetterReadyEmail(
  params: SendLetterNotificationParams,
) {
  try {
    const rawPass = (
      process.env.EMAIL_PASS ||
      process.env.GMAIL_PASS ||
      ""
    ).trim();
    const emailPassword = rawPass
      .replace(/^["']|["']$/g, "")
      .replace(/\s+/g, "")
      .trim();
    const senderEmail = (process.env.EMAIL_USER || "").trim();

    if (!senderEmail || !emailPassword) {
      console.error(
        "[Mailer] EMAIL_USER or EMAIL_PASS is missing in the server environment.",
      );
      return {
        success: false,
        error:
          "EMAIL_USER болон EMAIL_PASS тохируулагдаагүй байна (deployment environment-ээ шалгана уу)",
      };
    }

    const { transporter, sender, replyTo } = await createTransporter();

    const htmlContent = `
<!DOCTYPE html>
<html lang="mn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Мэдэгдэл</title>
</head>
<body>
 <table>
    <tr>
      <td>
        <table>
          <tr>
            <td>
              <div>
                вебсайт руугаа орон шинэ хуудсыг шалгана уу. 101101
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

    console.log(
      `[Mailer] Attempting to send email via Gmail from ${senderEmail} to: ${params.to}`,
    );

    const info = await transporter.sendMail({
      from: sender,
      replyTo: replyTo,
      to: params.to.trim(),
      subject: "Мэдэгдэл",
      text: `Шинэ захидал ирлээ\n\nТанд зориулсан шинэ захидал бэлэн боллоо.\nХүргүүлж авах өдөр болон хаягаа вебсайт дээрээсээ тохируулна уу.\n\nБат-Оргил · ${senderEmail}`,
      html: htmlContent,
    });

    console.log(
      "[Mailer] Letter ready notification sent successfully. MessageId:",
      info.messageId,
    );
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    const errorMsg =
      error instanceof Error ? error.message : "Имэйл илгээхэд алдаа гарлаа";
    console.error("[Mailer] Error in sendLetterReadyEmail:", errorMsg);
    return {
      success: false,
      error: errorMsg,
    };
  }
}

export async function sendCommentNotificationEmail(text: string) {
  try {
    const rawPass = (
      process.env.EMAIL_PASS ||
      process.env.GMAIL_PASS ||
      ""
    ).trim();
    const emailPassword = rawPass
      .replace(/^["']|["']$/g, "")
      .replace(/\s+/g, "")
      .trim();
    const senderEmail = (process.env.EMAIL_USER || "").trim();

    if (!senderEmail || !emailPassword) {
      console.warn(
        "[Mailer] EMAIL_USER or EMAIL_PASS missing, skipping comment email notification.",
      );
      return { success: false, error: "EMAIL_USER or EMAIL_PASS missing" };
    }

    const { transporter, sender, replyTo } = await createTransporter();

    const info = await transporter.sendMail({
      from: sender,
      replyTo: replyTo,
      to: "batorgildorjbat@gmail.com",
      subject: "Шинэ сэтгэгдэл",
      text: text,
    });

    console.log(
      "[Mailer] Comment email sent successfully to batorgildorjbat@gmail.com. MessageId:",
      info.messageId,
    );
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    const errorMsg =
      error instanceof Error ? error.message : "Имэйл илгээхэд алдаа гарлаа";
    console.error("[Mailer] Error in sendCommentNotificationEmail:", errorMsg);
    return {
      success: false,
      error: errorMsg,
    };
  }
}

