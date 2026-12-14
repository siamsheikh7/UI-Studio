"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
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
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import Link from "next/link";
import { apiFetch, readApiError } from "@/lib/api";
import { projectDraftStorageKey } from "@/lib/project-draft";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/toast";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const websiteTypes = [
  { value: "landing", label: "Landing page", description: "A focused page that converts" },
  { value: "portfolio", label: "Portfolio", description: "A showcase for your work" },
  { value: "saas", label: "SaaS product", description: "A product or application site" },
  { value: "ecommerce", label: "Online store", description: "A considered shopping experience" },
  { value: "blog", label: "Publication", description: "Editorial and content-led" },
  { value: "other", label: "Something else", description: "A custom direction" },
] as const;

const styleOptions = [
  { value: "Quietly minimal", note: "Quiet, purposeful, and restrained" },
  { value: "Editorial", note: "Expressive type and considered layouts" },
  { value: "Modern and technical", note: "Precise, contemporary, and clear" },
  { value: "Warm and approachable", note: "Human, welcoming, and natural" },
  { value: "Bold and expressive", note: "Confident color and strong contrast" },
] as const;

const paletteOptions = [
  { value: "monochrome", label: "Monochrome", colors: ["#09090B", "#71717A", "#E4E4E7", "#FFFFFF"] },
  { value: "warm", label: "Soft warmth", colors: ["#352A27", "#9D7767", "#E9D8CE", "#FBF7F2"] },
  { value: "earth", label: "Earth tones", colors: ["#2F3A32", "#78836B", "#D5D1B8", "#F5F2E9"] },
  { value: "contrast", label: "High contrast", colors: ["#101010", "#EAEAEA", "#B6B6B6", "#FFFFFF"] },
] as const;

const typographyOptions = [
  { value: "Balanced sans-serif", label: "Balanced sans-serif" },
  { value: "Editorial serif", label: "Editorial serif" },
  { value: "Geometric and modern", label: "Geometric and modern" },
  { value: "Let the brief decide", label: "Let the brief decide" },
] as const;

const layoutOptions = [
  { value: "Balanced and spacious", label: "Balanced and spacious" },
  { value: "Editorial and asymmetric", label: "Editorial and asymmetric" },
  { value: "Compact and information-rich", label: "Compact and information-rich" },
  { value: "Let the brief decide", label: "Let the brief decide" },
] as const;

const projectFormSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters for the project name.").max(120),
  description: z.string().trim().max(1200, "Keep this overview under 1,200 characters."),
  websiteType: z.string().min(1, "Choose a website type."),
  targetAudience: z.string().trim().max(500, "Keep the audience under 500 characters."),
  websiteGoal: z.string().trim().min(5, "Describe the website's main goal.").max(1000),
  pages: z.string().trim().max(500, "Keep the page list under 500 characters."),
  visualStyle: z.string().min(1, "Choose a visual direction."),
  colorMood: z.enum(["monochrome", "warm", "earth", "contrast"]),
  typography: z.string().min(1),
  layout: z.string().min(1),
  responsive: z.boolean(),
  prompt: z.string().trim().min(10, "Add at least 10 characters to your brief.").max(6500),
  referenceUrl: z.string().trim().max(2048).url("Enter a complete URL, such as https://example.com.").or(z.literal("")),
});

const persistedFormSchema = z.object({
  name: z.string().max(120).optional(),
  description: z.string().max(1200).optional(),
  websiteType: z.string().max(40).optional(),
  targetAudience: z.string().max(500).optional(),
  websiteGoal: z.string().max(1000).optional(),
  pages: z.string().max(500).optional(),
  visualStyle: z.string().max(100).optional(),
  colorMood: z.enum(["monochrome", "warm", "earth", "contrast"]).optional(),
  typography: z.string().max(100).optional(),
  layout: z.string().max(100).optional(),
  responsive: z.boolean().optional(),
  prompt: z.string().max(6500).optional(),
  referenceUrl: z.string().max(2048).optional(),
}).strict();

type ProjectForm = z.infer<typeof projectFormSchema>;

const defaultValues: ProjectForm = {
  name: "",
  description: "",
  websiteType: "",
  targetAudience: "",
  websiteGoal: "",
  pages: "",
  visualStyle: "",
  colorMood: "monochrome",
  typography: "Let the brief decide",
  layout: "Let the brief decide",
  responsive: true,
  prompt: "",
  referenceUrl: "",
};

