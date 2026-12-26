"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Copy,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import { InfiniteScrollSentinel } from "@/components/infinite-scroll-sentinel";
import { RemoteNotConfiguredNotice } from "@/components/remote-not-configured-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { openRemoteConfig, useSavedRemoteConfig } from "@/hooks/useRemoteConfig";
import {
  createCredential,
  deleteCredential,
  fetchCredentials,
  updateCredential,
} from "@/services/credentials.service";
import type { Credential } from "@/types/credential";
import { isValidCredentialKey, normalizeCredentialKey } from "@/utils/credential";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected error";
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function CredentialsPage() {
  const { baseUrl, apiKey, isConfigured } = useSavedRemoteConfig();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  // Only the latest request may update the list; older responses are ignored.
  const requestRef = useRef(0);
  const pageRef = useRef(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Credential | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const normalizedKey = normalizeCredentialKey(keyInput);

  const loadPage = useCallback(
    async (page: number, term: string) => {
      const requestId = ++requestRef.current;
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchCredentials(baseUrl, apiKey, {
          page,
          limit: PAGE_SIZE,
          search: term,
        });
        if (requestId !== requestRef.current) return;
        pageRef.current = page;
        setCredentials((previous) => {
          if (page === 1) return result.credentials;
          const ids = new Set(previous.map((item) => item.id));
          return [
            ...previous,
            ...result.credentials.filter((item) => !ids.has(item.id)),
          ];
        });
        setTotal(result.total);
        setHasMore(page < result.totalPages);
      } catch (loadError) {
        if (requestId !== requestRef.current) return;
        setError(`Failed to load credentials: ${getErrorMessage(loadError)}`);
      } finally {
        if (requestId === requestRef.current) setIsLoading(false);
      }
    },
    [baseUrl, apiKey]
  );

  // Never show credentials that belong to the previous connection.
  useEffect(() => {
    setCredentials([]);
    setTotal(0);
    setHasMore(false);
  }, [baseUrl, apiKey]);

  useEffect(() => {
    // Drop any response for the previous search or connection.
    requestRef.current += 1;
    pageRef.current = 0;
    setError(null);
    setIsLoading(isConfigured);
    if (!isConfigured) return;

    const term = search.trim();
    const timer = setTimeout(
      () => void loadPage(1, term),
      term ? SEARCH_DEBOUNCE_MS : 0
    );
    return () => clearTimeout(timer);
  }, [isConfigured, loadPage, search]);

  const reload = () => {
    if (!isConfigured) {
      openRemoteConfig();
      return;
    }
    void loadPage(1, search.trim());
  };

  const openCreate = () => {
    if (!isConfigured) {
      openRemoteConfig();
      return;
    }
    setEditing(null);
    setKeyInput("");
    setValueInput("");
    setDescriptionInput("");
    setIsFormOpen(true);
  };

  const openEdit = (credential: Credential) => {
    setEditing(credential);
    setKeyInput(credential.key);
    setValueInput("");
    setDescriptionInput(credential.description ?? "");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditing(null);
    setKeyInput("");
    setValueInput("");
    setDescriptionInput("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    if (!editing && !isValidCredentialKey(normalizedKey)) {
      toast.error(
        "The key must have only letters, numbers, spaces and underscores"
      );
      return;
    }
    if (!editing && !valueInput) {
      toast.error("Please enter a value");
      return;
    }

    setIsSaving(true);
    try {
      const saved = editing
        ? await updateCredential(baseUrl, apiKey, editing.id, {
            // A blank value keeps the saved one.
            value: valueInput || undefined,
            description: descriptionInput,
          })
        : await createCredential(baseUrl, apiKey, {
            key: keyInput,
            value: valueInput,
            description: descriptionInput,
          });
      toast.success(
        `Credential "${saved.key}" ${editing ? "updated" : "created"}`
      );
      closeForm();
      reload();
    } catch (saveError) {
      toast.error(`Failed to save credential: ${getErrorMessage(saveError)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (credential: Credential) => {
    if (
      !window.confirm(
        `Delete "${credential.key}"? Flows that use it will fail until you create it again.`
      )
    ) {
      return;
    }

    setDeletingId(credential.id);
    try {
      await deleteCredential(baseUrl, apiKey, credential.id);
      toast.success(`Credential "${credential.key}" deleted`);
      reload();
    } catch (deleteError) {
      toast.error(
        `Failed to delete credential: ${getErrorMessage(deleteError)}`
      );
    } finally {
      setDeletingId(null);
    }
  };

  const copyReference = async (credential: Credential) => {
    try {
      await navigator.clipboard.writeText(`$credential.${credential.key}`);
      toast.success("Reference copied to clipboard");
    } catch {
      toast.error("Failed to copy reference");
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto space-y-6 p-6 pb-24">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <Link href="/workflows/list">
              <Button variant="outline" size="sm">
                <ArrowLeft />
                Flows
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Credentials</h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Save a secret once and use it in any flow as{" "}
              <span className="font-mono">$credential.KEY_NAME</span>. Values
              are encrypted, cannot be viewed after saving, and only work in
              remote runs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={reload} disabled={isLoading}>
              <RefreshCw className={isLoading ? "animate-spin" : undefined} />
              Refresh
            </Button>
            <Button onClick={openCreate}>
              <Plus />
              Create credential
            </Button>
          </div>
        </div>

        <RemoteNotConfiguredNotice />

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              type="search"
              aria-label="Search credentials by key"
              placeholder="Search by key"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Badge variant="secondary">{total}</Badge>
        </div>

        {credentials.length === 0 && !isLoading && !error && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              {search.trim()
                ? "No credentials match your search."
                : "No credentials yet. Create one to use it in your flows."}
            </CardContent>
          </Card>
        )}

        {credentials.length > 0 && (
          <ul className="divide-y rounded-lg border">
            {credentials.map((credential) => (
              <li
                key={credential.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="break-all font-mono text-sm font-medium">
                    {credential.key}
                  </p>
                  {credential.description && (
                    <p className="break-words text-sm text-muted-foreground">
                      {credential.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Updated {formatDate(credential.updated_at)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void copyReference(credential)}
                  >
                    <Copy />
                    Copy reference
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(credential)}
                    disabled={deletingId !== null}
                  >
                    <Pencil />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => void handleDelete(credential)}
                    disabled={deletingId !== null}
                  >
                    {deletingId === credential.id ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Trash2 />
                    )}
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <InfiniteScrollSentinel
          hasMore={hasMore}
          isLoading={isLoading}
          error={error}
          onLoadMore={() => void loadPage(pageRef.current + 1, search.trim())}
          loadingText="Loading credentials..."
        />
      </div>

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          if (!open) closeForm();
        }}
      >
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit credential" : "Create credential"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="credential-key">Key</Label>
              <Input
                id="credential-key"
                autoComplete="off"
                placeholder="OpenAI token"
                value={keyInput}
                onChange={(event) => setKeyInput(event.target.value)}
                disabled={editing !== null}
              />
              {normalizedKey && (
                <p className="break-all text-xs text-muted-foreground">
                  Use it as{" "}
                  <span className="font-mono">$credential.{normalizedKey}</span>
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="credential-description">
                Description (optional)
              </Label>
              <Input
                id="credential-description"
                autoComplete="off"
                maxLength={255}
                placeholder="What this credential is used for"
                value={descriptionInput}
                onChange={(event) => setDescriptionInput(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="credential-value">
                {editing ? "New value" : "Value"}
              </Label>
              <Input
                id="credential-value"
                type="password"
                autoComplete="new-password"
                value={valueInput}
                onChange={(event) => setValueInput(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {editing
                  ? "Leave it blank to keep the current value."
                  : "You will not be able to view this value after saving it."}
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
