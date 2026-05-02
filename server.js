/**
 * MailCommand Backend Server
 * Express + Nodemailer with real SMTP, batching, and rate control
 * Run: node server.js
 */

const express    = require("express");
const nodemailer = require("nodemailer");
const cors       = require("cors");

const app  = express();
const PORT = 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));

// ─── Helper: sleep ────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Helper: replace merge tags ───────────────────────────────────────────────
function replaceMergeTags(template, recipient) {
  return template
    .replace(/\{\{first_name\}\}/g,  recipient.name?.split(" ")[0] || "Friend")
    .replace(/\{\{last_name\}\}/g,   recipient.name?.split(" ")[1] || "")
    .replace(/\{\{email\}\}/g,       recipient.email)
    .replace(/\{\{full_name\}\}/g,   recipient.name || "Friend");
}

// ─── Helper: build full HTML email ────────────────────────────────────────────
function buildEmailHtml(bodyHtml, design, recipient, unsubLink) {
  const body = replaceMergeTags(bodyHtml, recipient);
  const styledBody = body.replace(
    /<a href='#' class='btn'>(.*?)<\/a>/g,
    `<a href="$1" style="display:inline-block;background:${design.buttonBg};color:${design.buttonTextColor};padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:700;margin-top:12px;">$1</a>`
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Email</title>
</head>
<body style="margin:0;padding:0;background:${design.bgColor};font-family:${design.fontFamily};">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${design.bgColor};padding:20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${design.containerBg};border-radius:${design.borderRadius}px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:${design.headerBg};padding:${design.padding}px;text-align:center;">
              <h1 style="color:${design.headerTextColor};margin:0;font-size:24px;font-family:${design.fontFamily};">Your Brand</h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:${design.padding}px;color:${design.textColor};font-size:${design.fontSize}px;line-height:1.7;font-family:${design.fontFamily};">
              ${styledBody}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:${design.headerBg}22;padding:20px;text-align:center;font-size:12px;color:${design.textColor}88;font-family:${design.fontFamily};">
              <a href="${unsubLink}" style="color:${design.accentColor};text-decoration:none;">Unsubscribe</a>
              &nbsp;·&nbsp; Privacy Policy &nbsp;·&nbsp; © ${new Date().getFullYear()}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── ROUTE: Test SMTP Connection ──────────────────────────────────────────────
app.post("/api/test-smtp", async (req, res) => {
  const { host, port, user, pass, secure } = req.body;

  if (!host || !user || !pass) {
    return res.status(400).json({ success: false, message: "Host, username and password are required." });
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port:   parseInt(port) || 587,
      secure: secure === true,
      auth:   { user, pass },
      tls:    { rejectUnauthorized: false }, // allows self-signed certs
      connectionTimeout: 8000,
      greetingTimeout:   5000,
    });

    await transporter.verify();
    return res.json({ success: true, message: "SMTP connection successful! ✓" });

  } catch (err) {
    console.error("SMTP test failed:", err.message);
    return res.status(400).json({
      success: false,
      message: `Connection failed: ${err.message}`,
    });
  }
});

