export function renderNotificationEmail(input: {
  title: string;
  message: string;
  ticketNumber?: string;
}) {
  const safeTicket = input.ticketNumber ? ` (${input.ticketNumber})` : "";
  const subject = `${input.title}${safeTicket}`;
  const text = `${input.title}\n\n${input.message}\n\nResolveIT`;
  const html = `
    <div style="font-family:Arial,sans-serif;color:#1e293b">
      <h2 style="margin-bottom:8px">${escapeHtml(input.title)}</h2>
      ${input.ticketNumber ? `<p style="color:#64748b">${escapeHtml(input.ticketNumber)}</p>` : ""}
      <p>${escapeHtml(input.message)}</p>
      <p style="margin-top:24px;font-weight:bold">ResolveIT</p>
    </div>
  `;
  return { subject, text, html };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
