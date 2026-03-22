import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export const sendEmail = async (
  to: string,
  subject: string,
  bodyHtml: string
) => {
  const recipient = "gaulimeshiv@gmail.com";

  const footer = `
    <br/><br/>
    <p style="font-family: Arial, sans-serif;">
      <strong>Himalayan Harmonics</strong><br/>
      ${process.env.GMAIL_USER}
    </p>
  `;

  await transporter.sendMail({
    from: `"Himalayan Harmonics" <${process.env.GMAIL_USER}>`,
    to: recipient,
    subject,
    html: bodyHtml + footer,
  });

  console.log(`Email sent to ${recipient}`);
};
