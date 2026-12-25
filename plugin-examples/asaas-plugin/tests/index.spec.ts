import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsaasPlugin from "../src/index";

const connection: Record<string, string> = {
  apiKey: "apiKey value",
  baseUrl: "https://service.test",
};
const expectedHeaders: Record<string, string> = {
  access_token: "apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://service.test/v3";

interface Case {
  action: string;
  settings: Record<string, string>;
  method: string;
  url: string;
  body?: unknown;
  bodyType?: string;
}

const cases: Case[] = [
  {
    action: "createCustomer",
    settings: {
      customerName: "customerName value",
      cpfCnpj: "cpfCnpj value",
      email: "email value",
      phone: "phone value",
      externalReference: "externalReference value",
    },
    method: "POST",
    url: "https://service.test/v3/customers",
    body: {
      name: "customerName value",
      cpfCnpj: "cpfCnpj value",
      email: "email value",
      mobilePhone: "phone value",
      externalReference: "externalReference value",
    },
  },
  {
    action: "listCustomers",
    settings: { email: "email value", cpfCnpj: "cpfCnpj value", limit: "7", offset: "7" },
    method: "GET",
    url: "https://service.test/v3/customers?email=email+value&cpfCnpj=cpfCnpj+value&limit=7&offset=7",
  },
  {
    action: "getCustomer",
    settings: { customerId: "customerId value" },
    method: "GET",
    url: "https://service.test/v3/customers/customerId%20value",
  },
  {
    action: "updateCustomer",
    settings: {
      customerId: "customerId value",
      customerName: "customerName value",
      email: "email value",
      phone: "phone value",
    },
    method: "PUT",
    url: "https://service.test/v3/customers/customerId%20value",
    body: { name: "customerName value", email: "email value", mobilePhone: "phone value" },
  },
  {
    action: "createPayment",
    settings: {
      customerId: "customerId value",
      billingType: "PIX",
      value: "7",
      dueDate: "dueDate value",
      paymentDescription: "paymentDescription value",
      externalReference: "externalReference value",
    },
    method: "POST",
    url: "https://service.test/v3/payments",
    body: {
      customer: "customerId value",
      billingType: "PIX",
      value: 7,
      dueDate: "dueDate value",
      description: "paymentDescription value",
      externalReference: "externalReference value",
    },
  },
  {
    action: "getPayment",
    settings: { paymentId: "paymentId value" },
    method: "GET",
    url: "https://service.test/v3/payments/paymentId%20value",
  },
  {
    action: "listPayments",
    settings: {
      customerId: "customerId value",
      paymentStatus: "paymentStatus value",
      externalReference: "externalReference value",
      limit: "7",
      offset: "7",
    },
    method: "GET",
    url: "https://service.test/v3/payments?customer=customerId+value&status=paymentStatus+value&externalReference=externalReference+value&limit=7&offset=7",
  },
  {
    action: "getPixQrCode",
    settings: { paymentId: "paymentId value" },
    method: "GET",
    url: "https://service.test/v3/payments/paymentId%20value/pixQrCode",
  },
  {
    action: "getBoletoLine",
    settings: { paymentId: "paymentId value" },
    method: "GET",
    url: "https://service.test/v3/payments/paymentId%20value/identificationField",
  },
  {
    action: "refundPayment",
    settings: {
      paymentId: "paymentId value",
      value: "7",
      paymentDescription: "paymentDescription value",
    },
    method: "POST",
    url: "https://service.test/v3/payments/paymentId%20value/refund",
    body: { value: 7, description: "paymentDescription value" },
  },
  {
    action: "deletePayment",
    settings: { paymentId: "paymentId value" },
    method: "DELETE",
    url: "https://service.test/v3/payments/paymentId%20value",
  },
  {
    action: "createSubscription",
    settings: {
      customerId: "customerId value",
      billingType: "PIX",
      value: "7",
      nextDueDate: "nextDueDate value",
      cycle: "WEEKLY",
      paymentDescription: "paymentDescription value",
      externalReference: "externalReference value",
    },
    method: "POST",
    url: "https://service.test/v3/subscriptions",
    body: {
      customer: "customerId value",
      billingType: "PIX",
      value: 7,
      nextDueDate: "nextDueDate value",
      cycle: "WEEKLY",
      description: "paymentDescription value",
      externalReference: "externalReference value",
    },
  },
  {
    action: "listSubscriptions",
    settings: { customerId: "customerId value", limit: "7", offset: "7" },
    method: "GET",
    url: "https://service.test/v3/subscriptions?customer=customerId+value&limit=7&offset=7",
  },
  {
    action: "cancelSubscription",
    settings: { subscriptionId: "subscriptionId value" },
    method: "DELETE",
    url: "https://service.test/v3/subscriptions/subscriptionId%20value",
  },
  {
    action: "getBalance",
    settings: {},
    method: "GET",
    url: "https://service.test/v3/finance/balance",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new AsaasPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("AsaasPlugin", () => {
  let fetchMock: jest.Mock<(url: string, init?: any) => Promise<Response>>;
  let response: () => Response;

  beforeEach(() => {
    response = () => json({ id: 1 });
    let calls = 0;
    fetchMock = jest.fn(async () =>
      tokenResponse && calls++ === 0 ? json(tokenResponse) : response()
    );
    (globalThis as any).fetch = fetchMock;
  });

  const lastRequest = () => fetchMock.mock.calls[fetchMock.mock.calls.length - 1]!;

  it("declares a valid config driven by the action setting", () => {
    const { name, type, properties } = plugin().getConfig();
    expect(name).toBe("AsaasPlugin");
    expect(type).toBe(name);
    expect(properties[0]!.name).toBe("action");
    expect(properties[0]!.options!.map((option) => option.value)).toEqual([
      ...cases.map(({ action }) => action),
      ...(hasCustomRequest ? ["customRequest"] : []),
    ]);
    expect(properties.every((property: any) => property.info)).toBe(true);
  });

  it.each(cases)("$action sends the expected request", async ({ action, settings, method, url, body, bodyType }) => {
    const result = await run({ ...connection, ...settings, action });
    expect(result).toEqual({ ok: true, data: { id: 1 } });

    const [requestedUrl, init] = lastRequest();
    expect(requestedUrl).toBe(url);
    expect(init.method).toBe(method);
    expect(init.headers).toMatchObject(expectedHeaders);
    if (body === undefined) {
      expect(init.body).toBeUndefined();
    } else if (bodyType === "multipart") {
      expect([...init.body.keys()].sort()).toEqual(Object.keys(body as object).sort());
    } else if (bodyType === "form") {
      expect([...new URLSearchParams(init.body).keys()]).toEqual(Object.keys(body as object));
    } else {
      expect(JSON.parse(init.body)).toEqual(body);
    }
  });

  it("rejects unknown actions and missing connection settings", async () => {
    await expect(run({ ...connection, action: "nope" })).rejects.toThrow(/unknown action/i);
    if (plugin().getConfig().properties.some((p) => p.required && p.name in connection && !p.default)) {
      await expect(run({ ...cases[0]!.settings, action: cases[0]!.action })).rejects.toThrow(/is required/);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns API and network failures as structured errors without secrets", async () => {
    const settings = { ...connection, ...cases[0]!.settings, action: cases[0]!.action };
    const secret = connection[secretSetting] ?? "none";
    response = () => json({ message: `denied for ${secret}` }, 401);
    const denied = await run(settings);
    expect(denied).toMatchObject({ ok: false, status: 401 });
    expect(denied.error).toContain("denied");
    if (secretSetting) expect(denied.error).not.toContain(secret);

    if (failureResponse) {
      fetchMock.mockImplementation(async () => json(failureResponse));
      expect((await run(settings)).ok).toBe(false);
    }
    fetchMock.mockRejectedValue(new Error("Network failure"));
    expect(await run(settings)).toMatchObject({ ok: false, error: "Network failure" });
  });

  (hasCustomRequest ? it : it.skip)("keeps custom requests on the configured service", async () => {
    const custom = { ...connection, action: "customRequest", requestMethod: "POST" };
    await run({ ...custom, requestPath: "/any/path", requestQuery: '{"q":1}', requestBody: '{"a":2}' });
    const [url, init] = lastRequest();
    expect(url.startsWith(`${baseUrl}/any/path?`)).toBe(true);
    expect(new URL(url).searchParams.get("q")).toBe("1");
    expect(JSON.parse(init.body)).toEqual({ a: 2 });

    for (const requestPath of ["https://evil.test/", "/../admin", "/%2e%2e/admin"]) {
      expect((await run({ ...custom, requestPath })).ok).toBe(false);
    }
  });
});
