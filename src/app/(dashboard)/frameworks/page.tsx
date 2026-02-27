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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Check, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface Framework {
  id: string;
  name: string;
  shortName: string;
  description: string;
  color: string;
  controlCount: number;
  selected: boolean;
  activeControls: number;
  compliantControls: number;
  compliance: number;
}

export default function FrameworksPage() {
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/frameworks")
      .then((res) => res.json())
      .then(setFrameworks)
      .catch(() => toast.error("Failed to load frameworks"))
      .finally(() => setLoading(false));
  }, []);

  const toggleFramework = (id: string) => {
    setFrameworks((prev) =>
      prev.map((fw) =>
        fw.id === id ? { ...fw, selected: !fw.selected } : fw
      )
    );
  };

  const saveSelection = async () => {
    setSaving(true);
    const selectedIds = frameworks.filter((f) => f.selected).map((f) => f.id);
    try {
      const res = await fetch("/api/frameworks/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frameworkIds: selectedIds }),
      });
      if (!res.ok) throw new Error();
      toast.success("Frameworks updated! Controls have been seeded.");
      // Refresh data
      const updatedRes = await fetch("/api/frameworks");
      const updated = await updatedRes.json();
      setFrameworks(updated);
    } catch {
      toast.error("Failed to update frameworks");
    } finally {
      setSaving(false);
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance Frameworks</h1>
          <p className="text-muted-foreground">
            Select the frameworks your organization needs to comply with
          </p>
        </div>
        <Button onClick={saveSelection} disabled={saving}>
          {saving ? "Saving..." : "Save Selection"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {frameworks.map((fw) => (
          <Card
            key={fw.id}
            className={`cursor-pointer transition-all ${fw.selected ? "ring-2 ring-emerald-500 shadow-md" : "hover:shadow-md"}`}
            onClick={() => toggleFramework(fw.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: fw.color + "20" }}
                  >
                    <Shield
                      className="h-5 w-5"
                      style={{ color: fw.color }}
                    />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {fw.shortName}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {fw.controlCount} controls
                    </CardDescription>
                  </div>
                </div>
                {fw.selected && (
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {fw.description}
              </p>
              {fw.selected && fw.activeControls > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Compliance</span>
                    <span className="font-medium">{fw.compliance}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${fw.compliance}%`,
                        backgroundColor: fw.color,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {fw.compliantControls}/{fw.activeControls} compliant
                    </span>
                    <Link
                      href={`/frameworks/${fw.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 text-emerald-600 hover:underline"
                    >
                      View controls <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
              {fw.selected && fw.activeControls === 0 && (
                <Badge variant="secondary">
                  Controls will be seeded on save
                </Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
