import { Resend } from "resend";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}

class NoopEmailProvider implements EmailProvider {
  async send(): Promise<void> {}
}

class ResendEmailProvider implements EmailProvider {
  constructor(
    private readonly resend: Resend,
    private readonly from: string,
  ) {}

  async send(message: EmailMessage): Promise<void> {
    await this.resend.emails.send({
      from: this.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  }
}

export function createEmailProvider(): EmailProvider {
  if (process.env.EMAIL_PROVIDER !== "resend") {
    return new NoopEmailProvider();
  }
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.warn("Resend email provider is incomplete; email delivery is disabled");
    return new NoopEmailProvider();
  }
  return new ResendEmailProvider(
    new Resend(process.env.RESEND_API_KEY),
    process.env.EMAIL_FROM,
  );
}
