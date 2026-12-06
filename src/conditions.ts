export type Surface = "dry" | "muddy" | "snow" | "ice" | "closed";

export interface ConditionReport {
  trailId: string;
  surface: Surface;
  note?: string;
  reportedAt: string;
}

const MAX_NOTE_LENGTH = 280;
const reports = new Map<string, ConditionReport[]>();

export class InvalidReport extends Error {}

/** Checks a posted report and keeps it, newest first. */
export function addReport(trailId: string, body: unknown, now = new Date()): ConditionReport {
  if (typeof body !== "object" || body === null) throw new InvalidReport("expected a JSON object");
  const { surface, note } = body as Record<string, unknown>;
  if (!["dry", "muddy", "snow", "ice", "closed"].includes(surface as string)) {
    throw new InvalidReport("surface must be dry, muddy, snow, ice or closed");
  }
  if (note !== undefined && (typeof note !== "string" || note.length > MAX_NOTE_LENGTH)) {
    throw new InvalidReport(`note must be text of at most ${MAX_NOTE_LENGTH} characters`);
  }
  const report: ConditionReport = {
    trailId,
    surface: surface as Surface,
    note: note as string | undefined,
    reportedAt: now.toISOString(),
  };
  reports.set(trailId, [report, ...(reports.get(trailId) ?? [])]);
  return report;
}

/** The latest reports for a trail, at most `limit`. */
export function recentReports(trailId: string, limit = 10): ConditionReport[] {
  return (reports.get(trailId) ?? []).slice(0, limit);
}
