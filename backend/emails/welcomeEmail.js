exports.welcomeEmail = ({ employeeName, employeeEmail, defaultPassword, loginUrl }) => {
  const text = `Welcome to the Company.

Your account has been created.

Email:
${employeeEmail}

Password:
${defaultPassword}

Please login and change your password immediately.

Login here: ${loginUrl}`;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #4F46E5;">Welcome to the Company!</h2>
      <p>Hello <strong>${employeeName}</strong>,</p>
      <p>Your account has been created. Please use the credentials below to log in:</p>
      <div style="background-color: #F9FAFB; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Email:</strong> ${employeeEmail}</p>
        <p style="margin: 5px 0;"><strong>Password:</strong> ${defaultPassword}</p>
      </div>
      <p>Please login and change your password immediately.</p>
      <a href="${loginUrl}" style="display: inline-block; background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px;">Login Now</a>
    </div>
  `;

  return { text, html, subject: 'Welcome to the Company - Account Created' };
};
