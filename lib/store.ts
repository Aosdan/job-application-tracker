import type { Application, ApplicationStatus } from "./types";
import { STATUS_ORDER } from "./types";

const STORAGE_KEY = "job-application-tracker:v1";

/** Fictional sample entries so the board is understandable on first load. */
export const SAMPLE_APPLICATIONS: Application[] = [
  {
    id: "sample-1",
    company: "Example Commerce GmbH",
    role: "Shopware Developer",
    location: "Regensburg · hybrid",
    status: "interview",
    appliedOn: "2026-01-05",
    followUpOn: "2026-01-12",
    url: "",
    notes: "Sample entry — replace with your own applications.",
  },
  {
    id: "sample-2",
    company: "Demo Software AG",
    role: "Full-Stack Developer (TypeScript)",
    location: "Remote (Germany)",
    status: "applied",
    appliedOn: "2026-01-08",
    followUpOn: "2026-01-22",
    url: "",
    notes: "Sample entry.",
  },
  {
    id: "sample-3",
    company: "Sample Studio",
    role: "Frontend Developer (React)",
    location: "Munich · hybrid",
    status: "saved",
    appliedOn: "",
    followUpOn: "",
    url: "",
    notes: "Sample entry.",
  },
];

export function loadApplications(): Application[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_APPLICATIONS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SAMPLE_APPLICATIONS;
    return parsed.filter(isApplication);
  } catch {
    return SAMPLE_APPLICATIONS;
  }
}

export function saveApplications(applications: Application[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function isApplication(value: unknown): value is Application {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.company === "string" &&
    typeof v.role === "string" &&
    typeof v.status === "string" &&
    STATUS_ORDER.includes(v.status as ApplicationStatus)
  );
}

export function countByStatus(
  applications: Application[],
): Record<ApplicationStatus, number> {
  const counts = Object.fromEntries(
    STATUS_ORDER.map((status) => [status, 0]),
  ) as Record<ApplicationStatus, number>;
  for (const application of applications) {
    counts[application.status] += 1;
  }
  return counts;
}

/** Applications whose follow-up date is today or in the past and still open. */
export function dueFollowUps(
  applications: Application[],
  today: string,
): Application[] {
  return applications
    .filter(
      (a) =>
        a.followUpOn !== "" &&
        a.followUpOn <= today &&
        a.status !== "rejected" &&
        a.status !== "withdrawn" &&
        a.status !== "offer",
    )
    .sort((a, b) => a.followUpOn.localeCompare(b.followUpOn));
}
