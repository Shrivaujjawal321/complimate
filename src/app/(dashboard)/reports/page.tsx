"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Download,
  ExternalLink,
  FileBarChart,
  Briefcase,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface ReportConfig {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  endpoint: string;
  badge: string;
  badgeColor: string;
}

const reports: ReportConfig[] = [
  {
    id: "compliance",
    title: "Comprehensive Compliance Report",
    description:
      "Full compliance report covering all frameworks, controls, evidence, policies, and risks. Suitable for auditors and compliance officers.",
    icon: FileBarChart,
    endpoint: "/api/reports/compliance",
    badge: "Detailed",
    badgeColor: "bg-blue-100 text-blue-700",
  },
  {
    id: "executive",
    title: "Executive Summary",
    description:
      "High-level summary of compliance posture designed for leadership and board presentations. Includes key metrics, risk overview, and recommendations.",
    icon: Briefcase,
    endpoint: "/api/reports/executive-summary",
    badge: "Leadership",
    badgeColor: "bg-purple-100 text-purple-700",
  },
];

export default function ReportsPage() {
  const [generating, setGenerating] = useState<string | null>(null);

  const handleGenerate = async (report: ReportConfig, action: "view" | "download") => {
    setGenerating(report.id);
    try {
      const res = await fetch(report.endpoint);
      if (!res.ok) throw new Error("Failed to generate report");

      const html = await res.text();

      if (action === "view") {
        // Open in new tab
        const blob = new Blob([html], { type: "text/html" });
        const url = window.URL.createObjectURL(blob);
        window.open(url, "_blank");
        setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        toast.success("Report generated");
      } else {
        // Download as HTML
        const blob = new Blob([html], { type: "text/html" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${report.id}-report-${new Date().toISOString().split("T")[0]}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast.success("Report downloaded");
      }
    } catch {
      toast.error("Failed to generate report");
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Compliance Reports</h1>
        <p className="text-muted-foreground">
          Generate and download compliance reports for audits and leadership
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {reports.map((report) => {
          const Icon = report.icon;
          const isGenerating = generating === report.id;

          return (
            <Card key={report.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50">
                    <Icon className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{report.title}</CardTitle>
                      <Badge className={report.badgeColor}>
                        {report.badge}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1">
                      {report.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="mt-auto">
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => handleGenerate(report, "view")}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <ExternalLink className="h-4 w-4 mr-2" />
                    )}
                    {isGenerating ? "Generating..." : "Generate & View"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleGenerate(report, "download")}
                    disabled={isGenerating}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Export Options Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Export Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-medium text-sm mb-1">Audit Log (CSV)</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Export the complete audit trail as a CSV file for record-keeping
                and external review.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={async () => {
                  try {
                    const res = await fetch("/api/audit/export");
                    if (!res.ok) throw new Error();
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `audit-log-${new Date().toISOString().split("T")[0]}.csv`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                    toast.success("Audit log exported");
                  } catch {
                    toast.error("Export failed");
                  }
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Audit Log
              </Button>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-medium text-sm mb-1">Gap Analysis</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Run AI-powered gap analysis on your controls to identify
                compliance gaps and priorities.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  toast.info(
                    "Gap analysis can be run per framework from the Frameworks page"
                  );
                }}
              >
                <FileBarChart className="h-4 w-4 mr-2" />
                Run Gap Analysis
              </Button>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-medium text-sm mb-1">Evidence Expiry Report</h3>
              <p className="text-xs text-muted-foreground mb-3">
                View all evidence items expiring within the next 30 days to
                maintain audit readiness.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={async () => {
                  try {
                    const res = await fetch("/api/evidence/expiring");
                    const data = await res.json();
                    if (data.summary.totalExpiring === 0) {
                      toast.success("No evidence expiring in the next 30 days");
                    } else {
                      toast.info(
                        `${data.summary.totalExpiring} evidence items expiring soon (${data.summary.alreadyExpired} already expired)`
                      );
                    }
                  } catch {
                    toast.error("Failed to check expiring evidence");
                  }
                }}
              >
                <FileText className="h-4 w-4 mr-2" />
                Check Expiring Evidence
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
