import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ViaCepPlugin from "../src/index";

const makeState = (steps: Record<string, any> = {}) => ({
  steps,
  envData: {},
  request: {},
});

const sampleAddress = {
  cep: "01001-000",
  logradouro: "Praça da Sé",
  complemento: "lado ímpar",
  unidade: "",
  bairro: "Sé",
  localidade: "São Paulo",
  uf: "SP",
  estado: "São Paulo",
  regiao: "Sudeste",
  ibge: "3550308",
  gia: "1004",
  ddd: "11",
  siafi: "7107",
};

const mockFetchResponse = (body: any, ok = true, status = 200) => {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok,
    status,
    json: async () => body,
  } as never);
};

describe("ViaCepPlugin", () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn();
  });

  it("declares matching name and type and a cep property", () => {
    const config = new ViaCepPlugin(makeState()).getConfig();

    expect(config.name).toBe("ViaCepPlugin");
    expect(config.type).toBe(config.name);
    expect(config.properties.map((p) => p.name)).toContain("cep");
  });

  it("throws when the CEP is missing", async () => {
    const plugin = new ViaCepPlugin(makeState());

    await expect(plugin.execute({ settings: {} } as any)).rejects.toThrow(
      "You must provide a CEP"
    );
  });

  it("throws on malformed CEP without calling the API", async () => {
    const plugin = new ViaCepPlugin(makeState());

    await expect(
      plugin.execute({ settings: { cep: "123" } } as any)
    ).rejects.toThrow("Invalid CEP: must contain 8 digits");
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("normalizes the CEP and returns the address", async () => {
    mockFetchResponse(sampleAddress);

    const plugin = new ViaCepPlugin(makeState());
    const result = await plugin.execute({
      settings: { cep: "01001-000" },
    } as any);

    expect(global.fetch).toHaveBeenCalledWith(
      "https://viacep.com.br/ws/01001000/json/"
    );
    expect(result).toEqual({ ok: true, data: sampleAddress });
  });

  it("resolves expressions in the CEP setting", async () => {
    mockFetchResponse(sampleAddress);

    const plugin = new ViaCepPlugin(
      makeState({ form: { output: { cep: "01001-000" } } })
    );
    const result = await plugin.execute({
      settings: { cep: "{{ this.state.steps.form.output.cep }}" },
    } as any);

    expect(global.fetch).toHaveBeenCalledWith(
      "https://viacep.com.br/ws/01001000/json/"
    );
    expect(result.ok).toBe(true);
  });

  it.each([true, "true"])(
    "returns ok: false when ViaCEP answers erro=%p",
    async (erro) => {
      mockFetchResponse({ erro });

      const plugin = new ViaCepPlugin(makeState());
      const result = await plugin.execute({
        settings: { cep: "99999999" },
      } as any);

      expect(result).toEqual({ ok: false, error: "CEP not found" });
    }
  );

  it("returns ok: false on a non-ok HTTP status", async () => {
    mockFetchResponse({}, false, 500);

    const plugin = new ViaCepPlugin(makeState());
    const result = await plugin.execute({
      settings: { cep: "01001000" },
    } as any);

    expect(result).toEqual({
      ok: false,
      error: "ViaCEP request failed with status 500",
    });
  });

  it("returns ok: false when the request fails", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(
      new Error("network down") as never
    );

    const plugin = new ViaCepPlugin(makeState());
    const result = await plugin.execute({
      settings: { cep: "01001000" },
    } as any);

    expect(result).toEqual({ ok: false, error: "network down" });
  });
});
