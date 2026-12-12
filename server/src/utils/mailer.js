import nodemailer from "nodemailer";

export const mailEnabled = () => Boolean(process.env.SMTP_HOST);

export async function sendMail({ to, subject, html }) {
  if (!mailEnabled()) return;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({ from: process.env.SMTP_FROM, to, subject, html });
}
