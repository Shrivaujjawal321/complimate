"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Upload,
  FileBox,
  Trash2,
  Save,
} from "lucide-react";
import { toast } from "sonner";

interface Evidence {
  id: string;
  title: string;
  type: string;
  source: string;
  status: string;
  collectedAt: string;
}

interface Control {
  id: string;
  controlId: string;
  title: string;
  description: string;
  category: string;
  status: string;
  framework: string;
  notes: string | null;
  owner: string | null;
  evidence: Evidence[];
}

const statusConfig: Record<string, { label: string; className: string }> = {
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
  soc2: "SOC 2",
  gdpr: "GDPR",
  iso27001: "ISO 27001",
};

export default function ControlDetailPage() {
  const params = useParams();
  const router = useRouter();
  const controlId = params.controlId as string;
  const [control, setControl] = useState<Control | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  const [owner, setOwner] = useState("");
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [evidenceForm, setEvidenceForm] = useState({
    title: "",
    type: "document",
    source: "manual",
    description: "",
  });

  useEffect(() => {
    fetch(`/api/controls/${controlId}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setControl(data);
        setNotes(data.notes || "");
        setStatus(data.status);
        setOwner(data.owner || "");
      })
      .catch(() => toast.error("Failed to load control"))
      .finally(() => setLoading(false));
  }, [controlId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/controls/${controlId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes, owner }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setControl((prev) => (prev ? { ...prev, ...updated } : prev));
      toast.success("Control updated");
    } catch {
      toast.error("Failed to update control");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadEvidence = async () => {
    try {
      const res = await fetch("/api/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          controlId: control?.id,
          ...evidenceForm,
        }),
      });
      if (!res.ok) throw new Error();
      const evidence = await res.json();
      setControl((prev) =>
        prev ? { ...prev, evidence: [...prev.evidence, evidence] } : prev
      );
      setShowUploadDialog(false);
      setEvidenceForm({
        title: "",
        type: "document",
        source: "manual",
        description: "",
      });
      toast.success("Evidence uploaded");
    } catch {
      toast.error("Failed to upload evidence");
    }
  };

  const handleDeleteEvidence = async (evidenceId: string) => {
    try {
      const res = await fetch(`/api/evidence/${evidenceId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setControl((prev) =>
        prev
          ? {
              ...prev,
              evidence: prev.evidence.filter((e) => e.id !== evidenceId),
            }
          : prev
      );
      toast.success("Evidence deleted");
    } catch {
      toast.error("Failed to delete evidence");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!control) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Control not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-muted-foreground">
              {control.controlId}
            </span>
            <Badge variant="secondary">
              {frameworkNames[control.framework] || control.framework}
            </Badge>
            <Badge className={statusConfig[control.status]?.className || ""}>
              {statusConfig[control.status]?.label || control.status}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold mt-1">{control.title}</h1>
        </div>
      </div>

      {/* Control Info */}
      <Card>
        <CardHeader>
          <CardTitle>Control Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-muted-foreground">Description</Label>
            <p className="text-sm mt-1">{control.description}</p>
          </div>
          <div>
            <Label className="text-muted-foreground">Category</Label>
            <p className="text-sm mt-1">{control.category}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="compliant">Compliant</SelectItem>
                  <SelectItem value="non_compliant">Non-Compliant</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Owner</Label>
              <Input
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Assign an owner"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add implementation notes, comments, or next steps..."
              className="min-h-[100px]"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Evidence Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileBox className="h-5 w-5" />
                Evidence
              </CardTitle>
              <CardDescription>
                {control.evidence.length} evidence item
                {control.evidence.length !== 1 ? "s" : ""} attached
              </CardDescription>
            </div>
            <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Evidence
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload Evidence</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={evidenceForm.title}
                      onChange={(e) =>
                        setEvidenceForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      placeholder="Evidence title"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={evidenceForm.type}
                        onValueChange={(v) =>
                          setEvidenceForm((prev) => ({ ...prev, type: v }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="document">Document</SelectItem>
                          <SelectItem value="screenshot">Screenshot</SelectItem>
                          <SelectItem value="log">Log</SelectItem>
                          <SelectItem value="config">Configuration</SelectItem>
                          <SelectItem value="report">Report</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Source</Label>
                      <Select
                        value={evidenceForm.source}
                        onValueChange={(v) =>
                          setEvidenceForm((prev) => ({ ...prev, source: v }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">Manual Upload</SelectItem>
                          <SelectItem value="aws">AWS</SelectItem>
                          <SelectItem value="gcp">GCP</SelectItem>
                          <SelectItem value="github">GitHub</SelectItem>
                          <SelectItem value="automated">Automated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={evidenceForm.description}
                      onChange={(e) =>
                        setEvidenceForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Describe this evidence"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setShowUploadDialog(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUploadEvidence}
                    disabled={!evidenceForm.title}
                  >
                    Upload
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {control.evidence.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileBox className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No evidence attached yet</p>
              <p className="text-xs">Upload evidence to support this control</p>
            </div>
          ) : (
            <div className="divide-y">
              {control.evidence.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 py-3"
                >
                  <FileBox className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{ev.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {ev.type} | {ev.source} |{" "}
                      {new Date(ev.collectedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant={ev.status === "current" ? "default" : "secondary"}
                  >
                    {ev.status}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-700"
                    onClick={() => handleDeleteEvidence(ev.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
