"use client";
import { Button } from "@/components/ui/button";
import { openRemoteConfig, useSavedRemoteConfig } from "@/hooks/useRemoteConfig";

/** Renders nothing once the endpoint and API key are saved. */
export function RemoteNotConfiguredNotice() {
  const { isLoaded, isConfigured } = useSavedRemoteConfig();
  if (!isLoaded || isConfigured) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      The remote endpoint and API key are not configured.
      <Button type="button" size="sm" onClick={openRemoteConfig}>
        Configure
      </Button>
    </div>
  );
}
