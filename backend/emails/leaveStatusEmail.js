exports.leaveStatusEmail = ({ employeeName, status, managerRemark }) => {
  const remarkText = managerRemark ? `\n\nManager Remark:\n"${managerRemark}"` : '';
  const text = `Your leave request has been ${status}.${remarkText}`;

  let statusColor = '#EAB308';
  if (status === 'Approved') statusColor = '#22C55E';
  if (status === 'Rejected') statusColor = '#EF4444';

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #4F46E5;">Leave Request Update</h2>
      <p>Hello <strong>${employeeName}</strong>,</p>
      <p>Your leave request status has been updated:</p>
      <div style="padding: 15px; border-radius: 6px; margin: 20px 0; background-color: #F9FAFB; border-left: 5px solid ${statusColor};">
        <p style="margin: 5px 0; font-size: 16px;">Your leave request has been <strong>${status}</strong>.</p>
        ${managerRemark ? `<p style="margin: 5px 0; margin-top: 10px;"><strong>Manager Remark:</strong> "${managerRemark}"</p>` : ''}
      </div>
      <p>Thank you for using the HR System.</p>
    </div>
  `;

  return {
    text,
    html,
    subject: `Leave Request Status Changed to ${status}`,
  };
};
