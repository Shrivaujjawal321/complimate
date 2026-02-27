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
import {
  TrendingUp,
  BarChart3,
  FileBox,
  AlertTriangle,
  Shield,
  FileText,
  ClipboardCheck,
  Activity,
} from "lucide-react";
import { toast } from "sonner";

interface AnalyticsData {
  complianceScoreTrend: { month: string; score: number }[];
  controlsByStatus: {
    compliant: number;
    in_progress: number;
    not_started: number;
    non_compliant: number;
  };
  totalControls: number;
  evidenceProgress: {
    total: number;
    withEvidence: number;
    percentage: number;
    byType: Record<string, number>;
    byStatus: { current: number; expired: number; pending: number };
    totalEvidenceItems: number;
  };
  riskHeatMap: number[][];
  riskLevels: string[];
  risksByStatus: Record<string, number>;
  totalRisks: number;
  frameworkComparison: {
    framework: string;
    total: number;
    compliant: number;
    inProgress: number;
    notStarted: number;
    nonCompliant: number;
    withEvidence: number;
    compliancePercentage: number;
  }[];
  policyByStatus: {
    draft: number;
    review: number;
    approved: number;
    archived: number;
  };
  totalPolicies: number;
  aiGeneratedPolicies: number;
  auditReadinessTrend: { month: string; score: number }[];
  currentReadiness: number;
  activityByDay: Record<string, number>;
  selectedFrameworks: string[];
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

function MiniBarChart({
  data,
  maxHeight = 80,
  color = "#059669",
}: {
  data: { label: string; value: number }[];
  maxHeight?: number;
  color?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-1 justify-between" style={{ height: maxHeight }}>
      {data.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1 flex-1">
          <div
            className="w-full rounded-t transition-all duration-500"
            style={{
              height: `${(d.value / max) * maxHeight}px`,
              backgroundColor: color,
              minHeight: d.value > 0 ? 4 : 0,
              opacity: 0.8 + (i / data.length) * 0.2,
            }}
          />
          <span className="text-[10px] text-muted-foreground truncate w-full text-center">
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function TrendLine({
  data,
  height = 80,
  color = "#059669",
}: {
  data: number[];
  height?: number;
  color?: string;
}) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const width = 100;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((v - min) / range) * height;
        return (
          <circle key={i} cx={x} cy={y} r="3" fill={color} />
        );
      })}
    </svg>
  );
}