// ─── ROUTE: Send Campaign (with SSE progress streaming) ───────────────────────
// Uses Server-Sent Events so the browser gets live progress updates
app.post("/api/send-campaign", async (req, res) => {
  const {
    smtp,
    subject,
    preheader,
    bodyHtml,
    design,
    recipients,
    batchSize,
    batchDelay,     // seconds between batches
    emailsPerMinute,
  } = req.body;

  // ── Validation ──────────────────────────────────────────────────────────────
  if (!smtp?.host || !smtp?.user || !smtp?.pass) {
    return res.status(400).json({ success: false, message: "SMTP not configured." });
  }
  if (!subject) {
    return res.status(400).json({ success: false, message: "Subject line is required." });
  }
  if (!recipients || recipients.length === 0) {
    return res.status(400).json({ success: false, message: "No recipients." });
  }

  // ── Set up SSE headers so progress streams to browser ───────────────────────
  res.setHeader("Content-Type",  "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection",    "keep-alive");
  res.flushHeaders();

  // Helper to push an SSE event
  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  // ── Build Nodemailer transporter ─────────────────────────────────────────────
  let transporter;
  try {
    transporter = nodemailer.createTransport({
      host:   smtp.host,
      port:   parseInt(smtp.port) || 587,
      secure: smtp.secure === true,
      auth:   { user: smtp.user, pass: smtp.pass },
      tls:    { rejectUnauthorized: false },
    });
    await transporter.verify();
  } catch (err) {
    send({ type: "error", message: `SMTP connection failed: ${err.message}` });
    return res.end();
  }

  // ── Sending loop ─────────────────────────────────────────────────────────────
  const total        = recipients.length;
  const safeBatch    = Math.max(1, parseInt(batchSize)    || 10);
  const safeDelay    = Math.max(1, parseInt(batchDelay)   || 5) * 1000;  // to ms
  const perMinute    = Math.max(1, parseInt(emailsPerMinute) || 60);
  const delayPerEmail = Math.floor(60000 / perMinute); // ms between individual emails

  let sentCount  = 0;
  let failCount  = 0;
  const errors   = [];

  send({ type: "start", total });

  for (let i = 0; i < total; i++) {
    const recipient   = recipients[i];
    const unsubLink   = `http://localhost:3001/unsubscribe?email=${encodeURIComponent(recipient.email)}`;
    const htmlContent = buildEmailHtml(bodyHtml, design, recipient, unsubLink);
    const textContent = replaceMergeTags(
      bodyHtml.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
      recipient
    );

    try {
      await transporter.sendMail({
        from:    `"${smtp.fromName || "MailCommand"}" <${smtp.fromEmail || smtp.user}>`,
        to:      `"${recipient.name}" <${recipient.email}>`,
        subject: replaceMergeTags(subject, recipient),
        html:    htmlContent,
        text:    textContent,
        headers: {
          "X-Mailer":       "MailCommand v1.0",
          "List-Unsubscribe": `<${unsubLink}>`,
          ...(preheader ? { "X-Preview-Text": preheader } : {}),
        },
      });

      sentCount++;
      send({
        type:       "progress",
        sent:       sentCount,
        failed:     failCount,
        total,
        percent:    Math.round((sentCount + failCount) / total * 100),
        lastEmail:  recipient.email,
      });

    } catch (err) {
      failCount++;
      errors.push({ email: recipient.email, error: err.message });
      send({
        type:      "progress",
        sent:      sentCount,
        failed:    failCount,
        total,
        percent:   Math.round((sentCount + failCount) / total * 100),
        lastEmail: recipient.email,
        lastError: err.message,
      });
    }

    // ── Rate limiting: pause per email based on emailsPerMinute ────────────────
    if (i < total - 1) {
      await sleep(delayPerEmail);
    }

    // ── Batch pause: after every N emails, pause for batchDelay seconds ────────
    const positionInBatch = (i + 1) % safeBatch;
    if (positionInBatch === 0 && i < total - 1) {
      send({ type: "batch_pause", pauseSeconds: batchDelay, batchNumber: Math.floor((i + 1) / safeBatch) });
      await sleep(safeDelay);
    }
  }

  // ── Done ─────────────────────────────────────────────────────────────────────
  send({ type: "done", sent: sentCount, failed: failCount, errors });
  res.end();
});

// ─── ROUTE: Unsubscribe (placeholder) ─────────────────────────────────────────
app.get("/unsubscribe", (req, res) => {
  const { email } = req.query;
  res.send(`
    <html><body style="font-family:Arial;text-align:center;padding:60px;background:#0a0c14;color:#e2e8f0;">
      <h2 style="color:#00d4ff;">Unsubscribed</h2>
      <p>${email} has been removed from the mailing list.</p>
    </body></html>
  `);
});

// ─── ROUTE: Health check ──────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅  MailCommand Server running at http://localhost:${PORT}`);
  console.log(`    Test SMTP:     POST http://localhost:${PORT}/api/test-smtp`);
  console.log(`    Send Campaign: POST http://localhost:${PORT}/api/send-campaign`);
  console.log(`    Health:        GET  http://localhost:${PORT}/api/health\n`);
});
