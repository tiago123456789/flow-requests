"use client";
import { useCallback, useState, useSyncExternalStore } from "react";

const STORAGE_BASE_URL_KEY = "remoteFlowBaseUrl";
const STORAGE_API_KEY_KEY = "remoteFlowApiKey";
const CONFIG_CHANGED_EVENT = "remote-config-changed";
const OPEN_CONFIG_EVENT = "open-remote-config";

export function normalizeBaseUrl(url: string): string {
  return (url || "").trim().replace(/\/$/, "");
}

export function getRemoteConfig(): { baseUrl: string; apiKey: string } {
  if (typeof window === "undefined") return { baseUrl: "", apiKey: "" };
  try {
    return {
      baseUrl: localStorage.getItem(STORAGE_BASE_URL_KEY) || "",
      apiKey: localStorage.getItem(STORAGE_API_KEY_KEY) || "",
    };
  } catch {
    return { baseUrl: "", apiKey: "" };
  }
}

export function saveRemoteConfig(baseUrl: string, apiKey: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_BASE_URL_KEY, normalizeBaseUrl(baseUrl));
  localStorage.setItem(STORAGE_API_KEY_KEY, (apiKey || "").trim());
  window.dispatchEvent(new Event(CONFIG_CHANGED_EVENT));
}

export function clearRemoteConfig() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_BASE_URL_KEY);
  localStorage.removeItem(STORAGE_API_KEY_KEY);
  window.dispatchEvent(new Event(CONFIG_CHANGED_EVENT));
}

/** Opens the configuration modal rendered by the floating button. */
export function openRemoteConfig() {
  window.dispatchEvent(new Event(OPEN_CONFIG_EVENT));
}

export function onOpenRemoteConfig(callback: () => void) {
  window.addEventListener(OPEN_CONFIG_EVENT, callback);
  return () => window.removeEventListener(OPEN_CONFIG_EVENT, callback);
}

function subscribeToConfig(callback: () => void) {
  window.addEventListener(CONFIG_CHANGED_EVENT, callback);
  // Fired when another tab changes the configuration.
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONFIG_CHANGED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Saved remote connection, updated whenever it changes. */
export function useSavedRemoteConfig() {
  const baseUrl = useSyncExternalStore(
    subscribeToConfig,
    () => getRemoteConfig().baseUrl,
    () => ""
  );
  const apiKey = useSyncExternalStore(
    subscribeToConfig,
    () => getRemoteConfig().apiKey,
    () => ""
  );
  // False on the server and during hydration, when localStorage is unknown.
  const isLoaded = useSyncExternalStore(
    subscribeToConfig,
    () => true,
    () => false
  );
  return {
    baseUrl,
    apiKey,
    isLoaded,
    isConfigured: Boolean(baseUrl.trim() && apiKey.trim()),
  };
}

const useRemoteConfig = () => {
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");

  const load = useCallback(() => {
    const stored = getRemoteConfig();
    setBaseUrl(stored.baseUrl);
    setApiKey(stored.apiKey);
  }, []);

  const save = useCallback((nextBaseUrl: string, nextApiKey: string) => {
    const normalized = normalizeBaseUrl(nextBaseUrl);
    saveRemoteConfig(normalized, nextApiKey);
    setBaseUrl(normalized);
    setApiKey((nextApiKey || "").trim());
  }, []);

  const clear = useCallback(() => {
    clearRemoteConfig();
    setBaseUrl("");
    setApiKey("");
  }, []);

  return { baseUrl, apiKey, setBaseUrl, setApiKey, load, save, clear };
};

export default useRemoteConfig;
