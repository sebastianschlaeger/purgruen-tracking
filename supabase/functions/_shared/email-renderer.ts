import { getEmailSubject, getEmailHeadline, getEmailMessage, getEmailIcon } from "./status-labels.ts";

interface EmailData {
  trigger: string;
  orderNumber: string;
  trackingNumber: string;
  customerName: string;
  shippingAddress: string;
  statusDetails?: string;
  items: { title: string; quantity: number }[];
  trackingUrl: string;
}

// Logo hosted on Cloudflare Pages (will be uploaded during frontend deploy)
const LOGO_URL = "https://tracking.purgruen.de/logo.png";

export function renderTrackingEmail(data: EmailData): { subject: string; html: string } {
  const subject = getEmailSubject(data.trigger, data.orderNumber);
  const headline = getEmailHeadline(data.trigger);
  const message = getEmailMessage(data.trigger, data.statusDetails);
  const icon = getEmailIcon(data.trigger);

  const itemsHtml = data.items.map(item => `
    <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f0f0f0;">
      <div style="width:44px;height:44px;background:#e8f5e9;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:20px;">🌿</div>
      <div>
        <div style="font-size:14px;font-weight:500;">${escapeHtml(item.title)}</div>
        <div style="font-size:12px;color:#666;">Menge: ${item.quantity}</div>
      </div>
    </div>
  `).join("");

  const deliveredHelpHtml = data.trigger === "delivered" ? `
    <div style="background:#fff8e1;border-radius:8px;padding:16px;border:1px solid #ffe082;margin-top:24px;">
      <div style="font-size:14px;font-weight:600;margin-bottom:4px;">Paket nicht erhalten?</div>
      <div style="font-size:13px;color:#666;">Falls du dein Paket nicht finden kannst, kontaktiere uns unter <a href="mailto:info@purgruen.de" style="color:#2d6a2e;">info@purgruen.de</a></div>
    </div>
  ` : "";

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:480px;margin:0 auto;background:#fff;">
    <!-- Header -->
    <div style="background:#fff;padding:24px;text-align:center;border-bottom:1px solid #eee;">
      <img src="${LOGO_URL}" alt="Purgruen" style="height:36px;width:auto;">
    </div>
    <!-- Body -->
    <div style="padding:32px 24px;">
      <div style="text-align:center;margin-bottom:24px;">
        <div style="font-size:48px;margin-bottom:12px;">${icon}</div>
        <h1 style="font-size:20px;font-weight:700;margin:0 0 8px;">${escapeHtml(headline)}</h1>
        <p style="font-size:14px;color:#666;margin:0;">${escapeHtml(message)}</p>
      </div>
      <!-- Tracking Box -->
      <div style="background:#f0f9f0;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #c8e6c9;">
        <div style="font-size:12px;color:#666;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Tracking-Nummer</div>
        <div style="font-size:15px;font-weight:600;margin-bottom:16px;font-family:monospace;">${escapeHtml(data.trackingNumber)}</div>
        <a href="${escapeHtml(data.trackingUrl)}" style="display:block;text-align:center;padding:14px;background:#2d6a2e;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">Sendung verfolgen</a>
      </div>
      <!-- Order Items -->
      <div style="margin-bottom:24px;">
        <div style="font-size:14px;font-weight:700;margin-bottom:12px;">Deine Bestellung ${escapeHtml(data.orderNumber)}</div>
        ${itemsHtml}
      </div>
      <!-- Address -->
      <div style="background:#fafafa;border-radius:8px;padding:16px;">
        <div style="font-size:12px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Lieferadresse</div>
        <div style="font-size:14px;line-height:1.5;">${escapeHtml(data.shippingAddress).replace(/, /g, "<br>")}</div>
      </div>
      ${deliveredHelpHtml}
    </div>
    <!-- Footer -->
    <div style="background:#fafafa;padding:20px 24px;text-align:center;border-top:1px solid #eee;">
      <div style="font-size:12px;color:#999;line-height:1.6;">
        Du erhaeltst diese Email, weil du bei purgruen bestellt hast.<br>
        <a href="https://purgruen.de/pages/impressum" style="color:#2d6a2e;text-decoration:none;">Impressum</a> &middot;
        <a href="https://purgruen.de/pages/datenschutz" style="color:#2d6a2e;text-decoration:none;">Datenschutz</a>
      </div>
    </div>
  </div>
</body></html>`;

  return { subject, html };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
