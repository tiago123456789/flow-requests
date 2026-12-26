import { normalizeBaseUrl } from "@/hooks/useRemoteConfig";
import type { Credential, CredentialsPage } from "@/types/credential";

async function request<T>(
  baseUrl: string,
  apiKey: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${normalizeBaseUrl(baseUrl)}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      body?.error || `Request failed with status ${response.status}`
    );
  }
  return response.json();
}

export function fetchCredentials(
  baseUrl: string,
  apiKey: string,
  {
    page = 1,
    limit = 20,
    search = "",
  }: { page?: number; limit?: number; search?: string } = {}
): Promise<CredentialsPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.set("search", search);
  return request(baseUrl, apiKey, `/credentials?${params}`);
}

export async function fetchAllCredentialKeys(
  baseUrl: string,
  apiKey: string
): Promise<string[]> {
  const keys: string[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await fetchCredentials(baseUrl, apiKey, {
      page,
      limit: 100,
    });
    keys.push(...result.credentials.map((credential) => credential.key));
    totalPages = result.totalPages;
    page += 1;
  } while (page <= totalPages);
  return keys;
}

export async function createCredential(
  baseUrl: string,
  apiKey: string,
  input: { key: string; value: string; description: string }
): Promise<Credential> {
  const data = await request<{ credential: Credential }>(
    baseUrl,
    apiKey,
    "/credentials",
    { method: "POST", body: JSON.stringify(input) }
  );
  return data.credential;
}

export async function updateCredential(
  baseUrl: string,
  apiKey: string,
  id: string,
  input: { value?: string; description: string }
): Promise<Credential> {
  const data = await request<{ credential: Credential }>(
    baseUrl,
    apiKey,
    `/credentials/${encodeURIComponent(id)}`,
    { method: "PUT", body: JSON.stringify(input) }
  );
  return data.credential;
}

export async function deleteCredential(
  baseUrl: string,
  apiKey: string,
  id: string
): Promise<void> {
  await request(baseUrl, apiKey, `/credentials/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
