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
import {
  ClipboardCheck,
  CheckCircle2,
  Circle,
  Download,
  Shield,
} from "lucide-react";
import { toast } from "sonner";

interface ChecklistItem {
  id: string;
  label: string;
  category: string;
  completed: boolean;
  progress?: number;
}

interface FrameworkBreakdown {
  framework: string;
  totalControls: number;
  compliant: number;
  assessed: number;
  withEvidence: number;
  compliancePercentage: number;
}

interface AuditData {
  readinessScore: number;
  checklist: ChecklistItem[];
  frameworkBreakdown: FrameworkBreakdown[];
  summary: {
    totalControls: number;
    compliantControls: number;
    totalEvidence: number;
    totalPolicies: number;
    approvedPolicies: number;
    totalRisks: number;
    mitigatedRisks: number;
  };
}

const frameworkNames: Record<string, string> = {
  soc2: "SOC 2",
  gdpr: "GDPR",
  iso27001: "ISO 27001",
};

const frameworkColors: Record<string, string> = {
  soc2: "#3b82f6",
  gdpr: "#10b981",
  iso27001: "#8b5cf6",
};

function ReadinessCircle({ percentage }: { percentage: number }) {
  const size = 180;
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  let color = "#ef4444";
  if (percentage >= 80) color = "#10b981";
  else if (percentage >= 50) color = "#f59e0b";
  else if (percentage >= 25) color = "#f97316";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="12"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold">{percentage}%</span>
        <span className="text-xs text-muted-foreground">Audit Ready</span>
      </div>
    </div>
  );
}

export default function AuditPage() {
  const [data, setData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/audit/readiness")
      .then((res) => res.json())
      .then(setData)
      .catch(() => toast.error("Failed to load audit readiness"))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    toast.info("Export functionality coming soon");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!data) return null;

  // Group checklist items by category
  const categories = Array.from(
    new Set(data.checklist.map((i) => i.category))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Readiness</h1>
          <p className="text-muted-foreground">
            Track your progress towards audit readiness
          </p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Readiness Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Readiness Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ReadinessCircle percentage={data.readinessScore} />
            <div className="mt-4 grid grid-cols-2 gap-4 w-full text-sm">
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {data.checklist.filter((i) => i.completed).length}
                </p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {data.checklist.filter((i) => !i.completed).length}
                </p>
                <p className="text-xs text-muted-foreground">Remaining</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold">
                  {data.summary.compliantControls}/{data.summary.totalControls}
                </p>
                <p className="text-xs text-muted-foreground">
                  Controls Compliant
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold">
                  {data.summary.totalEvidence}
                </p>
                <p className="text-xs text-muted-foreground">
                  Evidence Items
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold">
                  {data.summary.approvedPolicies}/{data.summary.totalPolicies}
                </p>
                <p className="text-xs text-muted-foreground">
                  Policies Approved
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold">
                  {data.summary.mitigatedRisks}/{data.summary.totalRisks}
                </p>
                <p className="text-xs text-muted-foreground">
                  Risks Addressed
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Audit Readiness Checklist
          </CardTitle>
          <CardDescription>
            Complete all items to be fully audit-ready
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {categories.map((category) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  {category}
                </h3>
                <div className="space-y-2">
                  {data.checklist
                    .filter((i) => i.category === category)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-lg border"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 shrink-0" />
                        )}
                        <span
                          className={`flex-1 text-sm ${item.completed ? "line-through text-muted-foreground" : ""}`}
                        >
                          {item.label}
                        </span>
                        {item.progress !== undefined && !item.completed && (
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-slate-100 rounded-full h-1.5">
                              <div
                                className="h-1.5 rounded-full bg-emerald-500"
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground w-8">
                              {item.progress}%
                            </span>
                          </div>
                        )}
                        {item.completed && (
                          <Badge className="bg-emerald-100 text-emerald-700">
                            Done
                          </Badge>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Per-Framework Breakdown */}
      {data.frameworkBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Framework Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.frameworkBreakdown.map((fw) => (
                <div
                  key={fw.framework}
                  className="p-4 border rounded-lg space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">
                      {frameworkNames[fw.framework] || fw.framework}
                    </h3>
                    <Badge variant="outline">
                      {fw.compliancePercentage}%
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${fw.compliancePercentage}%`,
                        backgroundColor:
                          frameworkColors[fw.framework] || "#6b7280",
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <div>
                      Compliant: {fw.compliant}/{fw.totalControls}
                    </div>
                    <div>
                      Assessed: {fw.assessed}/{fw.totalControls}
                    </div>
                    <div>
                      With Evidence: {fw.withEvidence}/{fw.totalControls}
                    </div>
                    <div>Total: {fw.totalControls} controls</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