function HeatMapGrid({
  data,
  labels,
}: {
  data: number[][];
  labels: string[];
}) {
  const cellColor = (li: number, ii: number) => {
    const score = (li + 1) * (ii + 1);
    if (score >= 12) return "bg-red-200 text-red-900";
    if (score >= 6) return "bg-orange-200 text-orange-900";
    if (score >= 3) return "bg-yellow-200 text-yellow-900";
    return "bg-green-200 text-green-900";
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-center text-sm">
        <thead>
          <tr>
            <th className="p-1.5 text-[10px] text-muted-foreground" />
            {labels.map((l) => (
              <th key={l} className="p-1.5 text-[10px] capitalize font-medium text-muted-foreground">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...labels].reverse().map((l, lIdx) => (
            <tr key={l}>
              <td className="p-1.5 text-[10px] capitalize font-medium text-right pr-2 text-muted-foreground">
                {l}
              </td>
              {labels.map((_, iIdx) => {
                const reversedLIdx = labels.length - 1 - lIdx;
                const count = data[reversedLIdx]?.[iIdx] || 0;
                return (
                  <td key={iIdx} className="p-0.5">
                    <div
                      className={`rounded p-2 min-h-[36px] flex items-center justify-center font-bold text-sm ${cellColor(reversedLIdx, iIdx)}`}
                    >
                      {count > 0 ? count : ""}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-between mt-0.5 text-[10px] text-muted-foreground px-8">
        <span />
        <span>Impact &rarr;</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then(setData)
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!data) return null;

  const statusItems = [
    { label: "Compliant", count: data.controlsByStatus.compliant, color: "bg-emerald-500" },
    { label: "In Progress", count: data.controlsByStatus.in_progress, color: "bg-blue-500" },
    { label: "Not Started", count: data.controlsByStatus.not_started, color: "bg-slate-400" },
    { label: "Non-Compliant", count: data.controlsByStatus.non_compliant, color: "bg-red-500" },
  ];

  const policyItems = [
    { label: "Draft", count: data.policyByStatus.draft, color: "bg-slate-400" },
    { label: "Review", count: data.policyByStatus.review, color: "bg-blue-500" },
    { label: "Approved", count: data.policyByStatus.approved, color: "bg-emerald-500" },
    { label: "Archived", count: data.policyByStatus.archived, color: "bg-amber-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Comprehensive compliance analytics and insights
        </p>
      </div>

      {/* Row 1: Compliance Score Trend + Controls by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Compliance Score Trend
            </CardTitle>
            <CardDescription>
              Overall compliance percentage over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <TrendLine
                data={data.complianceScoreTrend.map((d) => d.score)}
                height={100}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              {data.complianceScoreTrend.map((d) => (
                <div key={d.month} className="text-center">
                  <div className="font-medium text-foreground">{d.score}%</div>
                  <div>{d.month}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Controls by Status
            </CardTitle>
            <CardDescription>
              {data.totalControls} total controls across all frameworks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {statusItems.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="flex-1 text-sm">{item.label}</span>
                  <span className="font-medium text-sm">{item.count}</span>
                  <div className="w-32 bg-slate-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${item.color}`}
                      style={{
                        width: `${data.totalControls > 0 ? (item.count / data.totalControls) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {data.totalControls > 0 && (
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Overall:</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-emerald-500"
                      style={{
                        width: `${Math.round((data.controlsByStatus.compliant / data.totalControls) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold text-emerald-600">
                    {Math.round((data.controlsByStatus.compliant / data.totalControls) * 100)}%
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Evidence Collection + Risk Heat Map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileBox className="h-5 w-5 text-amber-600" />
              Evidence Collection Progress
            </CardTitle>
            <CardDescription>
              {data.evidenceProgress.totalEvidenceItems} evidence items collected
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Controls with evidence</span>
                  <span className="font-medium">
                    {data.evidenceProgress.withEvidence}/{data.evidenceProgress.total}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div
                    className="h-3 rounded-full bg-amber-500"
                    style={{ width: `${data.evidenceProgress.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {data.evidenceProgress.percentage}% coverage
                </p>
              </div>

              {/* By status */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-emerald-50 rounded-lg text-center">
                  <div className="text-lg font-bold text-emerald-700">
                    {data.evidenceProgress.byStatus.current}
                  </div>
                  <div className="text-xs text-emerald-600">Current</div>
                </div>
                <div className="p-3 bg-red-50 rounded-lg text-center">
                  <div className="text-lg font-bold text-red-700">
                    {data.evidenceProgress.byStatus.expired}
                  </div>
                  <div className="text-xs text-red-600">Expired</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg text-center">
                  <div className="text-lg font-bold text-slate-700">
                    {data.evidenceProgress.byStatus.pending}
                  </div>
                  <div className="text-xs text-slate-600">Pending</div>
                </div>
              </div>

              {/* By type */}
              {Object.keys(data.evidenceProgress.byType).length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    By Type
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(data.evidenceProgress.byType).map(
                      ([type, count]) => (
                        <Badge key={type} variant="outline" className="text-xs">
                          {type}: {count}
                        </Badge>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Risk Heat Map
            </CardTitle>
            <CardDescription>
              {data.totalRisks} risks mapped by likelihood vs impact
            </CardDescription>
          </CardHeader>
          <CardContent>
            <HeatMapGrid data={data.riskHeatMap} labels={data.riskLevels} />
            {Object.keys(data.risksByStatus).length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  By Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(data.risksByStatus).map(([status, count]) => (
                    <Badge key={status} variant="outline" className="text-xs capitalize">
                      {status}: {count}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Framework Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            Framework Comparison
          </CardTitle>
          <CardDescription>
            Side-by-side compliance comparison across frameworks
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.frameworkComparison.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No frameworks selected yet
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.frameworkComparison.map((fw) => (
                <div
                  key={fw.framework}
                  className="p-4 border rounded-lg space-y-3"
                  style={{
                    borderTopColor: frameworkColors[fw.framework] || "#6b7280",
                    borderTopWidth: "3px",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">
                      {frameworkNames[fw.framework] || fw.framework}
                    </h3>
                    <span
                      className="text-2xl font-bold"
                      style={{
                        color: frameworkColors[fw.framework] || "#6b7280",
                      }}
                    >
                      {fw.compliancePercentage}%
                    </span>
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
                  <MiniBarChart
                    data={[
                      { label: "OK", value: fw.compliant },
                      { label: "WIP", value: fw.inProgress },
                      { label: "New", value: fw.notStarted },
                      { label: "Fail", value: fw.nonCompliant },
                    ]}
                    maxHeight={50}
                    color={frameworkColors[fw.framework] || "#6b7280"}
                  />
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground pt-2 border-t">
                    <div>Total: {fw.total}</div>
                    <div>Evidence: {fw.withEvidence}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Row 4: Policy Status + Audit Readiness Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-violet-600" />
              Policy Status Breakdown
            </CardTitle>
            <CardDescription>
              {data.totalPolicies} policies ({data.aiGeneratedPolicies} AI-generated)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.totalPolicies === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No policies created yet
              </p>
            ) : (
              <div className="space-y-4">
                {/* Donut-like visualization using stacked bar */}
                <div className="flex rounded-full h-6 overflow-hidden">
                  {policyItems.map((item) => (
                    <div
                      key={item.label}
                      className={`${item.color} transition-all duration-500`}
                      style={{
                        width: `${data.totalPolicies > 0 ? (item.count / data.totalPolicies) * 100 : 0}%`,
                      }}
                      title={`${item.label}: ${item.count}`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {policyItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div className={`w-3 h-3 rounded-full ${item.color}`} />
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="font-medium ml-auto">{item.count}</span>
                    </div>
                  ))}
                </div>
                {data.aiGeneratedPolicies > 0 && (
                  <div className="pt-3 border-t">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge className="bg-purple-100 text-purple-700">AI</Badge>
                      <span className="text-muted-foreground">
                        {data.aiGeneratedPolicies} of {data.totalPolicies} generated by AI
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-emerald-600" />
              Audit Readiness Trend
            </CardTitle>
            <CardDescription>
              Current readiness: {data.currentReadiness}%
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <TrendLine
                data={data.auditReadinessTrend.map((d) => d.score)}
                height={100}
                color="#10b981"
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              {data.auditReadinessTrend.map((d) => (
                <div key={d.month} className="text-center">
                  <div className="font-medium text-foreground">{d.score}%</div>
                  <div>{d.month}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex items-center gap-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {data.currentReadiness >= 80
                  ? "Audit ready - maintain current posture"
                  : data.currentReadiness >= 50
                    ? "Making progress - continue addressing checklist items"
                    : "More work needed to achieve audit readiness"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
