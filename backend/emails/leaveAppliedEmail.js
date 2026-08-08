exports.leaveAppliedEmail = ({
  managerName,
  employeeName,
  formattedStart,
  formattedEnd,
  loginUrl,
}) => {
  const text = `A new leave request has been submitted.

Employee:
${employeeName}

From:
${formattedStart}

To:
${formattedEnd}

Please login to review.`;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #4F46E5;">New Leave Request</h2>
      <p>Hello ${managerName},</p>
      <p>A new leave request has been submitted for your review.</p>
      <div style="background-color: #F9FAFB; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Employee:</strong> ${employeeName}</p>
        <p style="margin: 5px 0;"><strong>From:</strong> ${formattedStart}</p>
        <p style="margin: 5px 0;"><strong>To:</strong> ${formattedEnd}</p>
      </div>
      <a href="${loginUrl}" style="display: inline-block; background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px;">Review Request</a>
    </div>
  `;

  return {
    text,
    html,
    subject: `New Leave Request - ${employeeName}`,
  };
};
