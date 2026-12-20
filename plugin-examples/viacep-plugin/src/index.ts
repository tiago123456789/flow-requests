import {
  NodeBase,
  NodeConfig,
  NodeInput,
  NodeReturn,
} from "core-package-mini-n8n";

const VIACEP_BASE_URL = "https://viacep.com.br/ws";

class ViaCepPlugin extends NodeBase {
  constructor(state: any) {
    super(state);
  }

  getConfig(): NodeConfig {
    return {
      name: "ViaCepPlugin", // name === type === output.library in webpack.config.cjs
      type: "ViaCepPlugin", // name === type === output.library in webpack.config.cjs
      description: "Look up a Brazilian address by CEP (postal code) using ViaCEP",
      ai_description:
        "Node that receives a Brazilian CEP (postal code, 8 digits) and returns the full address from the public ViaCEP API: street (logradouro), complement, neighborhood (bairro), city (localidade), state (uf/estado), region, IBGE code, GIA, DDD and SIAFI.",
      properties: [
        {
          label: "CEP",
          name: "cep",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "Brazilian postal code, 8 digits, with or without a hyphen (e.g. 01001-000). Supports {{ }} expressions.",
          ai_description:
            "Brazilian postal code with 8 digits, hyphen optional (e.g. 01001-000 or 01001000)",
        },
      ],
    };
  }

  async execute(node: NodeInput): Promise<NodeReturn> {
    const setting = node.settings;

    if (setting.cep === undefined || setting.cep === null || setting.cep === "") {
      throw new Error("You must provide a CEP");
    }

    const cep = String(this.parseExpression(String(setting.cep))).replace(
      /\D/g,
      ""
    );

    if (cep.length !== 8) {
      throw new Error("Invalid CEP: must contain 8 digits");
    }

    try {
      const response = await fetch(`${VIACEP_BASE_URL}/${cep}/json/`);

      if (!response.ok) {
        return {
          ok: false,
          error: `ViaCEP request failed with status ${response.status}`,
        };
      }

      const data = await response.json();

      if (data?.erro === true || data?.erro === "true") {
        return { ok: false, error: "CEP not found" };
      }

      return { ok: true, data };
    } catch (error: any) {
      return { ok: false, error: error.message };
    }
  }
}

export default ViaCepPlugin;
