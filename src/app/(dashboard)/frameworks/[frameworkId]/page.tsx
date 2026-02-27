"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface Control {
  id: string;
  controlId: string;
  title: string;
  description: string;
  category: string;
  status: string;
  framework: string;
  evidence: { id: string }[];
}

const statusConfig: Record<
  string,
  { label: string; className: string }
> = {
  not_started: {
    label: "Not Started",
    className: "bg-slate-100 text-slate-700",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-700",
  },
  compliant: {
    label: "Compliant",
    className: "bg-emerald-100 text-emerald-700",
  },
  non_compliant: {
    label: "Non-Compliant",
    className: "bg-red-100 text-red-700",
  },
};

const frameworkNames: Record<string, string> = {
  soc2: "SOC 2 Type II",
  gdpr: "GDPR",
  iso27001: "ISO/IEC 27001:2022",
};

export default function FrameworkDetailPage() {
  const params = useParams();
  const frameworkId = params.frameworkId as string;
  const [controls, setControls] = useState<Control[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    fetch(`/api/controls?framework=${frameworkId}`)
      .then((res) => res.json())
      .then((data) => {
        setControls(data);
        // Expand all categories by default
        const cats = new Set<string>(data.map((c: Control) => c.category));
        setExpandedCategories(cats);
      })
      .catch(() => toast.error("Failed to load controls"))
      .finally(() => setLoading(false));
  }, [frameworkId]);

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const filteredControls =
    statusFilter === "all"
      ? controls
      : controls.filter((c) => c.status === statusFilter);

  // Group by category
  const categories = Array.from(
    new Set(filteredControls.map((c) => c.category))
  );
  const groupedControls = categories.map((cat) => ({
    category: cat,
    controls: filteredControls.filter((c) => c.category === cat),
  }));

  const totalCompliant = controls.filter(
    (c) => c.status === "compliant"
  ).length;
  const compliance =
    controls.length > 0
      ? Math.round((totalCompliant / controls.length) * 100)
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/frameworks">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {frameworkNames[frameworkId] || frameworkId}
          </h1>
          <p className="text-muted-foreground">
            {controls.length} controls | {compliance}% compliant
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusConfig).map(([key, config]) => {
          const count = controls.filter((c) => c.status === key).length;
          return (
            <Card key={key}>
              <CardContent className="pt-4 pb-4">
                <p className="text-sm text-muted-foreground">
                  {config.label}
                </p>
                <p className="text-2xl font-bold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium">Filter by status:</span>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="compliant">Compliant</SelectItem>
            <SelectItem value="non_compliant">Non-Compliant</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Controls grouped by category (accordion-style) */}
      <div className="space-y-3">
        {groupedControls.map(({ category, controls: catControls }) => (
          <Card key={category}>
            <button
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors rounded-t-xl"
              onClick={() => toggleCategory(category)}
            >
              <div className="flex items-center gap-3">
                {expandedCategories.has(category) ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                )}
                <CardTitle className="text-base">{category}</CardTitle>
              </div>
              <Badge variant="secondary">
                {catControls.length} control
                {catControls.length !== 1 ? "s" : ""}
              </Badge>
            </button>
            {expandedCategories.has(category) && (
              <CardContent className="pt-0">
                <div className="divide-y">
                  {catControls.map((control) => (
                    <Link
                      key={control.id}
                      href={`/controls/${control.id}`}
                      className="flex items-center gap-4 py-3 hover:bg-slate-50 px-2 rounded transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono text-muted-foreground">
                            {control.controlId}
                          </span>
                          <span className="text-sm font-medium truncate">
                            {control.title}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {control.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {control.evidence.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {control.evidence.length} evidence
                          </Badge>
                        )}
                        <Badge
                          className={
                            statusConfig[control.status]?.className || ""
                          }
                        >
                          {statusConfig[control.status]?.label ||
                            control.status}
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {filteredControls.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No controls match the selected filter
          </p>
        </div>
      )}
    </div>
  );
}
