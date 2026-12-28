"use client";
import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useRemoteConfig, { getRemoteConfig } from "@/hooks/useRemoteConfig";
import { openRouterService, OpenRouterModel } from "@/services/openrouter.service";

const DEFAULT_MODEL = "openai/gpt-4.1-mini";
const DEFAULT_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL?.trim() || "";

interface ConfigureRemoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ConfigureRemoteModal = ({ isOpen, onClose }: ConfigureRemoteModalProps) => {
  const { baseUrl, apiKey, setBaseUrl, setApiKey, load, save, clear } =
    useRemoteConfig();
  const [openRouterToken, setOpenRouterToken] = useState("");
  const [assemblyAiToken, setAssemblyAiToken] = useState("");
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [models, setModels] = useState<OpenRouterModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);

  const fetchModels = useCallback(async () => {
    setLoadingModels(true);
    try {
      const allModels = await openRouterService.getModels();
      setModels(openRouterService.getPopularModels(allModels));
    } finally {
      setLoadingModels(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    load();
    if (!getRemoteConfig().baseUrl && DEFAULT_BASE_URL) {
      setBaseUrl(DEFAULT_BASE_URL);
    }
    setOpenRouterToken(localStorage.getItem("openRouterToken") || "");
    setAssemblyAiToken(localStorage.getItem("assemblyAiToken") || "");
    setSelectedModel(localStorage.getItem("selectedModel") || DEFAULT_MODEL);
    void fetchModels();
  }, [isOpen, load, setBaseUrl, fetchModels]);

  const handleRefreshModels = () => {
    openRouterService.clearCache();
    void fetchModels();
  };

  const handleSave = () => {
    const url = baseUrl.trim();
    const key = apiKey.trim();
    if (key && !url) {
      toast.error("Please enter the endpoint (API URL)");
      return;
    }
    // The prefilled default endpoint alone does not count as a remote setup, so
    // the assistant settings can be saved without one.
    if (url && !key && url !== DEFAULT_BASE_URL) {
      toast.error("Please enter the API key");
      return;
    }

    save(key ? url : "", key);
    localStorage.setItem("openRouterToken", openRouterToken.trim());
    localStorage.setItem("assemblyAiToken", assemblyAiToken.trim());
    if (selectedModel) localStorage.setItem("selectedModel", selectedModel);
    toast.success("Configuration saved");
    onClose();
  };

  const handleClearRemote = () => {
    clear();
    toast.success("Remote connection cleared");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Configuration</DialogTitle>
          <DialogDescription>
            Set it once here. It is stored in this browser and used by every page.
          </DialogDescription>
        </DialogHeader>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">Remote connection</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearRemote}
            >
              Clear connection
            </Button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="remote-config-url">Endpoint (API URL)</Label>
            <Input
              id="remote-config-url"
              type="text"
              placeholder="https://your-app.onrender.com"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="remote-config-key">API Key</Label>
            <Input
              id="remote-config-key"
              type="password"
              placeholder="Enter API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
        </section>

        <section className="space-y-4 border-t pt-4">
          <h3 className="font-semibold">Workflow Assistant</h3>
          <div className="space-y-2">
            <Label htmlFor="config-openrouter-token">OpenRouter token</Label>
            <Input
              id="config-openrouter-token"
              type="password"
              placeholder="Enter OpenRouter token"
              value={openRouterToken}
              onChange={(e) => setOpenRouterToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Create an account on{" "}
              <a
                href="https://openrouter.ai/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                openrouter.ai
              </a>
              , open the API keys option and click &quot;Create api key&quot;.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="config-assemblyai-token">AssemblyAI token</Label>
            <Input
              id="config-assemblyai-token"
              type="password"
              placeholder="Enter AssemblyAI token"
              value={assemblyAiToken}
              onChange={(e) => setAssemblyAiToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Required for voice transcription. Create an account on{" "}
              <a
                href="https://www.assemblyai.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                assemblyai.com
              </a>
              , go to Settings {">"} API Keys and copy your key.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="model-select">AI model</Label>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                title="Refresh models"
                aria-label="Refresh models"
                onClick={handleRefreshModels}
                disabled={loadingModels}
              >
                <RefreshCw className={loadingModels ? "animate-spin" : undefined} />
              </Button>
            </div>
            {loadingModels ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading models...
              </div>
            ) : models.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Current model: {selectedModel}. Save an OpenRouter token to choose
                another one.
              </p>
            ) : (
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger id="model-select" className="w-full">
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.name}
                      <span className="text-xs text-muted-foreground">
                        {model.provider}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </section>

        <DialogFooter>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfigureRemoteModal;
