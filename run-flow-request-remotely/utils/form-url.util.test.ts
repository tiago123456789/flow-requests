import { buildFormRenderUrl } from "./form-url.util.ts";

const ENV_NAME = "BACKEND_APPLICATION_BASE_URL";

const CASES: [name: string, env: string | undefined, expected: string][] = [
  ["unset", undefined, "/forms-render/form-id"],
  ["blank", "  ", "/forms-render/form-id"],
  [
    "set",
    "https://api.example.com",
    "https://api.example.com/forms-render/form-id",
  ],
  [
    "set with a trailing slash",
    "https://api.example.com/",
    "https://api.example.com/forms-render/form-id",
  ],
  [
    "set with a base path",
    "https://example.com/api",
    "https://example.com/api/forms-render/form-id",
  ],
];

for (const [name, env, expected] of CASES) {
  Deno.test(`buildFormRenderUrl when the base URL is ${name}`, () => {
    const previous = Deno.env.get(ENV_NAME);
    try {
      if (env === undefined) Deno.env.delete(ENV_NAME);
      else Deno.env.set(ENV_NAME, env);

      const actual = buildFormRenderUrl("form-id");
      if (actual !== expected) {
        throw new Error(`expected ${expected}, got ${actual}`);
      }
    } finally {
      if (previous === undefined) Deno.env.delete(ENV_NAME);
      else Deno.env.set(ENV_NAME, previous);
    }
  });
}
