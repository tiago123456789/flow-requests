"use client";
import { useCallback, useEffect, useState } from "react";
import { Settings, TriangleAlert } from "lucide-react";
import ConfigureRemoteModal from "@/components/configure-remote-modal";
import { Button } from "@/components/ui/button";
import { onOpenRemoteConfig, useSavedRemoteConfig } from "@/hooks/useRemoteConfig";

/** Floating button, shown on every page, that owns the configuration modal. */
export function RemoteConfigButton() {
  const { isLoaded, isConfigured } = useSavedRemoteConfig();
  const [isOpen, setIsOpen] = useState(false);
  const needsSetup = isLoaded && !isConfigured;
  const label = needsSetup
    ? "Configuration: remote connection is not set up"
    : "Configuration";

  useEffect(() => onOpenRemoteConfig(() => setIsOpen(true)), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <Button
        type="button"
        size="icon"
        className="fixed right-6 bottom-6 z-40 size-14 rounded-full shadow-lg"
        title={label}
        aria-label={label}
        onClick={() => setIsOpen(true)}
      >
        <Settings className="size-6" />
        {needsSetup && (
          <span className="absolute -top-1 -right-1 flex size-6">
            <span className="absolute inset-0 animate-ping rounded-full bg-red-500 opacity-60 motion-reduce:animate-none" />
            <span className="relative flex size-6 items-center justify-center rounded-full border-2 border-white bg-red-600 text-white">
              <TriangleAlert className="size-3.5" />
            </span>
          </span>
        )}
      </Button>
      <ConfigureRemoteModal isOpen={isOpen} onClose={close} />
    </>
  );
}
