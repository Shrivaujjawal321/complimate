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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Risk {
  id: string;
  title: string;
  description: string;
  likelihood: string;
  impact: string;
  status: string;
  mitigation: string | null;
  owner: string | null;
  createdAt: string;
}

const likelihoodLevels = ["low", "medium", "high", "critical"];
const impactLevels = ["low", "medium", "high", "critical"];

const statusConfig: Record<string, { label: string; className: string }> = {
  identified: {
    label: "Identified",
    className: "bg-slate-100 text-slate-700",
  },
  assessing: {
    label: "Assessing",
    className: "bg-blue-100 text-blue-700",
  },
  mitigating: {
    label: "Mitigating",
    className: "bg-amber-100 text-amber-700",
  },
  mitigated: {
    label: "Mitigated",
    className: "bg-emerald-100 text-emerald-700",
  },
  accepted: {
    label: "Accepted",
    className: "bg-purple-100 text-purple-700",
  },
};

const severityColor: Record<string, string> = {
  low: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-orange-100 text-orange-700",
  critical: "bg-red-100 text-red-700",
};

function RiskMatrix({ risks }: { risks: Risk[] }) {
  const grid = likelihoodLevels.map((l) =>
    impactLevels.map(
      (i) =>
        risks.filter((r) => r.likelihood === l && r.impact === i).length
    )
  );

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
            <th className="p-2 text-xs text-muted-foreground" />
            {impactLevels.map((i) => (
              <th key={i} className="p-2 text-xs capitalize font-medium">
                {i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...likelihoodLevels].reverse().map((l, lIdx) => (
            <tr key={l}>
              <td className="p-2 text-xs capitalize font-medium text-right pr-3">
                {l}
              </td>
              {impactLevels.map((i, iIdx) => {
                const reversedLIdx = likelihoodLevels.length - 1 - lIdx;
                const count = grid[reversedLIdx][iIdx];
                return (
                  <td key={i} className="p-1">
                    <div
                      className={`rounded-lg p-3 min-h-[48px] flex items-center justify-center font-bold ${cellColor(reversedLIdx, iIdx)}`}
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
      <div className="flex justify-between mt-1 text-xs text-muted-foreground px-12">
        <span />
        <span>Impact &rarr;</span>
      </div>
      <div className="text-xs text-muted-foreground -mt-16 -ml-1 writing-mode-vertical">
        <span className="block transform -rotate-90 origin-center translate-y-6">
          Likelihood &uarr;
        </span>
      </div>
    </div>
  );
}

export default function RisksPage() {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    likelihood: "medium",
    impact: "medium",
    mitigation: "",
    owner: "",
  });

  useEffect(() => {
    fetchRisks();
  }, []);

  const fetchRisks = () => {
    fetch("/api/risks")
      .then((res) => res.json())
      .then(setRisks)
      .catch(() => toast.error("Failed to load risks"))
      .finally(() => setLoading(false));
  };

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/risks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Risk created");
      setShowDialog(false);
      setForm({
        title: "",
        description: "",
        likelihood: "medium",
        impact: "medium",
        mitigation: "",
        owner: "",
      });
      fetchRisks();
    } catch {
      toast.error("Failed to create risk");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/risks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setRisks((prev) => prev.filter((r) => r.id !== id));
      toast.success("Risk deleted");
    } catch {
      toast.error("Failed to delete risk");
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/risks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setRisks((prev) => prev.map((r) => (r.id === id ? updated : r)));
      toast.success("Risk status updated");
    } catch {
      toast.error("Failed to update risk");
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
          <h1 className="text-2xl font-bold">Risk Register</h1>
          <p className="text-muted-foreground">
            {risks.length} risk{risks.length !== 1 ? "s" : ""} identified
          </p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Risk
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Risk</DialogTitle>
              <DialogDescription>
                Document a new risk for the register.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Risk title"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe the risk"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Likelihood</Label>
                  <Select
                    value={form.likelihood}
                    onValueChange={(v) =>
                      setForm((prev) => ({ ...prev, likelihood: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Impact</Label>
                  <Select
                    value={form.impact}
                    onValueChange={(v) =>
                      setForm((prev) => ({ ...prev, impact: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mitigation Strategy</Label>
                <Textarea
                  value={form.mitigation}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      mitigation: e.target.value,
                    }))
                  }
                  placeholder="How will this risk be mitigated?"
                />
              </div>
              <div className="space-y-2">
                <Label>Owner</Label>
                <Input
                  value={form.owner}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, owner: e.target.value }))
                  }
                  placeholder="Risk owner"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!form.title || !form.description}
              >
                Add Risk
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Risk Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Matrix</CardTitle>
          <CardDescription>
            Visual distribution of risks by likelihood and impact
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RiskMatrix risks={risks} />
        </CardContent>
      </Card>

      {/* Risk Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            All Risks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {risks.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="h-12 w-12 mx-auto mb-2 opacity-50 text-muted-foreground" />
              <p className="text-muted-foreground">No risks documented yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Likelihood</TableHead>
                  <TableHead>Impact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {risks.map((risk) => (
                  <TableRow key={risk.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{risk.title}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-xs">
                          {risk.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={severityColor[risk.likelihood] || ""}>
                        {risk.likelihood}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={severityColor[risk.impact] || ""}>
                        {risk.impact}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={risk.status}
                        onValueChange={(v) =>
                          handleStatusUpdate(risk.id, v)
                        }
                      >
                        <SelectTrigger className="w-32 h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusConfig).map(([key, cfg]) => (
                            <SelectItem key={key} value={key}>
                              {cfg.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm">
                      {risk.owner || "-"}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => handleDelete(risk.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
