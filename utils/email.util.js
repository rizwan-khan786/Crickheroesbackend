// const nodemailer = require('nodemailer');

// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: process.env.SMTP_PORT,
//   secure: false, // true for port 465, false for 587
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//   },
// });

// async function sendEmail(to, subject, text) {
//   try {
//     const info = await transporter.sendMail({
//       from: `"OTP Service" <${process.env.SMTP_USER}>`,
//       to,
//       subject,
//       text,
//     });
//     console.log(`✅ Email sent: ${info.messageId}`);
//     return info;
//   } catch (error) {
//     console.error('❌ Email send failed:', error);
//     throw error;
//   }
// }

// module.exports = sendEmail;

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // true for port 465, false for 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendEmail(to, subject, text) {
  try {
    const otpMatch = text.match(/\d{6}/); // extract OTP if present
    const otp = otpMatch ? otpMatch[0] : null;

    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; padding:20px; max-width:600px; margin:auto; background:#f9f9f9; border-radius:8px;">
        <h2 style="color:#333; text-align:center;">🔐 Your OTP Code</h2>
        <p style="font-size:16px; color:#555;">
          Use the following One-Time Password (OTP) to complete your login:
        </p>
        <div style="text-align:center; margin:20px 0;">
          <span style="display:inline-block; font-size:24px; font-weight:bold; letter-spacing:4px; color:#2c3e50; background:#eaf4ff; padding:12px 20px; border-radius:6px; border:1px solid #d0e3ff;">
            ${otp || text}
          </span>
        </div>
        <p style="font-size:14px; color:#777;">
          ⚠️ This OTP is valid for <b>10 minutes</b>. Please do not share it with anyone.
        </p>
        <hr style="border:none; border-top:1px solid #eee; margin:20px 0;" />
        <p style="font-size:12px; color:#aaa; text-align:center;">
          This is an automated message, please do not reply.
        </p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: `"OTP Service" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html: htmlTemplate,
    });

    console.log(`✅ Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('❌ Email send failed:', error);
    throw error;
  }
}

module.exports = sendEmail;
