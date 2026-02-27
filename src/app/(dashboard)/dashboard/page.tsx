"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  Shield,
  CheckSquare,
  FileBox,
  FileText,
  AlertTriangle,
  ArrowRight,
  Clock,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

interface DashboardData {
  overallCompliance: number;
  totalControls: number;
  controlsByStatus: {
    compliant: number;
    in_progress: number;
    not_started: number;
    non_compliant: number;
  };
  totalEvidence: number;
  totalPolicies: number;
  totalRisks: number;
  selectedFrameworks: string[];
  frameworkStats: {
    framework: string;
    total: number;
    compliant: number;
    percentage: number;
  }[];
  recentActivity: {
    id: string;
    action: string;
    entity: string;
    details: string;
    createdAt: string;
  }[];
  upcomingActions: {
    id: string;
    controlId: string;
    title: string;
    framework: string;
    status: string;
  }[];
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

function ComplianceCircle({
  percentage,
  color,
  size = 120,
}: {
  percentage: number;
  color: string;
  size?: number;
}) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="8"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold">{percentage}%</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .catch(() => toast.error("Failed to load dashboard"))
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

  const statusColors: Record<string, string> = {
    not_started: "bg-slate-100 text-slate-700",
    in_progress: "bg-blue-100 text-blue-700",
    compliant: "bg-emerald-100 text-emerald-700",
    non_compliant: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Compliance Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your compliance posture across all frameworks
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Overall Compliance
                </p>
                <p className="text-3xl font-bold text-emerald-600">
                  {data.overallCompliance}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Controls</p>
                <p className="text-3xl font-bold">{data.totalControls}</p>
              </div>
              <CheckSquare className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Evidence Items</p>
                <p className="text-3xl font-bold">{data.totalEvidence}</p>
              </div>
              <FileBox className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Risks</p>
                <p className="text-3xl font-bold">{data.totalRisks}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Framework Progress + Controls Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Framework Progress
            </CardTitle>
            <CardDescription>
              Compliance percentage per selected framework
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.frameworkStats.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  No frameworks selected yet
                </p>
                <Link href="/frameworks">
                  <Button>Select Frameworks</Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap gap-8 justify-center">
                {data.frameworkStats.map((fw) => (
                  <div
                    key={fw.framework}
                    className="flex flex-col items-center gap-2"
                  >
                    <ComplianceCircle
                      percentage={fw.percentage}
                      color={
                        frameworkColors[fw.framework] || "#6b7280"
                      }
                    />
                    <p className="text-sm font-medium">
                      {frameworkNames[fw.framework] || fw.framework}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {fw.compliant}/{fw.total} compliant
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              Controls by Status
            </CardTitle>
            <CardDescription>
              Distribution of control implementation status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  label: "Compliant",
                  count: data.controlsByStatus.compliant,
                  color: "bg-emerald-500",
                },
                {
                  label: "In Progress",
                  count: data.controlsByStatus.in_progress,
                  color: "bg-blue-500",
                },
                {
                  label: "Not Started",
                  count: data.controlsByStatus.not_started,
                  color: "bg-slate-400",
                },
                {
                  label: "Non-Compliant",
                  count: data.controlsByStatus.non_compliant,
                  color: "bg-red-500",
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="flex-1 text-sm">{item.label}</span>
                  <span className="font-medium">{item.count}</span>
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
            <div className="mt-4 pt-4 border-t flex justify-between text-sm">
              <span className="text-muted-foreground">
                Policies: {data.totalPolicies}
              </span>
              <span className="text-muted-foreground">
                Evidence: {data.totalEvidence}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity + Upcoming Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentActivity.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No activity yet
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 text-sm"
                  >
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{activity.details}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Actions Needed
            </CardTitle>
            <CardDescription>
              Controls requiring attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.upcomingActions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                All controls are on track
              </p>
            ) : (
              <div className="space-y-3">
                {data.upcomingActions.map((action) => (
                  <Link
                    key={action.id}
                    href={`/controls/${action.id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {action.controlId}: {action.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {frameworkNames[action.framework] || action.framework}
                      </p>
                    </div>
                    <Badge
                      className={
                        statusColors[action.status] || ""
                      }
                    >
                      {action.status.replace("_", " ")}
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
