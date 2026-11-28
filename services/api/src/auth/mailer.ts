import nodemailer from "nodemailer";
import { env } from "../env.ts";

interface Mail {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Sends email over SMTP when SMTP_HOST is set. Without it (local development) the mail is
 * printed to the API log so OTP codes and invite links can still be used.
 */
export async function sendMail(mail: Mail): Promise<void> {
  const smtp = env.smtp;
  if (!smtp.host) {
    console.info(`\n[mail → ${mail.to}] ${mail.subject}\n${mail.text}\n`);
    return;
  }
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  });
  await transport.sendMail({ from: smtp.from, ...mail });
}
