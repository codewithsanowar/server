import { createTransport } from "nodemailer";

const sendMail = async (email, subject, data) => {
  const transport = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // ✅ REQUIRED for 465
    auth: {
      user: process.env.Gmail,   // rename for clarity
      pass: process.env.Password,   // must be APP PASSWORD
    },
  });

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>OTP Verification</title>
</head>
<body style="font-family: Arial; text-align:center;">
  <h1 style="color:red;">OTP Verification</h1>
  <p>Hello ${data.name}, your OTP is:</p>
  <h2 style="color:#7b68ee;">${data.otp}</h2>
</body>
</html>`;

  await transport.sendMail({
    from: process.env.Gmail,
    to: email,
    subject,
    html,
  });
};

export default sendMail;