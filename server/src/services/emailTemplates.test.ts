import { renderNotificationEmail } from "./emailTemplates";

describe("notification email templates", () => {
  it("renders text and escaped HTML", () => {
    const result = renderNotificationEmail({
      title: "<Ticket updated>",
      message: "Status <resolved>",
      ticketNumber: "RES-1001",
    });

    expect(result.subject).toContain("Ticket updated");
    expect(result.text).toContain("Status <resolved>");
    expect(result.html).toContain("&lt;Ticket updated&gt;");
    expect(result.html).not.toContain("<Ticket updated>");
  });
});
