export const projectDraftStorageKey = "ui-studio-new-project";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function saveProjectBriefPrefill(prompt: string): void {
  const rawDraft = window.sessionStorage.getItem(projectDraftStorageKey);
  let values: Record<string, unknown> = {};

  if (rawDraft) {
    const parsed: unknown = JSON.parse(rawDraft);
    if (isRecord(parsed) && isRecord(parsed.values)) {
      values = parsed.values;
    }
  }

  window.sessionStorage.setItem(
    projectDraftStorageKey,
    JSON.stringify({
      values: { ...values, prompt: prompt.slice(0, 6500) },
      step: 0,
    })
  );
}
