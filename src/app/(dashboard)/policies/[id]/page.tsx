"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Save,
  CheckCircle,
  Sparkles,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

interface Policy {
  id: string;
  title: string;
  content: string;
  version: number;
  status: string;
  aiGenerated: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-slate-100 text-slate-700" },
  review: { label: "In Review", className: "bg-amber-100 text-amber-700" },
  approved: {
    label: "Approved",
    className: "bg-emerald-100 text-emerald-700",
  },
  archived: { label: "Archived", className: "bg-red-100 text-red-700" },
};

export default function PolicyEditorPage() {
  const params = useParams();
  const router = useRouter();
  const policyId = params.id as string;
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch(`/api/policies/${policyId}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setPolicy(data);
        setTitle(data.title);
        setContent(data.content);
        setStatus(data.status);
      })
      .catch(() => toast.error("Failed to load policy"))
      .finally(() => setLoading(false));
  }, [policyId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/policies/${policyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, status }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setPolicy(updated);
      toast.success("Policy saved");
    } catch {
      toast.error("Failed to save policy");
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/policies/${policyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setPolicy(updated);
      setStatus(updated.status);
      toast.success("Policy approved");
    } catch {
      toast.error("Failed to approve policy");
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

  if (!policy) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Policy not found</p>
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
            <Badge className={statusConfig[policy.status]?.className || ""}>
              {statusConfig[policy.status]?.label || policy.status}
            </Badge>
            <Badge variant="outline">v{policy.version}</Badge>
            {policy.aiGenerated && (
              <Badge
                variant="outline"
                className="text-purple-600 border-purple-200"
              >
                <Sparkles className="h-3 w-3 mr-1" />
                AI Generated
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold mt-1">{policy.title}</h1>
        </div>
        <div className="flex gap-2">
          {status !== "approved" && (
            <Button variant="outline" onClick={handleApprove} disabled={saving}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Metadata */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Created</span>
              <p className="font-medium">
                {new Date(policy.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Last Updated</span>
              <p className="font-medium">
                {new Date(policy.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Approved By</span>
              <p className="font-medium">
                {policy.approvedBy || "Not yet approved"}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Version</span>
              <p className="font-medium">v{policy.version}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Editor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Policy Editor
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="review">In Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Content (Markdown)</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[500px] font-mono text-sm"
              placeholder="Write your policy content here using Markdown..."
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
