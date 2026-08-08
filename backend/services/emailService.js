const nodemailer = require('nodemailer');
const { welcomeEmail } = require('../emails/welcomeEmail');
const { leaveAppliedEmail } = require('../emails/leaveAppliedEmail');
const { leaveStatusEmail } = require('../emails/leaveStatusEmail');

const createTransporter = () => {
  const host = process.env.EMAIL_HOST;
  const port = process.env.EMAIL_PORT;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!host || !user || !pass) {
    console.log('✉️ SMTP details not fully set. Falling back to Console Email Logger.');
    return {
      sendMail: async (options) => {
        console.log('\n==================================================');
        console.log('📧 SIMULATED EMAIL SENT:');
        console.log(`From: ${options.from}`);
        console.log(`To: ${options.to}`);
        console.log(`Subject: ${options.subject}`);
        console.log('--------------------------------------------------');
        console.log(options.text);
        console.log('==================================================\n');
        return { messageId: 'simulated-id-' + Date.now() };
      },
    };
  }

  return nodemailer.createTransport({
    host,
    port: parseInt(port, 10) || 587,
    auth: {
      user,
      pass,
    },
  });
};

const sendMail = async (options) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@leavemgmt.com',
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error('📧 Error sending email:', error);
    return null;
  }
};

exports.sendWelcomeEmail = async (employeeEmail, employeeName, defaultPassword) => {
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
  const template = welcomeEmail({
    employeeName,
    employeeEmail,
    defaultPassword,
    loginUrl,
  });

  return sendMail({
    to: employeeEmail,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });
};

exports.sendLeaveAppliedEmail = async (
  managerEmail,
  managerName,
  employeeName,
  startDate,
  endDate
) => {
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  const formattedStart = new Date(startDate).toLocaleDateString('en-US', options);
  const formattedEnd = new Date(endDate).toLocaleDateString('en-US', options);

  const template = leaveAppliedEmail({
    managerName,
    employeeName,
    formattedStart,
    formattedEnd,
    loginUrl,
  });

  return sendMail({
    to: managerEmail,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });
};

exports.sendLeaveStatusChangedEmail = async (
  employeeEmail,
  employeeName,
  status,
  managerRemark
) => {
  const template = leaveStatusEmail({ employeeName, status, managerRemark });

  return sendMail({
    to: employeeEmail,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });
};
