"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  Clock3,
  FolderKanban,
  Grid2X2,
  List,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { apiFetch, readApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkeletonCard } from "@/components/ui/skeleton";

type Status = "draft" | "generating" | "ready" | "failed";
type SortBy = "createdAt" | "updatedAt";

interface Project {
  id: string;
  name: string;
  description: string;
  status: Status;
  thumbnail: string | null;
  updatedAt: string;
  createdAt: string;
}

const statusStyles: Record<Status, string> = {
  draft: "border-zinc-200 bg-white text-zinc-600",
  generating: "border-zinc-300 bg-zinc-100 text-zinc-700",
  ready: "border-zinc-900 bg-zinc-900 text-white",
  failed: "border-red-200 bg-red-50 text-red-700",
};

function isProject(value: unknown): value is Project {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [sortBy, setSortBy] = useState<SortBy>("updatedAt");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: "1",
      limit: "100",
      sortBy,
      sortOrder: "desc",
    });
    if (search.trim()) params.set("search", search.trim());
    if (status !== "all") params.set("status", status);

    try {
      const response = await apiFetch(`/api/projects?${params.toString()}`);
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = await response.json();
      setProjects(Array.isArray(payload?.data) ? payload.data.filter(isProject) : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load projects.");
    } finally {
      setLoading(false);
    }
  }, [router, search, sortBy, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadProjects(), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadProjects, search]);

  const deleteProject = async (project: Project) => {
    if (!window.confirm(`Move “${project.name}” to trash?`)) return;
    setRemovingId(project.id);
    try {
      const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(await readApiError(response));
      setProjects((current) => current.filter((entry) => entry.id !== project.id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete the project.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
      >
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-secondary-text">Workspace</p>
          <h1 className="text-[clamp(2rem,4vw,3rem)] font-semibold leading-none tracking-[-0.055em]">Projects</h1>
          <p className="mt-3 text-[13px] text-secondary-text">The ideas you’re shaping, in one thoughtful space.</p>
        </div>
        <Link href="/projects/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
          <Plus className="h-4 w-4" /> New website
        </Link>
      </motion.div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-elevated p-3 sm:flex-row sm:items-center sm:p-4">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-text" />
          <Input
            aria-label="Search projects"
            placeholder="Search project names"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-9 border-transparent bg-secondary-background pl-9 text-xs focus-visible:border-border"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="project-status">Filter by status</label>
          <select
            id="project-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as "all" | Status)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="generating">Generating</option>
            <option value="ready">Ready</option>
            <option value="failed">Failed</option>
          </select>
          <label className="sr-only" htmlFor="project-sort">Sort projects</label>
          <span className="relative">
            <ArrowDownWideNarrow className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary-text" />
            <select
              id="project-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortBy)}
              className="h-9 appearance-none rounded-lg border border-border bg-background pl-8 pr-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="updatedAt">Recently updated</option>
              <option value="createdAt">Recently created</option>
            </select>
          </span>
          <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Project layout">
            <button type="button" onClick={() => setLayout("grid")} aria-pressed={layout === "grid"} aria-label="Grid layout" className={`rounded-md p-1.5 ${layout === "grid" ? "bg-primary text-primary-foreground" : "text-secondary-text hover:text-foreground"}`}>
              <Grid2X2 className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setLayout("list")} aria-pressed={layout === "list"} aria-label="List layout" className={`rounded-md p-1.5 ${layout === "list" ? "bg-primary text-primary-foreground" : "text-secondary-text hover:text-foreground"}`}>
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-800">
          <span className="flex items-center gap-2"><TriangleAlert className="h-4 w-4" />{error}</span>
          <button type="button" className="font-medium underline underline-offset-2" onClick={() => void loadProjects()}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => <SkeletonCard key={item} />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-16 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-border bg-white text-zinc-500 shadow-sm">
            {search || status !== "all" ? <Search className="h-5 w-5" /> : <FolderKanban className="h-5 w-5" />}
          </span>
          <h2 className="mt-4 text-[15px] font-semibold tracking-tight">
            {search || status !== "all" ? "No projects found" : "A clean slate"}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-[12px] leading-5 text-secondary-text">
            {search || status !== "all" ? "Adjust your search or filters to find another project." : "Create your first website project and bring an idea to life."}
          </p>
          {search || status !== "all" ? (
            <Button variant="outline" size="sm" className="mt-5" onClick={() => { setSearch(""); setStatus("all"); }}>Clear filters</Button>
          ) : (
            <Link href="/projects/new" className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-[12px] font-medium text-primary-foreground hover:bg-primary-hover">
              <Plus className="h-3.5 w-3.5" /> Create a website
            </Link>
          )}
        </div>
      ) : (
        <div className={layout === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "space-y-3"}>
          {projects.map((project, index) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.035, 0.25), duration: 0.28 }}
              className={`group overflow-hidden rounded-xl border border-border bg-surface-elevated transition-all hover:border-zinc-300 hover:shadow-md ${layout === "list" ? "flex items-center gap-4 p-3 sm:gap-6 sm:p-4" : ""}`}
            >
              <Link
                href={`/projects/${encodeURIComponent(project.id)}`}
                className={layout === "grid" ? "block" : "flex min-w-0 flex-1 items-center gap-4"}
              >
                <div className={`relative overflow-hidden bg-[#F1F1F0] ${layout === "grid" ? "aspect-[1.9/1] border-b border-border" : "h-16 w-24 shrink-0 rounded-lg"}`}>
                  {project.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.thumbnail} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center">
                      <div className="h-[68%] w-[68%] rounded-t-md border border-black/10 bg-white shadow-sm">
                        <div className="mx-2 mt-3 h-1 w-1/3 rounded-full bg-zinc-200" />
                        <div className="mx-2 mt-2 h-2 w-3/4 rounded-sm bg-zinc-800" />
                        <div className="mx-2 mt-2 h-1 w-1/2 rounded-full bg-zinc-200" />
                      </div>
                    </div>
                  )}
                  {layout === "grid" && <span className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusStyles[project.status] ?? statusStyles.draft}`}>{project.status}</span>}
                </div>
                <div className={`min-w-0 ${layout === "grid" ? "p-4" : "flex-1"}`}>
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-[13px] font-semibold tracking-[-0.01em] group-hover:underline">{project.name}</h2>
                    {layout === "list" && <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusStyles[project.status] ?? statusStyles.draft}`}>{project.status}</span>}
                  </div>
                  <p className={`mt-1 text-[11px] leading-5 text-secondary-text ${layout === "grid" ? "line-clamp-2 min-h-10" : "truncate"}`}>
                    {project.description || "No description yet"}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] text-secondary-text">
                    <Clock3 className="h-3 w-3" /> Updated {formatDate(project.updatedAt)}
                  </span>
                </div>
              </Link>
              <div className={`flex items-center gap-2 ${layout === "grid" ? "justify-between border-t border-border px-4 py-2.5" : "shrink-0"}`}>
                {layout === "grid" ? (
                  <span className="text-[10px] text-secondary-text">Created {formatDate(project.createdAt)}</span>
                ) : null}
                <Link href={`/projects/${encodeURIComponent(project.id)}`} className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary-text hover:text-foreground">
                  Open <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  aria-label={`Delete ${project.name}`}
                  disabled={removingId === project.id}
                  onClick={() => void deleteProject(project)}
                  className="rounded-md p-1.5 text-secondary-text transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
      {!loading && projects.length > 0 && (
        <p className="text-center text-[11px] text-secondary-text">
          Showing {projects.length} project{projects.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
