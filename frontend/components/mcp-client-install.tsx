"use client";

import { Copy } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildMcpClientConfigs } from "@/lib/mcp-client-config";

const TOKEN_PLACEHOLDER = "mg_YOUR_GROUP_TOKEN";

interface McpClientInstallProps {
  endpoint: string;
  groupName: string;
  token: string;
}

interface SnippetProps {
  title: string;
  description: string;
  value: string;
  copyLabel: string;
  disabled: boolean;
}

function Snippet({
  title,
  description,
  value,
  copyLabel,
  disabled,
}: SnippetProps) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${title} copied to clipboard`);
    } catch {
      toast.error(`Failed to copy ${title}`);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => void handleCopy()}
        >
          <Copy />
          {copyLabel}
        </Button>
      </div>
      <pre className="whitespace-pre-wrap break-all rounded-md bg-muted p-3 font-mono text-xs">
        {value}
      </pre>
    </div>
  );
}

export function McpClientInstall({
  endpoint,
  groupName,
  token,
}: McpClientInstallProps) {
  const trimmedToken = token.trim();
  const hasToken = trimmedToken.startsWith("mg_");
  const hasEndpoint = endpoint.trim() !== "";
  const clients = buildMcpClientConfigs(
    endpoint.trim() || "https://your-app.onrender.com",
    groupName,
    hasToken ? trimmedToken : TOKEN_PLACEHOLDER
  );
  const disabled = !hasToken || !hasEndpoint;

  return (
    <div className="min-w-0 space-y-3">
      <p className="text-sm font-medium">Install in your AI client</p>
      {disabled && (
        <p className="text-xs text-muted-foreground">
          {hasEndpoint
            ? "Enter the group token (mg_...) above to enable copying."
            : "Set the remote endpoint on this page to enable copying."}
        </p>
      )}
      <Tabs defaultValue={clients[0].id}>
        <TabsList className="h-auto w-full flex-wrap">
          {clients.map((client) => (
            <TabsTrigger key={client.id} value={client.id}>
              {client.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {clients.map((client) => (
          <TabsContent
            key={client.id}
            value={client.id}
            className="space-y-4 pt-2"
          >
            <Snippet
              title="Terminal command"
              description="Paste in your terminal and press Enter."
              value={client.command}
              copyLabel="Copy command"
              disabled={disabled}
            />
            <Snippet
              title={`${client.configLanguage} config`}
              description={`Or add it manually to ${client.configPath}.`}
              value={client.config}
              copyLabel={`Copy ${client.configLanguage}`}
              disabled={disabled}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
