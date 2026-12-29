const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(label)}</strong><br/><span style="color:#64748b;font-size:12px;">${escapeHtml(range)}</span></td>
        <td colspan="4" style="padding:10px;border-bottom:1px solid #e2e8f0;color:#64748b;">No readings logged</td>
      </tr>
    `;
  }

  return `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(label)}</strong><br/><span style="color:#64748b;font-size:12px;">${escapeHtml(range)}</span></td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${Number(s.count)}</td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;"><strong>${escapeHtml(formatAvg(s.average))}</strong> mg/dl</td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#dc2626;">${Number(s.highest)} mg/dl</td>
      <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#16a34a;">${Number(s.lowest)} mg/dl</td>
    </tr>
  `;
}

function buildHtmlEmail({ userName, selectedDate, daily, monthToDate, monthly }) {
  const safeName = escapeHtml(userName || 'there');
  const safeDate = escapeHtml(selectedDate);

  const dailyList = daily.readings.length > 0
    ? `
      <h3 style="margin:24px 0 8px;color:#0f172a;">Daily Readings (${safeDate})</h3>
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
                <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">${escapeHtml(r.time_slot)}</td>
                <td style="padding:8px 10px;text-align:right;border-bottom:1px solid #e2e8f0;"><strong>${Number(r.glucose_value)} mg/dl</strong></td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `
    : `<p style="margin-top:20px;color:#64748b;">No readings logged on ${safeDate}.</p>`;

  return `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#162326;background:#ffffff;border:1px solid #d7e2e0;border-radius:10px;overflow:hidden;">
      <div style="background:#0f766e;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:20px;">Sweety — Blood Glucose Report</h2>
        <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Report date: ${safeDate}</p>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 16px;">Hi ${safeName},</p>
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
    `${doctorName} (${doctorEmail}) has requested access to view your glucose reports on Sweety Blood Glucose Tracker.`,
    'Log in to Sweety and open the Home page to approve or decline this request. Your reports stay private until you approve.',
    '',
    'If you did not expect this, simply decline the request.',
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#162326;background:#ffffff;border:1px solid #d7e2e0;border-radius:10px;overflow:hidden;">
      <div style="background:#0f766e;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:20px;">Sweety — Doctor Access Request</h2>
      </div>
      <div style="padding:24px;line-height:1.6;font-size:14px;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(patientName || 'there')},</p>
        <p style="margin:0 0 14px;">
          <strong>${escapeHtml(doctorName)}</strong> (${escapeHtml(doctorEmail)}) has requested access to view your glucose reports on
          <strong>Sweety Blood Glucose Tracker</strong>.
        </p>
        <p style="margin:0 0 16px;color:#475569;">
          Your readings remain private until you log in to Sweety and <strong>approve</strong> this request on your Home page.
        </p>
        <p style="margin:20px 0 0;font-size:12px;color:#64748b;">
          If you did not expect this request, you can safely decline or ignore it.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Sweety Glucose Tracker" <${from}>`,
    to,
    subject: `Access request from ${doctorName} on Sweety`,
    text,
    html,
  });
}

module.exports = {
  escapeHtml,
  buildHtmlEmail,
  sendReportEmail,
  sendPatientAssignedEmail,
};
