"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Clock3, FileStack, LoaderCircle, PencilLine, Save, Sparkles, Trash2 } from "lucide-react";
import { apiFetch, readApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Project {
  id: string;
  name: string;
  description: string;
  status: "draft" | "generating" | "ready" | "failed";
  design: unknown | null;
  createdAt: string;
  updatedAt: string;
}

const statusNames: Record<Project["status"], string> = {
  draft: "Draft",
  generating: "Generating",
  ready: "Ready",
  failed: "Failed",
};

export default function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProject() {
      try {
        const response = await apiFetch(`/api/projects/${encodeURIComponent(id)}`);
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error(await readApiError(response));
        const payload = await response.json();
        if (!payload?.data) throw new Error("The project could not be found.");
        if (active) {
          setProject(payload.data);
          setName(payload.data.name);
          setDescription(payload.data.description ?? "");
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load this project.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProject();
    return () => {
      active = false;
    };
  }, [id, router]);

  const saveChanges = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!project) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = await response.json();
      setProject(payload.data);
      setNotice("Project details saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async () => {
    if (!project || !window.confirm(`Move “${project.name}” to trash?`)) return;
    setDeleting(true);
    setError("");
    try {
      const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(await readApiError(response));
      router.push("/projects");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete the project.");
      setDeleting(false);
    }
  };

  const generateDesign = async () => {
    if (!project) return;
    setGenerating(true);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}/generations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({
          requirements: `Create a website for this project: ${project.name}. ${project.description || "Create a polished, responsive first draft that fits the project name."}`,
        }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const result = await response.json();
      if (result?.data?.project) {
        setProject((current) => current ? { ...current, ...result.data.project } : current);
      }
      setNotice("The generated design is saved with this project.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Generation could not be completed.");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-3xl animate-pulse space-y-4"><div className="h-5 w-28 rounded bg-secondary-background" /><div className="h-48 rounded-2xl bg-secondary-background" /></div>;
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-border p-8 text-center">
        <h1 className="text-lg font-semibold">Project unavailable</h1>
        <p className="mt-2 text-sm text-secondary-text">{error || "This project could not be found."}</p>
        <Link href="/projects" className="mt-5 inline-flex text-sm font-medium underline underline-offset-4">Back to projects</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <Link href="/projects" className="inline-flex items-center gap-2 text-[12px] font-medium text-secondary-text hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> All projects
      </Link>
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-secondary-text">Project details</p>
          <h1 className="max-w-2xl break-words text-[clamp(2rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.055em]">{project.name}</h1>
          <p className="mt-3 flex items-center gap-2 text-[11px] text-secondary-text">
            <Clock3 className="h-3.5 w-3.5" /> Updated {formatDate(project.updatedAt)}
            <span className="mx-1 h-1 w-1 rounded-full bg-zinc-300" />
            <span className="rounded-full border border-border px-2 py-0.5">{statusNames[project.status] ?? project.status}</span>
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => void deleteProject()} loading={deleting} disabled={deleting}>
          <Trash2 className="h-4 w-4" /> Move to trash
        </Button>
      </motion.header>

      {(error || notice) && <div role={error ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-[12px] ${error ? "border-red-200 bg-red-50 text-red-800" : "border-zinc-200 bg-zinc-50 text-zinc-700"}`}>{error || notice}</div>}

      <section className="rounded-2xl border border-border bg-surface-elevated">
        <div className="flex items-start gap-3 border-b border-border px-5 py-5 sm:px-7">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-background"><PencilLine className="h-4 w-4" /></span>
          <div>
            <h2 className="text-[14px] font-semibold">Project information</h2>
            <p className="mt-1 text-[11px] text-secondary-text">Update the name or description for this project.</p>
          </div>
        </div>
        <form onSubmit={saveChanges} className="space-y-5 p-5 sm:p-7">
          <div className="space-y-2">
            <Label htmlFor="project-name">Project name</Label>
            <Input id="project-name" value={name} onChange={(event) => setName(event.target.value)} minLength={1} maxLength={120} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-description">Description</Label>
            <Textarea id="project-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={4} />
          </div>
          <div className="flex justify-end border-t border-border pt-5">
            <Button type="submit" loading={saving} disabled={saving || (name.trim() === project.name && description.trim() === project.description)}>
              <Save className="h-4 w-4" /> Save details
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-background"><FileStack className="h-4 w-4" /></span>
          <div>
            <h2 className="text-[14px] font-semibold">Design</h2>
            <p className="mt-1 text-[11px] text-secondary-text">
              {project.design ? "A validated design is saved with this project." : "This project doesn’t have a generated design yet."}
            </p>
          </div>
        </div>
        {project.design ? (
          <div className="mt-5 rounded-xl border border-border bg-secondary-background/60 p-4">
            <p className="text-[12px] font-medium">Your design is ready for the visual editor.</p>
            <p className="mt-1 text-[11px] leading-5 text-secondary-text">The editor experience is not part of this foundation phase. Your design remains saved and unchanged.</p>
          </div>
        ) : project.status !== "generating" ? (
          <Button type="button" className="mt-5" loading={generating} disabled={generating} onClick={() => void generateDesign()}>
            <Sparkles className="h-4 w-4" /> Generate a first draft
          </Button>
        ) : (
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-secondary-background/60 p-4 text-[11px] text-secondary-text">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Generation is currently running.
          </div>
        )}
      </section>
    </div>
  );
}
