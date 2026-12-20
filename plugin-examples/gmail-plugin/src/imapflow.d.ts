// Ambient types for the Deno-only remote modules (imapflow, mailparser), so
// tsc/ts-loader/ts-jest can type-check the lazy `await import(...)` without
// network access. Keep the module specifiers in sync with src/index.ts.
declare module "npm:imapflow" {
  export interface ImapFlowOptions {
    host: string;
    port: number;
    secure: boolean;
    auth: { user: string; pass: string };
    logger?: false | object;
  }

  export interface MailboxLock {
    path?: string;
    release(): void;
  }

  export interface FetchMessageObject {
    uid: number;
    seq?: number;
    source: Uint8Array;
    flags?: Set<string>;
  }

  export interface ListResponse {
    path: string;
    name?: string;
    specialUse?: string;
  }

  export interface CopyResponseObject {
    path: string;
    destination: string;
    uidMap?: Map<number, number>;
  }

  export class ImapFlow {
    constructor(options: ImapFlowOptions);
    connect(): Promise<void>;
    list(): Promise<ListResponse[]>;
    messageMove(
      range: number[] | string,
      destination: string,
      options?: { uid?: boolean }
    ): Promise<CopyResponseObject | false>;
    messageDelete(
      range: number[] | string,
      options?: { uid?: boolean }
    ): Promise<boolean>;
    getMailboxLock(path: string): Promise<MailboxLock>;
    search(
      query: Record<string, unknown>,
      options?: { uid?: boolean }
    ): Promise<number[] | false>;
    fetch(
      range: number[] | string,
      query: Record<string, unknown>,
      options?: { uid?: boolean }
    ): AsyncIterable<FetchMessageObject>;
    logout(): Promise<void>;
  }
}

declare module "npm:mailparser" {
  export interface AddressObject {
    text: string;
  }

  export interface ParsedMail {
    messageId?: string;
    date?: Date;
    from?: AddressObject;
    to?: AddressObject;
    cc?: AddressObject;
    subject?: string;
    text?: string;
    html?: string | false;
  }

  export function simpleParser(source: Uint8Array | string): Promise<ParsedMail>;
}
