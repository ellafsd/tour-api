import nodemailer from "nodemailer";
import { MailtrapTransport } from "mailtrap";

const sendMail = async (options) => {
  // Configure the email service provider
  const transporter = nodemailer.createTransport(
    process.env.NODE_ENV === "development"
      ? {
          host: process.env.EMAIL_HOST,
          port: process.env.EMAIL_PORT,
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        }
      : MailtrapTransport({ token: process.env.EMAIL_TOKEN }),
  );

  // Define sender information for different environments
  const prodSender = {
    address: "hello@demomailtrap.com",
    name: "Mailtrap Test",
  };

  const devSender = {
    address: "support@tourify.com",
    name: "Tourify",
  };

  // Configure email content and recipients
  const mailOptions = {
    from: process.env.NODE_ENV === "development" ? devSender : prodSender,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  };

  // Send the email using the configured transporter
  await transporter.sendMail(mailOptions);
};

export default sendMail;
