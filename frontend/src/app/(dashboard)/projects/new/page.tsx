"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  FileStack,
  Globe2,
  LayoutTemplate,
  Link2,
  Palette,
  Sparkles,
  Users,
} from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { apiFetch, readApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const websiteTypes = [
  { value: "landing", label: "Landing page", description: "A focused page that converts", icon: Globe2 },
  { value: "portfolio", label: "Portfolio", description: "A showcase for your work", icon: Palette },
  { value: "saas", label: "SaaS product", description: "A product or application site", icon: LayoutTemplate },
  { value: "ecommerce", label: "Online store", description: "A considered shopping experience", icon: FileStack },
  { value: "blog", label: "Publication", description: "Editorial and content-led", icon: FileStack },
  { value: "other", label: "Something else", description: "A custom direction", icon: Sparkles },
];

const styleOptions = [
  "Quietly minimal",
  "Editorial",
  "Modern and technical",
  "Warm and approachable",
  "Bold and expressive",
];

const projectFormSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters for the project name.").max(120),
  description: z.string().trim().max(5000, "Keep the description under 5,000 characters."),
  websiteType: z.string().min(1, "Choose a website type."),
  targetAudience: z.string().trim().max(500),
  visualStyle: z.string().max(2000),
  prompt: z.string().trim().min(10, "Add at least 10 characters to your brief.").max(10000),
  referenceUrl: z
    .string()
    .trim()
    .url("Enter a complete URL, such as https://example.com.")
    .or(z.literal("")),
});

type ProjectForm = z.infer<typeof projectFormSchema>;

interface ApiProject {
  id: string;
  name: string;
}

