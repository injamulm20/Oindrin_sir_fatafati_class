import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();


const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, 
  auth: {
    user: process.env.APP_MAIL,      
    pass: process.env.APP_PASSWORD,  
  },
});


const sendMail = async (email, otp) => {
  try {
    const info = await transporter.sendMail({
      from: `"Your App" <${process.env.APP_MAIL}>`,
      to: email,
      subject: "Your Verification OTP",
      text: `Your OTP is ${otp}`,
      html: `
        <div style="
          font-family: Arial, sans-serif;
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
          background: #fafafa;
          width: 320px;
        ">
          <h2 style="color: #333;">🔐 Verification Code</h2>
          <p>Your OTP is:</p>
          <h1 style="background:#eee; padding:10px; border-radius:5px; text-align:center;">
            ${otp}
          </h1>
          <p>Please use this OTP to verify your account.</p>
        </div>
      `,
    });

    console.log("📧 OTP Email Sent →", info.messageId);
  } catch (error) {
    console.error("❌ Error Sending OTP Email:", error);
    throw error; // so caller function can handle it
  }
};

// password reset hoayar por new password ei email a pathabo
const sendMailForPasswordReset = async (email, newPassword) => {
  try {
    const info = await transporter.sendMail({
      from: `"Your App" <${process.env.APP_MAIL}>`,
      to: email,
      subject: "Your Password Has Been Reset",
      text: `Your new temporary password is: ${newPassword}`,
      html: `
        <div style="
          font-family: Arial, sans-serif;
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
          background: #f4faff;
          width: 350px;
        ">
          <h2 style="color: #0057d9;">🔑 Password Reset Successful</h2>
          <p>Your new temporary password:</p>
          <h1 style="
            background:#e8f1ff;
            padding:10px;
            border-radius:5px;
            text-align:center;
            color:#003c99;
          ">
            ${newPassword}
          </h1>
          <p>Please log in using this password and <b>change it immediately</b> from your profile settings.</p>
        </div>
      `,
    });

    console.log("📧 Password Reset Mail Sent →", info.messageId);
  } catch (error) {
    console.error("❌ Error Sending Password Reset Email:", error);
    throw error;
  }
};


export { sendMail, sendMailForPasswordReset };
