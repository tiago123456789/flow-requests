"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "react-toastify";
import useRemoteConfig, { normalizeBaseUrl } from "@/hooks/useRemoteConfig";

interface ImportResult {
  imported: number;
  tools: string[];
}

interface RegisterMcpServerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RegisterMcpServerModal = ({
  isOpen,
  onClose,
}: RegisterMcpServerModalProps) => {
  const { baseUrl, apiKey, setBaseUrl, setApiKey, load } = useRemoteConfig();

  const [transportType, setTransportType] = useState<"http" | "stdio" | "openapi">("http");

  // Server name
  const [serverName, setServerName] = useState("");

  // HTTP fields
  const [httpUrl, setHttpUrl] = useState("");
  const [httpHeaders, setHttpHeaders] = useState("");

  // Stdio fields
  const [stdioCommand, setStdioCommand] = useState("");
  const [stdioArgs, setStdioArgs] = useState("");
  const [stdioEnv, setStdioEnv] = useState("");

  // OpenAPI fields
  const [openApiUrl, setOpenApiUrl] = useState("");
  const [openApiHeaders, setOpenApiHeaders] = useState("");

  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      load();
      setImportResult(null);
      setTransportType("http");
      setServerName("");
      setHttpUrl("");
      setHttpHeaders("");
      setStdioCommand("");
      setStdioArgs("");
      setStdioEnv("");
      setOpenApiUrl("");
      setOpenApiHeaders("");
    }
  }, [isOpen, load]);

  const handleClose = () => {
    setImportResult(null);
    onClose();
  };

  const parseJsonField = (
    value: string,
    fieldName: string
  ): Record<string, string> | null => {
    const trimmed = value.trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed !== "object" || Array.isArray(parsed) || parsed === null) {
        toast.error(`${fieldName} must be a JSON object, e.g. {"KEY": "value"}`);
        return null;
      }
      return parsed as Record<string, string>;
    } catch {
      toast.error(`${fieldName} is not valid JSON`);
      return null;
    }
  };

  const parseArgsField = (value: string): string[] | null => {
    const trimmed = value.trim();
    if (!trimmed) return [];
    // Try JSON array first, fall back to space-split
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) {
          toast.error("Args must be a JSON array, e.g. [\"--flag\", \"value\"]");
          return null;
        }
        return parsed as string[];
      } catch {
        toast.error("Args is not valid JSON");
        return null;
      }
    }
    return trimmed.split(/\s+/);
  };

  const handleImport = async () => {
    if (!baseUrl.trim()) {
      toast.error("Please enter the endpoint (API URL)");
      return;
    }

    if (!serverName.trim()) {
      toast.error("Please enter a server name");
      return;
    }

    let config: Record<string, unknown>;

    if (transportType === "http") {
      if (!httpUrl.trim()) {
        toast.error("URL is required for HTTP transport");
        return;
      }
      const headers = parseJsonField(httpHeaders, "Headers");
      if (headers === null) return;
      config = { type: "http", url: httpUrl.trim(), ...(Object.keys(headers).length > 0 && { headers }) };
    } else if (transportType === "openapi") {
      if (!openApiUrl.trim()) {
        toast.error("Spec URL is required for OpenAPI transport");
        return;
      }
      const headers = parseJsonField(openApiHeaders, "Headers");
      if (headers === null) return;
      const args = ["-y", "@tyk-technologies/api-to-mcp@latest", "--spec", openApiUrl.trim()];
      if (Object.keys(headers).length > 0) {
        args.push(`--headers=${JSON.stringify(headers)}`);
      }
      config = { type: "stdio", command: "npx", args };
    } else {
      if (!stdioCommand.trim()) {
        toast.error("Command is required for stdio transport");
        return;
      }
      const args = parseArgsField(stdioArgs);
      if (args === null) return;
      const env = parseJsonField(stdioEnv, "Env");
      if (env === null) return;
      config = {
        type: "stdio",
        command: stdioCommand.trim(),
        ...(args.length > 0 && { args }),
        ...(Object.keys(env).length > 0 && { env }),
      };
    }

    setIsImporting(true);
    setImportResult(null);
    try {
      const normalized = normalizeBaseUrl(baseUrl);
      const response = await fetch(`${normalized}/mcp-servers/import-tools`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify({ config, server_name: serverName.trim() }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error || `Request failed with status ${response.status}`
        );
      }

      setImportResult(data as ImportResult);
      toast.success(
        `Imported ${data.imported} tool${data.imported === 1 ? "" : "s"} successfully`
      );
    } catch (error: any) {
      toast.error(`Import failed: ${error.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Register MCP Server</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Remote config */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="reg-mcp-endpoint">Flow Requests Endpoint</Label>
              <Input
                id="reg-mcp-endpoint"
                type="text"
                placeholder="https://your-app.onrender.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="reg-mcp-api-key">API Key</Label>
              <Input
                id="reg-mcp-api-key"
                type="password"
                placeholder="Enter API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
          </div>

          {/* Server name */}
          <div>
            <Label htmlFor="reg-mcp-server-name">
              Server name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="reg-mcp-server-name"
              type="text"
              placeholder="e.g. my-github-mcp"
              value={serverName}
              onChange={(e) => setServerName(e.target.value)}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              A label for this server. It appears next to its tools in the MCP Groups picker.
            </p>
          </div>

          {/* Transport switcher */}
          <div>
            <Label>Transport type</Label>
            <div className="flex gap-2 mt-1">
              <Button
                type="button"
                variant={transportType === "http" ? "default" : "outline"}
                size="sm"
                onClick={() => setTransportType("http")}
              >
                HTTP
              </Button>
              <Button
                type="button"
                variant={transportType === "stdio" ? "default" : "outline"}
                size="sm"
                onClick={() => setTransportType("stdio")}
              >
                Stdio
              </Button>
              <Button
                type="button"
                variant={transportType === "openapi" ? "default" : "outline"}
                size="sm"
                onClick={() => setTransportType("openapi")}
              >
                OpenAPI
              </Button>
            </div>
          </div>

          {/* HTTP fields */}
          {transportType === "http" && (
            <div className="space-y-3">
              <div>
                <Label htmlFor="reg-mcp-http-url">
                  Server URL <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="reg-mcp-http-url"
                  type="text"
                  placeholder="https://mcp-server.example.com/mcp"
                  value={httpUrl}
                  onChange={(e) => setHttpUrl(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="reg-mcp-http-headers">
                  Headers{" "}
                  <span className="text-xs text-muted-foreground">
                    (optional JSON object)
                  </span>
                </Label>
                <Textarea
                  id="reg-mcp-http-headers"
                  placeholder={'{"Authorization": "Bearer token"}'}
                  rows={3}
                  value={httpHeaders}
                  onChange={(e) => setHttpHeaders(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Stdio fields */}
          {transportType === "stdio" && (
            <div className="space-y-3">
              <div>
                <Label htmlFor="reg-mcp-stdio-command">
                  Command <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="reg-mcp-stdio-command"
                  type="text"
                  placeholder="npx"
                  value={stdioCommand}
                  onChange={(e) => setStdioCommand(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="reg-mcp-stdio-args">
                  Args{" "}
                  <span className="text-xs text-muted-foreground">
                    (space-separated or JSON array)
                  </span>
                </Label>
                <Textarea
                  id="reg-mcp-stdio-args"
                  placeholder={'-y @modelcontextprotocol/server-everything'}
                  rows={2}
                  value={stdioArgs}
                  onChange={(e) => setStdioArgs(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="reg-mcp-stdio-env">
                  Env{" "}
                  <span className="text-xs text-muted-foreground">
                    (optional JSON object)
                  </span>
                </Label>
                <Textarea
                  id="reg-mcp-stdio-env"
                  placeholder={'{"API_KEY": "value"}'}
                  rows={2}
                  value={stdioEnv}
                  onChange={(e) => setStdioEnv(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* OpenAPI fields */}
          {transportType === "openapi" && (
            <div className="space-y-3">
              <div>
                <Label htmlFor="reg-mcp-openapi-url">
                  Spec URL <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="reg-mcp-openapi-url"
                  type="text"
                  placeholder="https://petstore3.swagger.io/api/v3/openapi.json"
                  value={openApiUrl}
                  onChange={(e) => setOpenApiUrl(e.target.value)}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  URL to an OpenAPI / Swagger spec. The spec is fetched and converted to MCP tools using{" "}
                  <code className="font-mono">@tyk-technologies/api-to-mcp</code>.
                </p>
              </div>
              <div>
                <Label htmlFor="reg-mcp-openapi-headers">
                  Headers{" "}
                  <span className="text-xs text-muted-foreground">
                    (optional JSON object)
                  </span>
                </Label>
                <Textarea
                  id="reg-mcp-openapi-headers"
                  placeholder={'{"X-Api-Version": "1.0.0"}'}
                  rows={3}
                  value={openApiHeaders}
                  onChange={(e) => setOpenApiHeaders(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Result */}
          {importResult && (
            <div className="border rounded-lg p-4 space-y-2 bg-muted/40">
              <p className="text-sm font-semibold text-green-700">
                Imported {importResult.imported} tool
                {importResult.imported === 1 ? "" : "s"}
              </p>
              {importResult.tools.length > 0 && (
                <ScrollArea className="max-h-40">
                  <ul className="space-y-1">
                    {importResult.tools.map((name) => (
                      <li
                        key={name}
                        className="text-xs font-mono bg-background rounded px-2 py-1 border"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleClose} variant="outline">
            Close
          </Button>
          <Button onClick={handleImport} disabled={isImporting}>
            {isImporting ? "Importing..." : "Import tools"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RegisterMcpServerModal;
