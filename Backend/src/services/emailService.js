const transporter = require("../config/email");
const logger = require("../utils/logger");

const sendMail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `TaskFlow <${process.env.EMAIL_FROM}>`,
      to, subject, html,
    });
    logger.info(`Email sent to ${to}`);
  } catch (err) {
    logger.error(`Email failed to ${to}: ${err.message}`);
  }
};

const sendWelcomeEmail = (user) =>
  sendMail({
    to: user.email,
    subject: "Welcome to TaskFlow!",
    html: `<h2>Hi ${user.name}!</h2><p>Your account is ready. Start managing your tasks.</p>`,
  });

const sendPasswordResetEmail = (user, resetURL) =>
  sendMail({
    to: user.email,
    subject: "Password Reset Request",
    html: `<p>Reset your password here: <a href="${resetURL}">${resetURL}</a>. Link expires in 1 hour.</p>`,
  });

module.exports = { sendWelcomeEmail, sendPasswordResetEmail };