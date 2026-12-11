"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  FileStack,
  FolderKanban,
  Plus,
  Search,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { apiFetch, readApiError } from "@/lib/api";
import { saveProjectBriefPrefill } from "@/lib/project-draft";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { SkeletonCard } from "@/components/ui/skeleton";

type ProjectStatus = "draft" | "generating" | "ready" | "failed";

interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  thumbnail: string | null;
  updatedAt: string;
  createdAt: string;
}

interface User {
  name: string;
}

interface DashboardStats {
  total: number;
  ready: number;
  draft: number;
  generating: number;
  failed: number;
}

function readProjectTotal(value: unknown): number {
  if (
    typeof value !== "object" ||
    value === null ||
    !("pagination" in value) ||
    typeof value.pagination !== "object" ||
    value.pagination === null ||
    !("total" in value.pagination) ||
    typeof value.pagination.total !== "number" ||
    !Number.isSafeInteger(value.pagination.total) ||
    value.pagination.total < 0
  ) {
    throw new Error("Project totals could not be read.");
  }
  return value.pagination.total;
}

const statusStyles: Record<ProjectStatus, { label: string; tone: string }> = {
  draft: { label: "Draft", tone: "border-zinc-200 bg-zinc-50 text-zinc-600" },
  generating: { label: "Generating", tone: "border-zinc-300 bg-zinc-100 text-zinc-700" },
  ready: { label: "Ready", tone: "border-zinc-900 bg-zinc-900 text-white" },
  failed: { label: "Needs attention", tone: "border-red-200 bg-red-50 text-red-700" },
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

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [query, setQuery] = useState("");
  const [quickPrompt, setQuickPrompt] = useState("");
  const quickPromptRef = useRef<HTMLTextAreaElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError("");
      try {
        const [projectResponse, userResponse, readyResponse, draftResponse, generatingResponse, failedStatusResponse] = await Promise.all([
          apiFetch("/api/projects?limit=100&sortBy=updatedAt&sortOrder=desc"),
          apiFetch("/api/auth/me"),
          apiFetch("/api/projects?limit=1&status=ready"),
          apiFetch("/api/projects?limit=1&status=draft"),
          apiFetch("/api/projects?limit=1&status=generating"),
          apiFetch("/api/projects?limit=1&status=failed"),
        ]);
        if ([projectResponse, userResponse, readyResponse, draftResponse, generatingResponse, failedStatusResponse].some((response) => response.status === 401)) {
          router.replace("/login");
          return;
        }
        const responses = [projectResponse, userResponse, readyResponse, draftResponse, generatingResponse, failedStatusResponse];
        const failedResponse = responses.find((response) => !response.ok);
        if (failedResponse) throw new Error(await readApiError(failedResponse));
        const [projectPayload, userPayload, readyPayload, draftPayload, generatingPayload, failedPayload] = await Promise.all([
          projectResponse.json(),
          userResponse.json(),
          readyResponse.json(),
          draftResponse.json(),
          generatingResponse.json(),
          failedStatusResponse.json(),
        ]);
        if (!active) return;
        const records = Array.isArray(projectPayload?.data)
          ? projectPayload.data.filter(isProject)
          : [];
        setProjects(records);
        setStats({
          total: readProjectTotal(projectPayload),
          ready: readProjectTotal(readyPayload),
          draft: readProjectTotal(draftPayload),
          generating: readProjectTotal(generatingPayload),
          failed: readProjectTotal(failedPayload),
        });
        setUser(userPayload?.data?.user ?? null);
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load your workspace.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadDashboard();
    return () => {
      active = false;
    };
  }, [reloadKey, router]);

  const filteredProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return projects.filter(
      (project) =>
        !normalized ||
        project.name.toLowerCase().includes(normalized) ||
        project.description?.toLowerCase().includes(normalized)
    );
  }, [projects, query]);

  const deleteProject = async (project: Project) => {
    if (!window.confirm(`Move “${project.name}” to trash?`)) return;
    setDeletingId(project.id);
    try {
      const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(await readApiError(response));
      setProjects((current) => current.filter((item) => item.id !== project.id));
      setStats((current) =>
        current
          ? {
              ...current,
              total: Math.max(0, current.total - 1),
              [project.status]: Math.max(0, current[project.status] - 1),
            }
          : current
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete the project.");
    } finally {
      setDeletingId(null);
    }
  };

  const continueFromPrompt = () => {
    const brief = quickPromptRef.current?.value.trim() ?? quickPrompt.trim();
    if (brief) {
      try {
        saveProjectBriefPrefill(brief);
      } catch {
        setError("Your browser could not save this brief for the next step. Please try again.");
        return;
      }
    }
    router.push("/projects/new");
  };

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "there";

  return (
    <div className="space-y-10">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
      >
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-secondary-text">
            Your workspace
          </p>
          <h1 className="text-[clamp(2rem,4vw,3.3rem)] font-semibold leading-[1.05] tracking-[-0.055em]">
            Good to see you, {firstName}.
          </h1>
          <p className="mt-3 max-w-xl text-[14px] leading-6 text-secondary-text">
            A clear space for your next big idea. Pick up where you left off or start something new.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[13px] font-medium text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Create a website
        </Link>
      </motion.section>

      <section aria-label="Project overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "All projects", value: stats?.total, icon: FolderKanban, note: "In your workspace" },
          { label: "Ready designs", value: stats?.ready, icon: Check, note: "Successfully generated" },
          { label: "Drafts", value: stats?.draft, icon: FileStack, note: "Saved for later" },
          { label: "Generating", value: stats?.generating, icon: Clock3, note: "Current project status" },
          { label: "Needs attention", value: stats?.failed, icon: TriangleAlert, note: "Generation failed" },
        ].map(({ label, value, icon: Icon, note }) => (
          <div key={label} className="rounded-xl border border-border bg-surface-elevated p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-secondary-text">{label}</span>
              <Icon className="h-4 w-4 text-secondary-text" />
            </div>
            <p className="mt-4 text-[26px] font-semibold leading-none tracking-[-.05em] tabular-nums">
              {loading ? <span className="inline-block h-7 w-10 animate-pulse rounded bg-secondary-background" aria-label="Loading" /> : value ?? "—"}
            </p>
            <p className="mt-2 text-[11px] leading-5 text-secondary-text">{note}</p>
          </div>
        ))}
      </section>

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.45 }}
        className="relative overflow-hidden rounded-2xl bg-[#09090B] px-6 py-7 text-white sm:px-9 sm:py-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,.55) 1px, transparent 0)",
            backgroundSize: "24px 24px",
            maskImage: "linear-gradient(90deg, transparent, black 62%)",
          }}
        />
        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-medium tracking-wide text-white/75">
              <Sparkles className="h-3.5 w-3.5" />
              A little help from AI
            </div>
            <h2 className="max-w-xl text-2xl font-medium leading-tight tracking-[-0.035em] sm:text-[30px]">
              From a blank page to a first draft, faster.
            </h2>
            <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/60">
              Tell us what you have in mind. Your requirements become a structured design you can keep building on.
            </p>
          </div>
          <Link
            href="/projects/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-white px-4 text-[13px] font-medium text-zinc-950 transition-colors hover:bg-zinc-200 md:self-center"
          >
            Start with a prompt
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-[11px] text-white/50">
          <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Keep the brief with the project</span>
          <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Start from your own direction</span>
        </div>
      </motion.section>

      <section className="grid gap-5 rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-secondary-text">Quick start</p>
          <h2 className="mt-2 text-[17px] font-semibold tracking-tight">What would you like to make?</h2>
          <p className="mt-1 text-[11px] leading-5 text-secondary-text">Start with a sentence. We’ll carry it into the project brief so you can add details before generating.</p>
          <Textarea
            ref={quickPromptRef}
            aria-label="Quick website idea"
            value={quickPrompt}
            onChange={(event) => setQuickPrompt(event.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="A calm portfolio for an independent ceramic artist…"
            className="mt-4 resize-y bg-background text-[12px] leading-5"
          />
          <span className="mt-1 block text-right text-[9px] tabular-nums text-secondary-text">{quickPrompt.length}/1,000</span>
        </div>
        <Button type="button" onClick={continueFromPrompt} className="h-10 w-full gap-2 lg:w-auto">
          Continue to project brief <ArrowRight className="h-4 w-4" />
        </Button>
      </section>

      <section aria-labelledby="recent-projects">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 id="recent-projects" className="text-[18px] font-semibold tracking-[-0.03em]">
                Recent projects
              </h2>
              {!loading && (
                <span className="rounded-md bg-secondary-background px-2 py-0.5 text-[11px] font-medium text-secondary-text">
                  {projects.length}
                </span>
              )}
            </div>
            <p className="mt-1 text-[12px] text-secondary-text">Your latest work, all in one place.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-text" />
              <Input
                aria-label="Search projects"
                placeholder="Find a project"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-9 border-border bg-background pl-9 text-xs"
              />
            </div>
            <Link href="/projects" className="hidden items-center gap-1 whitespace-nowrap text-[12px] font-medium text-secondary-text hover:text-foreground sm:inline-flex">
              All projects <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-800">
            <span className="inline-flex items-center gap-2"><TriangleAlert className="h-4 w-4 shrink-0" />{error}</span>
            <button type="button" className="font-medium underline underline-offset-2" onClick={() => setReloadKey((key) => key + 1)}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => <SkeletonCard key={item} />)}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.slice(0, 6).map((project, index) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.045, duration: 0.3 }}
                className="group overflow-hidden rounded-xl border border-border bg-surface-elevated transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg"
              >
                <Link
                  href={`/projects/${encodeURIComponent(project.id)}`}
                  className="block"
                  aria-label={`Open ${project.name}`}
                >
                  <div className="relative aspect-[1.9/1] overflow-hidden border-b border-border bg-[#F1F1F0]">
                    {project.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.thumbnail} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center">
                        <div className="relative h-[70%] w-[68%] overflow-hidden rounded-t-lg border border-black/10 bg-white shadow-[0_8px_24px_rgba(0,0,0,.08)]">
                          <div className="flex h-6 items-center gap-1 border-b border-zinc-100 px-2">
                            <i className="h-1 w-1 rounded-full bg-zinc-300" /><i className="h-1 w-1 rounded-full bg-zinc-300" /><i className="h-1 w-1 rounded-full bg-zinc-300" />
                            <span className="ml-auto h-1 w-8 rounded-full bg-zinc-100" />
                          </div>
                          <div className="p-3 sm:p-4">
                            <div className="h-1.5 w-9 rounded-full bg-zinc-200" />
                            <div className="mt-3 h-3 w-3/4 rounded-sm bg-zinc-800" />
                            <div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-zinc-200" />
                            <div className="mt-3 h-5 w-14 rounded-sm bg-zinc-900" />
                            <div className="mt-4 grid grid-cols-3 gap-1.5">
                              <span className="h-7 rounded-sm bg-zinc-100" /><span className="h-7 rounded-sm bg-zinc-100" /><span className="h-7 rounded-sm bg-zinc-100" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <span className={`absolute right-3 top-3 inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusStyles[project.status]?.tone ?? statusStyles.draft.tone}`}>
                      {statusStyles[project.status]?.label ?? project.status}
                    </span>
                  </div>
                </Link>
                <div className="flex items-start justify-between gap-3 px-4 py-4">
                  <div className="min-w-0">
                    <Link href={`/projects/${encodeURIComponent(project.id)}`} className="block truncate text-[13px] font-semibold tracking-[-0.01em] hover:underline">
                      {project.name}
                    </Link>
                    <p className="mt-1 line-clamp-1 text-[11px] text-secondary-text">
                      {project.description || "No description yet"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-[10px] text-secondary-text">
                    <Clock3 className="h-3 w-3" />
                    {formatDate(project.updatedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
                  <span className="text-[10px] text-secondary-text">Updated {formatDate(project.updatedAt)}</span>
                  <button
                    type="button"
                    disabled={deletingId === project.id}
                    className="text-[10px] font-medium text-secondary-text transition-colors hover:text-red-600 disabled:opacity-50"
                    onClick={() => void deleteProject(project)}
                  >
                    {deletingId === project.id ? "Removing…" : "Move to trash"}
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-14 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-border bg-white text-zinc-500 shadow-sm">
              {query ? <Search className="h-5 w-5" /> : <FolderKanban className="h-5 w-5" />}
            </span>
            <h3 className="mt-4 text-[15px] font-semibold tracking-tight">
              {query ? "No projects match that search" : "Your first project starts here"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-[12px] leading-5 text-secondary-text">
              {query ? "Try another name or clear the search." : "Create a project to give your ideas a place to take shape."}
            </p>
            {query ? (
              <Button variant="outline" size="sm" className="mt-5" onClick={() => setQuery("")}>Clear search</Button>
            ) : (
              <Link href="/projects/new" className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-[12px] font-medium text-primary-foreground hover:bg-primary-hover">
                <Plus className="h-3.5 w-3.5" /> Create your first website
              </Link>
            )}
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-[11px] text-secondary-text">
        <span className="inline-flex items-center gap-2"><FileStack className="h-3.5 w-3.5" /> A workspace for thoughtful web experiences</span>
        <Link href="/projects" className="inline-flex items-center gap-1 font-medium hover:text-foreground">
          Browse all projects <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
