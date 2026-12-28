const nodemailer = require('nodemailer');

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    const err = new Error('Gmail SMTP is not configured. Set SMTP_USER and SMTP_PASS (Gmail App Password) in backend/.env.');
    err.statusCode = 503;
    throw err;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function formatAvg(avg) {
  return avg === null || avg === undefined ? '-' : Number(avg).toFixed(1);
}

function summaryRow(label, report) {
  const s = report.stats;
  const range = report.dateRange.start === report.dateRange.end
    ? report.dateRange.start
    : `${report.dateRange.start} to ${report.dateRange.end}`;

  if (s.count === 0) {
    return `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;"><strong>${label}</strong><br/><span style="color:#64748b;font-size:12px;">${range}</span></td>
        <td colspan="4" style="padding:10px;border-bottom:1px solid #e2e8f0;color:#64748b;">No readings logged</td>
      </tr>
    `;
  }

  return `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;"><strong>${label}</strong><br/><span style="color:#64748b;font-size:12px;">${range}</span></td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${s.count}</td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;"><strong>${formatAvg(s.average)}</strong> mg/dl</td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#dc2626;">${s.highest} mg/dl</td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#16a34a;">${s.lowest} mg/dl</td>
    </tr>
  `;
}

function buildHtmlEmail({ userName, selectedDate, daily, monthToDate, monthly }) {
  const dailyList = daily.readings.length > 0
    ? `
      <h3 style="margin:24px 0 8px;color:#0f172a;">Daily Readings (${selectedDate})</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:8px 10px;text-align:left;border-bottom:1px solid #cbd5e1;">Time Slot</th>
            <th style="padding:8px 10px;text-align:right;border-bottom:1px solid #cbd5e1;">Value</th>
          </tr>
        </thead>
        <tbody>
          ${daily.readings
            .map(
              (r) => `
              <tr>
                <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">${r.time_slot}</td>
                <td style="padding:8px 10px;text-align:right;border-bottom:1px solid #e2e8f0;"><strong>${r.glucose_value} mg/dl</strong></td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `
    : `<p style="margin-top:20px;color:#64748b;">No readings logged on ${selectedDate}.</p>`;

  return `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#162326;background:#ffffff;border:1px solid #d7e2e0;border-radius:10px;overflow:hidden;">
      <div style="background:#0f766e;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:20px;">Sweety — Blood Glucose Report</h2>
        <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Report date: ${selectedDate}</p>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 16px;">Hi ${userName || 'there'},</p>
        <p style="margin:0 0 16px;">Here is your blood glucose summary from Sweety:</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:10px;text-align:left;border-bottom:1px solid #cbd5e1;">Report</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #cbd5e1;">Count</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #cbd5e1;">Avg</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #cbd5e1;">High</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #cbd5e1;">Low</th>
            </tr>
          </thead>
          <tbody>
            ${summaryRow('Daily', daily)}
            ${summaryRow('Month-to-Date', monthToDate)}
            ${summaryRow('Previous Month', monthly)}
          </tbody>
        </table>
        ${dailyList}
        <p style="margin:24px 0 0;font-size:12px;color:#64748b;">Sent automatically by Sweety Blood Glucose Tracker.</p>
      </div>
    </div>
  `;
}

function buildTextEmail({ userName, selectedDate, daily, monthToDate, monthly }) {
  const line = (label, r) => {
    if (r.stats.count === 0) return `${label} (${r.dateRange.start} - ${r.dateRange.end}): No readings`;
    return `${label} (${r.dateRange.start} - ${r.dateRange.end}): ${r.stats.count} readings | Avg ${formatAvg(r.stats.average)} | High ${r.stats.highest} | Low ${r.stats.lowest} mg/dl`;
  };
  const dailyLines = daily.readings.length
    ? daily.readings.map((r) => `  - ${r.time_slot}: ${r.glucose_value} mg/dl`).join('\n')
    : '  (No readings)';

  return [
    `Sweety — Blood Glucose Report (${selectedDate})`,
    `Hi ${userName || 'there'},`,
    '',
    line('Daily', daily),
    line('Month-to-Date', monthToDate),
    line('Previous Month', monthly),
    '',
    `Daily readings (${selectedDate}):`,
    dailyLines,
  ].join('\n');
}

async function sendReportEmail({ to, userName, selectedDate, daily, monthToDate, monthly }) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await transporter.sendMail({
    from: `"Sweety Glucose Tracker" <${from}>`,
    to,
    subject: `Sweety Blood Glucose Report — ${selectedDate}`,
    text: buildTextEmail({ userName, selectedDate, daily, monthToDate, monthly }),
    html: buildHtmlEmail({ userName, selectedDate, daily, monthToDate, monthly }),
  });
}

async function sendPatientAssignedEmail({ to, patientName, doctorName, doctorEmail }) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  const text = [
    `Hi ${patientName || 'there'},`,
    '',
    `${doctorName} (${doctorEmail}) has added you to their patient list on Sweety Blood Glucose Tracker.`,
    'They can now view your daily, month-to-date, and monthly glucose reports to help monitor your progress.',
    '',
    'If you did not expect this, please contact your doctor or reply to this email.',
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#162326;background:#ffffff;border:1px solid #d7e2e0;border-radius:10px;overflow:hidden;">
      <div style="background:#0f766e;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:20px;">Sweety — Doctor Assignment Notice</h2>
      </div>
      <div style="padding:24px;line-height:1.6;font-size:14px;">
        <p style="margin:0 0 12px;">Hi ${patientName || 'there'},</p>
        <p style="margin:0 0 14px;">
          <strong>${doctorName}</strong> (${doctorEmail}) has added you to their patient list on
          <strong>Sweety Blood Glucose Tracker</strong>.
        </p>
        <p style="margin:0 0 16px;color:#475569;">
          They can now view your daily, month-to-date, and monthly glucose reports to help monitor your readings.
        </p>
        <p style="margin:20px 0 0;font-size:12px;color:#64748b;">
          If you did not expect this assignment, please contact your doctor.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Sweety Glucose Tracker" <${from}>`,
    to,
    subject: `You have been assigned to ${doctorName} on Sweety`,
    text,
    html,
  });
}

module.exports = {
  sendReportEmail,
  sendPatientAssignedEmail,
};
