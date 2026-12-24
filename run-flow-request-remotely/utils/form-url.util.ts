/**
 * Builds the URL of a rendered form. Returns a full URL when the optional
 * BACKEND_APPLICATION_BASE_URL env is set, otherwise a relative path.
 */
export function buildFormRenderUrl(formId: string): string {
  const baseUrl = (Deno.env.get("BACKEND_APPLICATION_BASE_URL") ?? "")
    .trim()
    .replace(/\/+$/, "");
  return `${baseUrl}/forms-render/${formId}`;
}