function isApiProject(value: unknown): value is ApiProject {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

export default function NewProjectPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [savedProject, setSavedProject] = useState<ApiProject | null>(null);
  const [completed, setCompleted] = useState(false);
  const idempotencyRef = useRef<{ request: string; key: string } | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      description: "",
      websiteType: "",
      targetAudience: "",
      visualStyle: "",
      prompt: "",
      referenceUrl: "",
    },
  });

  const selectedType = watch("websiteType");
  const selectedStyle = watch("visualStyle");
  const prompt = watch("prompt");

  const saveDraft = async (data: Pick<ProjectForm, "name" | "description">) => {
    const response = await apiFetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.name,
        description: data.description || undefined,
      }),
    });
    if (!response.ok) throw new Error(await readApiError(response));
    const result = await response.json();
    if (!isApiProject(result?.data)) throw new Error("The project was saved, but its details could not be read.");
    setSavedProject(result.data);
    return result.data;
  };

  const onGenerate = async (data: ProjectForm) => {
    setSaving(true);
    setRequestError("");
    try {
      const project = savedProject ?? await saveDraft(data);
      if (savedProject) {
        const updateResponse = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.name,
            description: data.description || "",
          }),
        });
        if (!updateResponse.ok) throw new Error(await readApiError(updateResponse));
      }

      const requirements = [
        `Website type: ${websiteTypes.find((type) => type.value === data.websiteType)?.label ?? data.websiteType}.`,
        data.description && `Project description: ${data.description}`,
        data.targetAudience && `Target audience: ${data.targetAudience}`,
        `Creative brief: ${data.prompt}`,
        data.referenceUrl && `Reference URL for inspiration: ${data.referenceUrl}`,
      ].filter(Boolean).join("\n\n");

      const generationInput = {
        requirements,
        preferences: data.visualStyle
          ? { style: data.visualStyle }
          : undefined,
      };
      const requestIdentity = JSON.stringify(generationInput);
      if (idempotencyRef.current?.request !== requestIdentity) {
        idempotencyRef.current = {
          request: requestIdentity,
          key: crypto.randomUUID(),
        };
      }

      const generationResponse = await apiFetch(
        `/api/projects/${encodeURIComponent(project.id)}/generations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idempotencyRef.current.key,
          },
          body: JSON.stringify(generationInput),
        }
      );
      if (!generationResponse.ok) {
        idempotencyRef.current = null;
        throw new Error(await readApiError(generationResponse));
      }
      await generationResponse.json();
      setCompleted(true);
      router.push(`/projects/${encodeURIComponent(project.id)}`);
      router.refresh();
    } catch (cause) {
      setRequestError(cause instanceof Error ? cause.message : "The request could not be completed.");
    } finally {
      setSaving(false);
    }
  };

  const onSaveDraft = async () => {
    const data = getValues();
    const validName = z.string().trim().min(2).max(120).safeParse(data.name);
    if (!validName.success) {
      setError("name", { type: "validate", message: "Use at least 2 characters for the project name." });
      return;
    }

    setSaving(true);
    setRequestError("");
    try {
      const project = savedProject ?? await saveDraft({
        name: validName.data,
        description: data.description,
      });
      router.push(`/projects/${encodeURIComponent(project.id)}`);
    } catch (cause) {
      setRequestError(cause instanceof Error ? cause.message : "The draft could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1100px]">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Link href="/projects" className="inline-flex items-center gap-2 text-[12px] font-medium text-secondary-text transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
        </Link>
        <div className="mt-7 max-w-2xl">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-secondary-text">A new canvas</p>
          <h1 className="text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.055em]">
            Give your idea a shape.
          </h1>
          <p className="mt-3 text-[13px] leading-6 text-secondary-text">
            Set a direction, add your brief, and let the first draft take form. You can refine the project after it’s created.
          </p>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit(onGenerate)} className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]" noValidate>
        <div className="space-y-5">
          <section className="rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary-background"><FileStack className="h-4 w-4" /></span>
              <div>
                <h2 className="text-[14px] font-semibold tracking-tight">The essentials</h2>
                <p className="mt-1 text-[11px] text-secondary-text">Give your project a name and a clear purpose.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="project-name">Project name</Label>
                <Input
                  id="project-name"
                  {...register("name")}
                  placeholder="e.g. Northline Studio"
                  maxLength={120}
                  error={Boolean(errors.name)}
                  aria-describedby={errors.name ? "project-name-error" : undefined}
                />
                {errors.name && <p id="project-name-error" className="text-xs text-red-600" role="alert">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-description">What is this website for?</Label>
                <Textarea
                  id="project-description"
                  {...register("description")}
                  placeholder="A short overview of the business, product, or idea."
                  rows={3}
                  maxLength={5000}
                  className="resize-y"
                />
                {errors.description && <p className="text-xs text-red-600" role="alert">{errors.description.message}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary-background"><Globe2 className="h-4 w-4" /></span>
              <div>
                <h2 className="text-[14px] font-semibold tracking-tight">Choose a direction</h2>
                <p className="mt-1 text-[11px] text-secondary-text">This helps shape the structure of your first design.</p>
              </div>
            </div>

            <fieldset>
              <legend className="mb-3 text-[12px] font-medium">Website type</legend>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {websiteTypes.map(({ value, label, description, icon: Icon }) => {
                  const selected = selectedType === value;
                  return (
                    <label
                      key={value}
                      className={`relative flex min-h-[78px] cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition-all focus-within:ring-2 focus-within:ring-ring ${selected ? "border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900" : "border-border hover:border-zinc-400 hover:bg-zinc-50/60"}`}
                    >
                      <input
                        type="radio"
                        value={value}
                        className="sr-only"
                        {...register("websiteType")}
                      />
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600" strokeWidth={1.8} />
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold">{label}</span>
                        <span className="mt-1 block text-[10px] leading-4 text-secondary-text">{description}</span>
                      </span>
                      {selected && <Check className="ml-auto h-3.5 w-3.5 shrink-0" />}
                    </label>
                  );
                })}
              </div>
              {errors.websiteType && <p className="mt-2 text-xs text-red-600" role="alert">{errors.websiteType.message}</p>}
            </fieldset>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="target-audience" className="inline-flex items-center gap-2"><Users className="h-3.5 w-3.5" /> Who is it for?</Label>
                <Input
                  id="target-audience"
                  {...register("targetAudience")}
                  placeholder="e.g. Independent designers"
                  maxLength={500}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="style-preference" className="inline-flex items-center gap-2"><Palette className="h-3.5 w-3.5" /> Visual style</Label>
                <select
                  id="style-preference"
                  {...register("visualStyle")}
                  className="input-base h-10"
                >
                  <option value="">Let the brief decide</option>
                  {styleOptions.map((style) => <option key={style} value={style}>{style}</option>)}
                </select>
                {selectedStyle && <p className="text-[10px] text-secondary-text">Style preference: {selectedStyle}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="h-4 w-4" /></span>
              <div>
                <h2 className="text-[14px] font-semibold tracking-tight">Your creative brief</h2>
                <p className="mt-1 text-[11px] text-secondary-text">Describe what you want the website to communicate and include.</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="creative-brief">What should we create?</Label>
              <Textarea
                id="creative-brief"
                {...register("prompt")}
                rows={7}
                maxLength={10000}
                placeholder="Describe the key pages or sections, the feeling you want to create, important content, and anything visitors should be able to do…"
                className="resize-y leading-6"
                error={Boolean(errors.prompt)}
              />
              <div className="flex items-center justify-between gap-3">
                {errors.prompt ? <p className="text-xs text-red-600" role="alert">{errors.prompt.message}</p> : <p className="text-[10px] text-secondary-text">A specific brief gives the generated design a stronger starting point.</p>}
                <span className="shrink-0 text-[10px] tabular-nums text-secondary-text">{prompt?.length ?? 0}/10,000</span>
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <Label htmlFor="reference-url" className="inline-flex items-center gap-2"><Link2 className="h-3.5 w-3.5" /> Reference website <span className="font-normal text-secondary-text">Optional</span></Label>
              <Input
                id="reference-url"
                {...register("referenceUrl")}
                type="url"
                placeholder="https://example.com"
                error={Boolean(errors.referenceUrl)}
              />
              {errors.referenceUrl ? (
                <p className="text-xs text-red-600" role="alert">{errors.referenceUrl.message}</p>
              ) : (
                <p className="text-[10px] text-secondary-text">We’ll pass the URL as context in your brief; external pages aren’t fetched in this version.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[92px]">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
            <div className="bg-[#09090B] p-5 text-white">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10"><Sparkles className="h-4 w-4" /></span>
              <h2 className="mt-5 text-[16px] font-medium tracking-tight">A first draft, shaped by you.</h2>
              <p className="mt-2 text-[11px] leading-5 text-white/60">Your brief is validated and saved before generation begins.</p>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-start gap-2.5 text-[11px] text-secondary-text">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
                <span>Design output is checked against the shared schema.</span>
              </div>
              <div className="flex items-start gap-2.5 text-[11px] text-secondary-text">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
                <span>Your project is created before the AI request starts.</span>
              </div>
              <div className="flex items-start gap-2.5 text-[11px] text-secondary-text">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
                <span>You can return to the saved project if generation fails.</span>
              </div>
              <div className="border-t border-border pt-4">
                <Button type="submit" className="w-full" loading={saving} disabled={saving || completed}>
                  <Sparkles className="h-4 w-4" />
                  {savedProject ? "Try generation again" : "Generate first draft"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void onSaveDraft()}
                  className="mt-3 w-full rounded-lg px-3 py-2 text-[11px] font-medium text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground disabled:opacity-50"
                >
                  Save as draft instead
                </button>
              </div>
            </div>
          </div>
          {requestError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-[11px] leading-5 text-red-800">
              <p className="font-semibold">We couldn’t complete that request.</p>
              <p className="mt-1">{requestError}</p>
              {savedProject && (
                <Link href={`/projects/${encodeURIComponent(savedProject.id)}`} className="mt-2 inline-flex items-center gap-1 font-semibold underline underline-offset-2">
                  Open saved project <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          )}
          <p className="px-1 text-[10px] leading-5 text-secondary-text">
            AI generation runs on configured cloud providers. No website is considered ready until the backend confirms a valid design.
          </p>
        </aside>
      </form>
    </div>
  );
}
