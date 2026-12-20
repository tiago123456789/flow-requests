// Ambient types for the Deno-only remote module (nodemailer), so
// tsc/ts-loader/ts-jest can type-check the lazy `await import(...)` without
// network access. Keep the module specifier in sync with src/index.ts.
declare module "npm:nodemailer" {
  export interface SendMailOptions {
    from?: string;
    to?: string;
    cc?: string;
    bcc?: string;
    replyTo?: string;
    subject?: string;
    text?: string;
    html?: string;
  }

  export interface SentMessageInfo {
    messageId: string;
    accepted: Array<string | { address: string }>;
    rejected: Array<string | { address: string }>;
    response: string;
  }

  export interface Transporter {
    sendMail(options: SendMailOptions): Promise<SentMessageInfo>;
    close(): void;
  }

  export function createTransport(options: Record<string, unknown>): Transporter;

  const nodemailer: { createTransport: typeof createTransport };
  export default nodemailer;
}
