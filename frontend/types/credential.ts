/** Saved values are write-only, so the server never returns them. */
export interface Credential {
  id: string;
  key: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CredentialsPage {
  credentials: Credential[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
