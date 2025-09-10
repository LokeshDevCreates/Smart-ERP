const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();
// Create transporter using Ethereal for testing
const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: process.env.ETHEREAL_USER || 'your_ethereal_user', // replace with your ethereal email
    pass: process.env.ETHEREAL_PASS || 'your_ethereal_pass', // replace with your ethereal password
  },
});

/**
 * Send an email notification
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text body
 * @param {string} [options.html] - Optional HTML body
 */
const sendEmailNotification = async ({ to, subject, text, html }) => {
  try {
    const info = await transporter.sendMail({
      from: '"Smart ERP" <no-reply@smarterp.com>',
      to,
      subject,
      text,
      html,
    });

    console.log('Email sent: %s', info.messageId);

    // For Ethereal preview URL
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

    return info;
  } catch (err) {
    console.error('Error sending email:', err.message);
    throw new Error('Failed to send email');
  }
};

module.exports = { sendEmailNotification };