const steps = [
  { title: "Project information", description: "Name the idea and choose a website type." },
  { title: "Website requirements", description: "Clarify who it is for and what it needs to do." },
  { title: "Design preferences", description: "Set the character of the first design." },
  { title: "References & assets", description: "Add optional context for your brief." },
  { title: "Review", description: "Check your direction before creating anything." },
  { title: "AI generation", description: "Submit your brief and generate the first draft." },
] as const;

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

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="text-[12px] text-red-600" role="alert">{message}</p> : null;
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-3 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[.13em] text-secondary-text">{label}</p>
        <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-6">{value || "Not specified"}</p>
      </div>
      <button type="button" onClick={onEdit} className="shrink-0 rounded-md px-2 py-1 text-[11px] font-medium text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground">Edit</button>
    </div>
  );
}

export default function ProjectCreationWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [restored, setRestored] = useState(false);
  const [saving, setSaving] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [savedProject, setSavedProject] = useState<ApiProject | null>(null);
  const idempotencyRef = useRef<{ request: string; key: string } | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectFormSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const values = useWatch({ control });

  useEffect(() => {
    let restoredValues: ProjectForm = defaultValues;
    let restoredStep = 0;
    try {
      const saved = window.sessionStorage.getItem(projectDraftStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (typeof parsed === "object" && parsed !== null && "values" in parsed) {
          const safeValues = persistedFormSchema.safeParse(parsed.values);
          if (safeValues.success) {
            restoredValues = { ...defaultValues, ...safeValues.data };
          } else {
            setRequestError("Saved brief contained invalid fields and could not be restored. Please review your project details.");
          }
          if ("step" in parsed && typeof parsed.step === "number" && Number.isInteger(parsed.step)) {
            restoredStep = Math.min(Math.max(parsed.step, 0), steps.length - 1);
          }
        }
      }
    } catch {
      setRequestError("Saved progress could not be restored. You can continue with a fresh brief.");
    } finally {
      reset(restoredValues);
      setStep(restoredStep);
      setRestored(true);
    }
  }, [reset]);

  useEffect(() => {
    if (!restored) return;
    try {
      window.sessionStorage.setItem(projectDraftStorageKey, JSON.stringify({ values, step }));
    } catch {
      setRequestError("Your browser could not save this step. Keep this tab open while you finish the brief.");
    }
  }, [restored, step, values]);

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
    const websiteType = websiteTypes.find((type) => type.value === data.websiteType);
    const palette = paletteOptions.find((option) => option.value === data.colorMood);
    const requirements = [
      `Website type: ${websiteType?.label ?? data.websiteType}.`,
      data.description && `Project overview: ${data.description}`,
      `Primary goal: ${data.websiteGoal}`,
      data.targetAudience && `Target audience: ${data.targetAudience}`,
      data.pages && `Pages or sections to include: ${data.pages}`,
      `Creative brief: ${data.prompt}`,
      data.responsive && "Responsive requirement: consider mobile, tablet, and desktop layouts.",
      data.referenceUrl && `Reference URL for context: ${data.referenceUrl}. The page content is not fetched by this version.`,
    ].filter(Boolean).join("\n\n");

    if (requirements.length > 12_000) {
      setRequestError("This brief is longer than the generation service accepts. Shorten the details and try again.");
      return;
    }

    setSaving(true);
    setRequestError("");
    try {
      const project = savedProject ?? await saveDraft(data);
      if (savedProject) {
        const updateResponse = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: data.name, description: data.description || "" }),
        });
        if (!updateResponse.ok) throw new Error(await readApiError(updateResponse));
      }

      const generationInput = {
        requirements,
        preferences: {
          style: data.visualStyle,
          colorPalette: palette?.colors,
          typography: data.typography,
          layout: data.layout,
        },
      };
      const requestIdentity = JSON.stringify(generationInput);
      if (idempotencyRef.current?.request !== requestIdentity) {
        idempotencyRef.current = { request: requestIdentity, key: crypto.randomUUID() };
      }

      const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}/generations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyRef.current.key,
        },
        body: JSON.stringify(generationInput),
      });
      if (!response.ok) {
        idempotencyRef.current = null;
        throw new Error(await readApiError(response));
      }
      await response.json();
      window.sessionStorage.removeItem(projectDraftStorageKey);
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
      setStep(0);
      return;
    }

    setSaving(true);
    setRequestError("");
    try {
      const project = savedProject ?? await saveDraft({
        name: validName.data,
        description: data.description,
      });
      if (savedProject) {
        const response = await apiFetch(`/api/projects/${encodeURIComponent(project.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: validName.data, description: data.description || "" }),
        });
        if (!response.ok) throw new Error(await readApiError(response));
      }
      window.sessionStorage.removeItem(projectDraftStorageKey);
      router.push(`/projects/${encodeURIComponent(project.id)}`);
    } catch (cause) {
      setRequestError(cause instanceof Error ? cause.message : "The draft could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const moveForward = async () => {
    const fieldsByStep: Record<number, (keyof ProjectForm)[]> = {
      0: ["name", "websiteType"],
      1: ["websiteGoal", "prompt"],
      2: ["visualStyle"],
      3: ["colorMood", "typography", "layout", "responsive"],
      4: ["referenceUrl"],
    };
    const fields = fieldsByStep[step] ?? [];
    if (fields.length && !(await trigger(fields))) return;
    setRequestError("");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const onInvalid = (invalid: FieldErrors<ProjectForm>) => {
    const stepFields: (keyof ProjectForm)[][] = [
      ["name", "description", "websiteType"],
      ["targetAudience", "websiteGoal", "pages", "prompt"],
      ["visualStyle"],
      ["colorMood", "typography", "layout", "responsive"],
      ["referenceUrl"],
    ];
    const firstInvalidStep = stepFields.findIndex((fields) => fields.some((field) => Boolean(invalid[field])));
    if (firstInvalidStep >= 0) setStep(firstInvalidStep);
  };

  const selectedWebsiteType = websiteTypes.find((type) => type.value === values.websiteType);
  const selectedPalette = paletteOptions.find((palette) => palette.value === values.colorMood);
  const promptLength = values.prompt?.length ?? 0;

  return (
    <div className="mx-auto max-w-[1120px]">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Link href="/projects" className="inline-flex items-center gap-2 text-[12px] font-medium text-secondary-text transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
        </Link>
        <div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.17em] text-secondary-text">A new canvas</p>
            <h1 className="text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-.055em]">Give your idea a shape.</h1>
            <p className="mt-3 text-[15px] leading-7 text-secondary-text">Build a clear brief one step at a time. Your progress stays in this browser session until you save or generate.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-[10px] text-secondary-text">
            <CircleHelp className="h-3.5 w-3.5" /> 6 steps · about 3 minutes
          </span>
        </div>
      </motion.div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
        <form onSubmit={handleSubmit(onGenerate, onInvalid)} noValidate>
          <div className="mb-5 rounded-xl border border-border bg-surface-elevated p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[10px] font-medium text-secondary-text">Step {step + 1} of {steps.length}</span>
              <span className="text-[10px] font-semibold">{steps[step].title}</span>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-1.5" aria-hidden="true">
              {steps.map((item, index) => <span key={item.title} className={`h-1 rounded-full transition-colors ${index <= step ? "bg-zinc-900" : "bg-zinc-200"}`} />)}
            </div>
            <div className="mt-4">
              <h2 className="text-[17px] font-semibold tracking-tight">{steps[step].title}</h2>
              <p className="mt-1 text-[13px] leading-5 text-secondary-text">{steps[step].description}</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.section
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18 }}
              className="min-h-[400px] rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7"
            >
              {step === 0 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="project-name">Project name</Label>
                    <Input id="project-name" {...register("name")} placeholder="e.g. Northline Studio" maxLength={120} className={errors.name ? "input-error" : undefined} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "project-name-error" : undefined} />
                    <FieldError id="project-name-error" message={errors.name?.message} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="project-description">A short project overview <span className="font-normal text-secondary-text">Optional</span></Label>
                    <Textarea id="project-description" {...register("description")} placeholder="A design studio building thoughtful brand and digital experiences." rows={3} maxLength={1200} className={`resize-y ${errors.description ? "input-error" : ""}`} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "project-description-error" : undefined} />
                    <FieldError id="project-description-error" message={errors.description?.message} />
                  </div>

                  <fieldset aria-invalid={Boolean(errors.websiteType)} aria-describedby={errors.websiteType ? "website-type-error" : undefined}>
                    <legend className="mb-3 text-[12px] font-medium">What kind of website is this?</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {websiteTypes.map(({ value, label, description }) => {
                        const selected = values.websiteType === value;
                        return (
                          <label key={value} className={`relative flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border p-3 transition-all focus-within:ring-2 focus-within:ring-ring ${selected ? "border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900" : "border-border hover:border-zinc-400 hover:bg-zinc-50/60"}`}>
                            <input type="radio" value={value} className="sr-only" {...register("websiteType")} />
                            <span className="min-w-0"><span className="block text-[11px] font-semibold">{label}</span><span className="mt-1 block text-[10px] leading-4 text-secondary-text">{description}</span></span>
                            {selected && <Check className="ml-auto h-3.5 w-3.5 shrink-0" />}
                          </label>
                        );
                      })}
                    </div>
                    <FieldError id="website-type-error" message={errors.websiteType?.message} />
                  </fieldset>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="target-audience" className="inline-flex items-center gap-2"><Users className="h-3.5 w-3.5" /> Who is the website for? <span className="font-normal text-secondary-text">Optional</span></Label>
                    <Input id="target-audience" {...register("targetAudience")} placeholder="e.g. Independent designers looking for a new studio" maxLength={500} className={errors.targetAudience ? "input-error" : undefined} aria-invalid={Boolean(errors.targetAudience)} aria-describedby={errors.targetAudience ? "audience-error" : undefined} />
                    <FieldError id="audience-error" message={errors.targetAudience?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website-goal">What should the website help visitors do?</Label>
                    <Textarea id="website-goal" {...register("websiteGoal")} placeholder="Help prospective clients understand our services and book an introduction call." rows={3} maxLength={1000} className={errors.websiteGoal ? "input-error" : undefined} aria-invalid={Boolean(errors.websiteGoal)} aria-describedby={errors.websiteGoal ? "website-goal-error" : undefined} />
                    <FieldError id="website-goal-error" message={errors.websiteGoal?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website-pages">Pages or sections to include <span className="font-normal text-secondary-text">Optional</span></Label>
                    <Input id="website-pages" {...register("pages")} placeholder="Home, About, Services, Selected work, Contact" maxLength={500} className={errors.pages ? "input-error" : undefined} aria-invalid={Boolean(errors.pages)} aria-describedby={errors.pages ? "pages-error" : undefined} />
                    <FieldError id="pages-error" message={errors.pages?.message} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-end justify-between gap-3">
                      <Label htmlFor="creative-brief">Your creative brief</Label>
                      <span className="text-[9px] tabular-nums text-secondary-text">{promptLength}/6,500</span>
                    </div>
                    <Textarea id="creative-brief" {...register("prompt")} rows={7} maxLength={6500} placeholder="Describe the mood, key content, features, and what should make this website feel distinctive…" className={`resize-y leading-6 ${errors.prompt ? "input-error" : ""}`} aria-invalid={Boolean(errors.prompt)} aria-describedby={errors.prompt ? "creative-brief-error" : undefined} />
                    <FieldError id="creative-brief-error" message={errors.prompt?.message} />
                    <p className="text-[12px] leading-5 text-secondary-text">Be specific about the feeling you want to create and what visitors need to find.</p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <fieldset>
                  <legend className="mb-4 text-[12px] font-medium">Choose a visual style</legend>
                  <div className="space-y-2">
                    {styleOptions.map(({ value, note }) => {
                      const selected = values.visualStyle === value;
                      return (
                        <label key={value} className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-all focus-within:ring-2 focus-within:ring-ring ${selected ? "border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900" : "border-border hover:border-zinc-400"}`}>
                          <span><span className="block text-[13px] font-semibold">{value}</span><span className="mt-1 block text-[12px] text-secondary-text">{note}</span></span>
                          <input type="radio" value={value} className="h-4 w-4 accent-zinc-900" {...register("visualStyle")} />
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id="style-error" message={errors.visualStyle?.message} />
                  <div className="mt-6 rounded-xl bg-secondary-background p-4">
                    <p className="text-[12px] font-semibold">Let the style guide the first draft</p>
                    <p className="mt-1 text-[12px] leading-5 text-secondary-text">This preference is passed as generation context. It does not lock the design into a template.</p>
                  </div>
                </fieldset>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <fieldset>
                    <legend className="mb-3 inline-flex items-center gap-2 text-[12px] font-medium"><Palette className="h-3.5 w-3.5" /> Color direction</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {paletteOptions.map(({ value, label, colors }) => (
                        <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-ring ${values.colorMood === value ? "border-zinc-900 ring-1 ring-zinc-900" : "border-border hover:border-zinc-400"}`}>
                          <input type="radio" value={value} className="sr-only" {...register("colorMood")} />
                          <span className="flex h-7 w-[76px] shrink-0 overflow-hidden rounded-md border border-zinc-200">{colors.map((color) => <span key={color} style={{ backgroundColor: color }} className="flex-1" />)}</span>
                          <span className="flex-1 text-[10px] font-medium">{label}</span>
                          {values.colorMood === value && <Check className="h-3.5 w-3.5" />}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="typography">Typography preference</Label>
                      <select id="typography" {...register("typography")} className="input-base h-10">
                        {typographyOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="layout">Layout preference</Label>
                      <select id="layout" {...register("layout")} className="input-base h-10">
                        {layoutOptions.map((option) => <option key={option.value} value={option.label}>{option.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
                    <input type="checkbox" {...register("responsive")} className="mt-0.5 h-4 w-4 accent-zinc-900" />
                    <span><span className="block text-[12px] font-medium">Consider responsive layouts</span><span className="mt-1 block text-[12px] leading-5 text-secondary-text">Include mobile, tablet, and desktop as a requirement in the generation brief. Device previews are not available yet.</span></span>
                  </label>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="reference-url" className="inline-flex items-center gap-2"><Link2 className="h-3.5 w-3.5" /> Reference website <span className="font-normal text-secondary-text">Optional</span></Label>
                    <Input id="reference-url" {...register("referenceUrl")} type="url" placeholder="https://example.com" maxLength={2048} className={errors.referenceUrl ? "input-error" : undefined} aria-invalid={Boolean(errors.referenceUrl)} aria-describedby={errors.referenceUrl ? "reference-url-error" : undefined} />
                    <FieldError id="reference-url-error" message={errors.referenceUrl?.message} />
                  </div>
                  <div className="rounded-xl border border-border bg-[#F6F6F5] p-4">
                    <p className="text-[11px] font-semibold">How references work today</p>
                    <p className="mt-1 text-[12px] leading-5 text-secondary-text">We include this URL as text in your generation brief. The service does not fetch or analyze the web page, and there is no screenshot or image upload yet.</p>
                    <p className="text-[10px] text-secondary-text"><strong>Note:</strong> Image and screenshot upload is not currently supported. Please provide a reference URL if you have one.</p>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <div className="mb-5 rounded-xl bg-[#09090B] p-4 text-white">
                    <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-white/50">Ready for your first draft</p>
                    <p className="mt-2 text-[13px] leading-6 text-white/70">Review your inputs. Generation begins only after you confirm below.</p>
                  </div>
                  <div className="divide-y divide-border rounded-xl border border-border px-4">
                    <ReviewRow label="Project" value={`${values.name || "Untitled"} · ${selectedWebsiteType?.label ?? "No type selected"}`} onEdit={() => setStep(0)} />
                    <ReviewRow label="Goal & audience" value={`${values.websiteGoal || "No goal"}\nAudience: ${values.targetAudience || "Not specified"}\nPages: ${values.pages || "Not specified"}`} onEdit={() => setStep(1)} />
                    <ReviewRow label="Creative brief" value={values.prompt || "No brief"} onEdit={() => setStep(1)} />
                    <ReviewRow label="Visual direction" value={`${values.visualStyle || "No style"} · ${selectedPalette?.label ?? "Monochrome"} · ${values.typography || ""} · ${values.layout || ""}`} onEdit={() => setStep(2)} />
                    <ReviewRow label="Reference" value={values.referenceUrl || "No reference URL"} onEdit={() => setStep(4)} />
                  </div>
                  <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-border bg-white p-3">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <p className="text-[12px] leading-6 text-secondary-text">The backend validates the generated design before saving. Generation is synchronous and depends on a provider being configured.</p>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div>
                  <div className="mb-5 rounded-xl bg-[#09090B] p-4 text-white">
                    <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-white/50">Generation in progress</p>
                    <p className="mt-2 text-[13px] leading-6 text-white/70">Your design is being generated. This may take a few minutes.</p>
                  </div>
                  <div className="divide-y divide-border rounded-xl border border-border px-4">
                    <ReviewRow label="Project" value={`${savedProject?.name || values.name || "Untitled"} · ${selectedWebsiteType?.label ?? "No type selected"}`} onEdit={() => setStep(0)} />
                    <ReviewRow label="Goal & audience" value={`${values.websiteGoal || "No goal"}\nAudience: ${values.targetAudience || "Not specified"}\nPages: ${values.pages || "Not specified"}`} onEdit={() => setStep(1)} />
                    <ReviewRow label="Creative brief" value={values.prompt || "No brief"} onEdit={() => setStep(1)} />
                    <ReviewRow label="Visual direction" value={`${values.visualStyle || "No style"} · ${selectedPalette?.label ?? "Monochrome"} · ${values.typography || ""} · ${values.layout || ""}`} onEdit={() => setStep(2)} />
                    <ReviewRow label="Reference" value={values.referenceUrl || "No reference URL"} onEdit={() => setStep(4)} />
                  </div>
                  <div className="mt-5 flex items-center gap-2 rounded-xl border border-border bg-secondary-background/60 p-4 text-[11px] text-secondary-text">
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                    <span>Generating design…</span>
                  </div>
                </div>
              )}
            </motion.section>
          </AnimatePresence>

          {requestError && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[11px] leading-5 text-red-800">
              <p className="font-semibold">We couldn't complete that request.</p>
              <p className="mt-1">{requestError}</p>
              {savedProject && (
                <Link href={`/projects/${encodeURIComponent(savedProject.id)}`} className="mt-2 inline-flex items-center gap-1 font-semibold underline underline-offset-2">
                  Open saved project <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {step > 0 && (
                <Button type="button" variant="outline" disabled={saving} onClick={() => setStep((current) => Math.max(0, current - 1))}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              )}
              <button type="button" disabled={saving} onClick={() => void onSaveDraft()} className="rounded-lg px-3 py-2 text-[11px] font-medium text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground disabled:opacity-50">
                Save draft and leave
              </button>
            </div>
            {step < steps.length - 1 ? (
              <Button type="button" onClick={() => void moveForward()} disabled={saving}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" loading={saving} disabled={saving}>
                <Sparkles className="h-4 w-4" /> {savedProject ? "Try generation again" : "Generate first draft"} <ArrowRight className="h-4 w-4" />
              </Button>
            )}
        </form>
      </div>

        <aside className="space-y-4 lg:sticky lg:top-[92px]">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
            <div className="bg-[#09090B] p-5 text-white">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10"><Sparkles className="h-4 w-4" /></span>
              <h2 className="mt-5 text-[15px] font-medium tracking-tight">A first draft, shaped by you.</h2>
              <p className="mt-2 text-[13px] leading-6 text-white/60">Your brief is validated and saved before generation begins.</p>
            </div>
            <div className="space-y-3 p-5">
              {[
                "Your project is saved before the AI request starts.",
                "The generated design is checked against the shared schema.",
                "You can return to the project if generation fails.",
              ].map((text) => <div key={text} className="flex items-start gap-2.5 text-[12px] leading-5 text-secondary-text"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" /><span>{text}</span></div>)}
            </div>
            <div className="rounded-xl border border-border bg-surface-elevated p-4">
              <p className="px-1 text-[12px] leading-6 text-secondary-text">Your direction so far</p>
              <p className="mt-2 truncate text-[14px] font-medium">{values.name || "Untitled project"}</p>
              <p className="mt-1 text-[12px] text-secondary-text">{selectedWebsiteType?.label ?? "Choose a website type"}</p>
              <div className="mt-3 flex items-center gap-1.5">
                {(selectedPalette?.colors ?? paletteOptions[0].colors).map((color) => <span key={color} style={{ backgroundColor: color }} className="h-5 flex-1 rounded border border-zinc-200" />)}
              </div>
            </div>
            <p className="px-1 text-[12px] leading-6 text-secondary-text">AI calls use your server-configured cloud provider. No website is marked ready until the backend confirms a valid design.</p>
          </aside>
        </div>
      </form>
    </div>
  );
}