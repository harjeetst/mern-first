import nodemailer from 'nodemailer';

// If SMTP isn't configured (local development), print the email to the server console instead.
export default async function sendEmail({ to, subject, text }) {
  if (!process.env.SMTP_HOST) {
    console.log(`\n--- EMAIL (dev mode, no SMTP configured) ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n--------------------------------------------\n`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({ from: process.env.EMAIL_FROM || process.env.SMTP_USER, to, subject, text });
}
