import { describe, expect, it } from "@jest/globals";
import PhoneNumberPlugin from "../src/index";

const run = (settings: any): Promise<any> => new PhoneNumberPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings } as any);

describe("PhoneNumberPlugin", () => {
  it("parses a national number with a default country", async () => {
    expect(await run({ action: "parse", phoneNumber: "(11) 96123-4567", defaultCountry: "br" })).toMatchObject({
      ok: true,
      data: { valid: true, e164: "+5511961234567", country: "BR", countryCallingCode: "55", type: "MOBILE", uri: "tel:+5511961234567" },
    });
  });

  it("marks numbers that are not valid", async () => {
    expect(await run({ action: "parse", phoneNumber: "abc" })).toMatchObject({ ok: true, data: { valid: false, input: "abc", e164: null } });
  });

  it("parses lists and finds numbers in text", async () => {
    const settings = { action: "parseList", phoneNumbers: '["+1 213 373 4253","12"]' };
    expect((await run(settings)).data.map((item: any) => item.valid)).toEqual([true, false]);
    expect((await run({ ...settings, onlyValid: "true" })).data).toHaveLength(1);
    expect((await run({ action: "findInText", text: "Call +1 213 373 4253 today" })).data).toMatchObject([{ e164: "+12133734253", input: "+1 213 373 4253" }]);
  });

  it("rejects unknown countries and wrong lists", async () => {
    expect(await run({ action: "parse", phoneNumber: "1", defaultCountry: "XX" })).toMatchObject({ ok: false });
    expect(await run({ action: "parseList", phoneNumbers: "{}" })).toMatchObject({ ok: false });
    await expect(run({ action: "parse" })).rejects.toThrow("is required");
  });
});
