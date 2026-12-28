import type { NodeReturn } from "core-package-mini-n8n";
import { type CountryCode, findPhoneNumbersInText, isSupportedCountry, parsePhoneNumberFromString, type PhoneNumber } from "libphonenumber-js/max";
import { ActionPlugin, type Values } from "./action-plugin";
import { definition } from "./definition";

const describe = (input: string, phone: PhoneNumber | undefined) => ({
  valid: phone?.isValid() ?? false,
  input,
  e164: phone?.number ?? null,
  international: phone?.formatInternational() ?? null,
  national: phone?.formatNational() ?? null,
  uri: phone?.getURI() ?? null,
  country: phone?.country ?? null,
  countryCallingCode: phone?.countryCallingCode ?? null,
  nationalNumber: phone?.nationalNumber ?? null,
  extension: phone?.ext ?? null,
  type: phone?.getType() ?? null,
});

class PhoneNumberPlugin extends ActionPlugin {
  protected readonly definition = definition;

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const country = v.defaultCountry?.toUpperCase() as CountryCode | undefined;
    if (country && !isSupportedCountry(country)) throw new Error(`Unknown country "${country}".`);
    const parse = (input: string) => describe(input, parsePhoneNumberFromString(input, country));

    if (action === "findInText") {
      return { ok: true, data: findPhoneNumbersInText(v.text, country).map(({ number, startsAt, endsAt }) => describe(v.text.slice(startsAt, endsAt), number)) };
    }
    if (action === "parseList") {
      if (!Array.isArray(v.phoneNumbers)) throw new Error("Phone numbers must be a JSON array.");
      const numbers = v.phoneNumbers.map((input: unknown) => parse(String(input)));
      return { ok: true, data: v.onlyValid ? numbers.filter(({ valid }: { valid: boolean }) => valid) : numbers };
    }
    return { ok: true, data: parse(v.phoneNumber) };
  }
}

export default PhoneNumberPlugin;
