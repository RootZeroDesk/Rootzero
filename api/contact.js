/* Contact endpoint: receives the brief, validates it, and emails it to the
   studio inbox through Resend. Configured with environment variables:
   RESEND_API_KEY (required), CONTACT_TO (optional), CONTACT_FROM (optional).
   With Resend's test sender, CONTACT_TO must be the account owner's email. */

const TO = process.env.CONTACT_TO || "rootzero.desk@gmail.com";
const FROM = process.env.CONTACT_FROM || "Root Zero <onboarding@resend.dev>";

const LIMITS = { name: 120, email: 200, phone: 40, service: 120, message: 6000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid request body." });
    }
  }
  if (!body || typeof body !== "object") {
    return res.status(400).json({ error: "Invalid request body." });
  }

  // Honeypot: real visitors never fill this. Pretend success to bots.
  if (String(body.company || "").trim()) {
    return res.status(200).json({ ok: true });
  }

  const clean = (key) => String(body[key] || "").trim();
  const name = clean("name");
  const email = clean("email");
  const phone = clean("phone");
  const service = clean("service");
  const message = clean("message");

  if (!name || !email || !phone || !service || !message) {
    return res.status(400).json({ error: "Please fill in every required field." });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  for (const [key, value] of Object.entries({ name, email, phone, service, message })) {
    if (value.length > LIMITS[key]) {
      return res.status(400).json({ error: "One of the fields is too long." });
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set.");
    return res.status(500).json({ error: "Email is not configured yet." });
  }

  const subject = `Enquiry: ${service} (${name})`;
  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Service: ${service}`,
    "",
    message,
  ];
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#15251e">
      <h2 style="margin:0 0 16px">New enquiry</h2>
      <p style="margin:0 0 6px"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0 0 6px"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin:0 0 6px"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p style="margin:0 0 16px"><strong>Service:</strong> ${escapeHtml(service)}</p>
      <hr style="border:0;border-top:1px solid #ddd;margin:16px 0" />
      <p style="white-space:pre-wrap;margin:0">${escapeHtml(message)}</p>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject,
        text: lines.join("\n"),
        html,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend rejected the message:", response.status, detail.slice(0, 500));
      return res.status(502).json({ error: "Could not send the enquiry right now." });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Contact form send failed:", error);
    return res.status(500).json({ error: "Could not send the enquiry right now." });
  }
}
