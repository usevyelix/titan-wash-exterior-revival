const MAX_FIELD_LENGTH = 3000;

export const config = {
  runtime: "edge"
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const normalizeField = (value) => String(value || "").trim().slice(0, MAX_FIELD_LENGTH);

const isLikelyEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const parseBody = async (request) => {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return request.json();
  }

  const formData = await request.formData();
  return Object.fromEntries(formData.entries());
};

const jsonResponse = (body, init = {}) =>
  Response.json(body, {
    headers: {
      "Cache-Control": "no-store",
      ...(init.headers || {})
    },
    status: init.status || 200
  });

export default async function handler(request) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  const siteName = process.env.SITE_NAME || "Website";

  if (!resendApiKey || !to || !from) {
    console.error("Contact form is missing required email environment variables.");
    return jsonResponse({ ok: false, error: "Email is not configured." }, { status: 500 });
  }

  let body;

  try {
    body = await parseBody(request);
  } catch (error) {
    return jsonResponse({ ok: false, error: "Invalid form submission." }, { status: 400 });
  }

  if (normalizeField(body["bot-field"])) {
    return jsonResponse({ ok: true });
  }

  const lead = {
    name: normalizeField(body.name),
    phone: normalizeField(body.phone),
    email: normalizeField(body.email),
    service: normalizeField(body.service),
    location: normalizeField(body.location),
    message: normalizeField(body.message)
  };

  if (!lead.name || !lead.phone || !lead.service) {
    return jsonResponse({ ok: false, error: "Name, phone, and service are required." }, { status: 400 });
  }

  const submittedAt = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Chicago"
  });

  const subject = `New ${siteName} quote request from ${lead.name}`;
  const text = [
    `New quote request from ${siteName}`,
    "",
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || "Not provided"}`,
    `Service: ${lead.service}`,
    `Property location: ${lead.location || "Not provided"}`,
    "",
    "Message:",
    lead.message || "Not provided",
    "",
    `Submitted: ${submittedAt}`
  ].join("\n");
  const html = `
    <div style="font-family: Arial, sans-serif; color: #171717; line-height: 1.5;">
      <h2 style="margin: 0 0 12px;">New quote request from ${escapeHtml(siteName)}</h2>
      <table cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%; max-width: 640px;">
        <tr><td style="padding: 8px 0; font-weight: 700;">Name</td><td style="padding: 8px 0;">${escapeHtml(lead.name)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 700;">Phone</td><td style="padding: 8px 0;">${escapeHtml(lead.phone)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 700;">Email</td><td style="padding: 8px 0;">${escapeHtml(lead.email || "Not provided")}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 700;">Service</td><td style="padding: 8px 0;">${escapeHtml(lead.service)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 700;">Location</td><td style="padding: 8px 0;">${escapeHtml(lead.location || "Not provided")}</td></tr>
      </table>
      <h3 style="margin: 18px 0 8px;">Message</h3>
      <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(lead.message || "Not provided")}</p>
      <p style="margin: 18px 0 0; color: #555;">Submitted: ${escapeHtml(submittedAt)}</p>
    </div>
  `;
  const payload = {
    from: `${siteName} <${from}>`,
    to,
    subject,
    text,
    html
  };

  if (lead.email && isLikelyEmail(lead.email)) {
    payload.reply_to = lead.email;
  }

  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const resendResult = await resendResponse.json().catch(() => ({}));

  if (!resendResponse.ok) {
    console.error("Resend email failed:", resendResult);
    return jsonResponse({ ok: false, error: "Email could not be sent." }, { status: 502 });
  }

  const acceptsJson = request.headers.get("accept")?.includes("application/json");

  if (!acceptsJson) {
    return Response.redirect(new URL("/thank-you.html", request.url), 303);
  }

  return jsonResponse({ ok: true, id: resendResult.id || null });
}
