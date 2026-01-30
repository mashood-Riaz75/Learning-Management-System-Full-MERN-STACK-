import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config(); // Make sure .env variables are loaded

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Optional: verify connection
transporter.verify((error, success) => {
  if (error) {
    console.log("Mail server error:", error);
  } else {
    console.log("Mail server ready to send messages");
  }
});

export default transporter;

