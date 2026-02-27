"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Cloud, Link2, Unlink, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface Integration {
  id: string;
  type: string;
  status: string;
  lastSynced: string | null;
}

const integrationDetails: Record<
  string,
  { name: string; description: string; icon: string; color: string }
> = {
  aws: {
    name: "Amazon Web Services",
    description:
      "Automatically collect evidence from AWS CloudTrail, IAM, S3, and more.",
    icon: "AWS",
    color: "#FF9900",
  },
  gcp: {
    name: "Google Cloud Platform",
    description:
      "Pull compliance evidence from GCP Audit Logs, IAM, and Cloud Storage.",
    icon: "GCP",
    color: "#4285F4",
  },
  github: {
    name: "GitHub",
    description:
      "Monitor repository settings, branch protection, code scanning, and access controls.",
    icon: "GH",
    color: "#333333",
  },
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize with default integrations (since we don't have a dedicated API for listing)
    setIntegrations([
      {
        id: "aws",
        type: "aws",
        status: "disconnected",
        lastSynced: null,
      },
      {
        id: "gcp",
        type: "gcp",
        status: "disconnected",
        lastSynced: null,
      },
      {
        id: "github",
        type: "github",
        status: "disconnected",
        lastSynced: null,
      },
    ]);
    setLoading(false);
  }, []);

  const handleConnect = (type: string) => {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.type === type
          ? {
              ...i,
              status: "connected",
              lastSynced: new Date().toISOString(),
            }
          : i
      )
    );
    toast.success(
      `${integrationDetails[type]?.name || type} connected (demo)`
    );
  };

  const handleDisconnect = (type: string) => {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.type === type
          ? { ...i, status: "disconnected", lastSynced: null }
          : i
      )
    );
    toast.success(
      `${integrationDetails[type]?.name || type} disconnected`
    );
  };

  const handleSync = (type: string) => {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.type === type
          ? { ...i, lastSynced: new Date().toISOString() }
          : i
      )
    );
    toast.success(`Synced ${integrationDetails[type]?.name || type} (demo)`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Cloud Integrations</h1>
        <p className="text-muted-foreground">
          Connect cloud services to automatically collect compliance evidence
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((integration) => {
          const details = integrationDetails[integration.type];
          if (!details) return null;

          return (
            <Card key={integration.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: details.color }}
                    >
                      {details.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        {details.name}
                      </CardTitle>
                      <Badge
                        variant={
                          integration.status === "connected"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          integration.status === "connected"
                            ? "bg-emerald-100 text-emerald-700"
                            : ""
                        }
                      >
                        {integration.status === "connected"
                          ? "Connected"
                          : "Disconnected"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {details.description}
                </p>
                {integration.lastSynced && (
                  <p className="text-xs text-muted-foreground">
                    Last synced:{" "}
                    {new Date(integration.lastSynced).toLocaleString()}
                  </p>
                )}
                <div className="flex gap-2">
                  {integration.status === "connected" ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSync(integration.type)}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Sync Now
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() =>
                          handleDisconnect(integration.type)
                        }
                      >
                        <Unlink className="h-4 w-4 mr-1" />
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => handleConnect(integration.type)}
                    >
                      <Link2 className="h-4 w-4 mr-1" />
                      Connect
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            How Integrations Work
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2">
              <h3 className="font-medium">1. Connect</h3>
              <p className="text-muted-foreground">
                Authorize CompliMate to access your cloud provider using
                read-only API credentials or OAuth.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">2. Sync</h3>
              <p className="text-muted-foreground">
                CompliMate automatically pulls configuration data, logs, and
                security settings from your cloud environment.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">3. Evidence</h3>
              <p className="text-muted-foreground">
                Evidence is automatically created and linked to relevant
                compliance controls, keeping your audit trail current.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
