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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Plus,
  Sparkles,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

interface Policy {
  id: string;
  title: string;
  version: number;
  status: string;
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
  approvedBy: string | null;
}

const POLICY_TYPES = [
  {
    id: "information-security",
    title: "Information Security Policy",
    description: "Comprehensive policy covering information security practices",
  },
  {
    id: "access-control",
    title: "Access Control Policy",
    description: "Controls for managing user access and authentication",
  },
  {
    id: "data-protection",
    title: "Data Protection Policy",
    description: "Data privacy and protection requirements",
  },
  {
    id: "incident-response",
    title: "Incident Response Policy",
    description: "Procedures for detecting and responding to security incidents",
  },
  {
    id: "business-continuity",
    title: "Business Continuity Policy",
    description: "Plans for maintaining operations during disruptions",
  },
  {
    id: "vendor-management",
    title: "Vendor Management Policy",
    description: "Requirements for managing third-party vendor risks",
  },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-slate-100 text-slate-700" },
  review: { label: "In Review", className: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-700" },
  archived: { label: "Archived", className: "bg-red-100 text-red-700" },
};

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [generating, setGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [selectedFramework, setSelectedFramework] = useState("soc2");

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = () => {
    fetch("/api/policies")
      .then((res) => res.json())
      .then(setPolicies)
      .catch(() => toast.error("Failed to load policies"))
      .finally(() => setLoading(false));
  };

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: createTitle }),
      });
      if (!res.ok) throw new Error();
      toast.success("Policy created");
      setShowCreateDialog(false);
      setCreateTitle("");
      fetchPolicies();
    } catch {
      toast.error("Failed to create policy");
    }
  };

  const handleGenerate = async () => {
    if (!selectedType) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/policies/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType,
          framework: selectedFramework,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Policy generated with AI");
      setShowGenerateDialog(false);
      setSelectedType("");
      fetchPolicies();
    } catch {
      toast.error("Failed to generate policy");
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/policies/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setPolicies((prev) => prev.filter((p) => p.id !== id));
      toast.success("Policy deleted");
    } catch {
      toast.error("Failed to delete policy");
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
          <h1 className="text-2xl font-bold">Policies</h1>
          <p className="text-muted-foreground">
            {policies.length} polic{policies.length !== 1 ? "ies" : "y"}{" "}
            created
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Create Manually
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Policy</DialogTitle>
                <DialogDescription>
                  Create a new blank policy document.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Policy Title</Label>
                  <Input
                    value={createTitle}
                    onChange={(e) => setCreateTitle(e.target.value)}
                    placeholder="e.g., Information Security Policy"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={!createTitle}>
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog
            open={showGenerateDialog}
            onOpenChange={setShowGenerateDialog}
          >
            <DialogTrigger asChild>
              <Button>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate with AI
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>AI Policy Generator</DialogTitle>
                <DialogDescription>
                  Generate a complete policy document using AI.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Policy Type</Label>
                  <Select
                    value={selectedType}
                    onValueChange={setSelectedType}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a policy type" />
                    </SelectTrigger>
                    <SelectContent>
                      {POLICY_TYPES.map((pt) => (
                        <SelectItem key={pt.id} value={pt.id}>
                          {pt.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedType && (
                    <p className="text-xs text-muted-foreground">
                      {POLICY_TYPES.find((p) => p.id === selectedType)
                        ?.description}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Target Framework</Label>
                  <Select
                    value={selectedFramework}
                    onValueChange={setSelectedFramework}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="soc2">SOC 2</SelectItem>
                      <SelectItem value="gdpr">GDPR</SelectItem>
                      <SelectItem value="iso27001">ISO 27001</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowGenerateDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleGenerate}
                  disabled={!selectedType || generating}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {generating ? "Generating..." : "Generate Policy"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            All Policies
          </CardTitle>
        </CardHeader>
        <CardContent>
          {policies.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto mb-2 opacity-50 text-muted-foreground" />
              <p className="text-muted-foreground">No policies yet</p>
              <p className="text-xs text-muted-foreground">
                Create a policy manually or generate one with AI
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {policies.map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell>
                      <Link
                        href={`/policies/${policy.id}`}
                        className="font-medium hover:underline"
                      >
                        {policy.title}
                      </Link>
                    </TableCell>
                    <TableCell>v{policy.version}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          statusConfig[policy.status]?.className || ""
                        }
                      >
                        {statusConfig[policy.status]?.label || policy.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {policy.aiGenerated ? (
                        <Badge
                          variant="outline"
                          className="text-purple-600 border-purple-200"
                        >
                          <Sparkles className="h-3 w-3 mr-1" />
                          AI
                        </Badge>
                      ) : (
                        <Badge variant="outline">Manual</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(policy.updatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Link href={`/policies/${policy.id}`}>
                          <Button variant="ghost" size="icon">
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => handleDelete(policy.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
