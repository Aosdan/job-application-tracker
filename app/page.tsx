"use client";

import { useEffect, useMemo, useState } from "react";
import type { Application, ApplicationStatus } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/types";
import {
  countByStatus,
  dueFollowUps,
  loadApplications,
  saveApplications,
} from "@/lib/store";

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  saved: "bg-slate-100 text-slate-700",
  applied: "bg-blue-100 text-blue-800",
  interview: "bg-amber-100 text-amber-800",
  offer: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800",
  withdrawn: "bg-slate-200 text-slate-500",
};

const emptyDraft = {
  company: "",
  role: "",
  location: "",
  status: "saved" as ApplicationStatus,
  appliedOn: "",
  followUpOn: "",
  url: "",
  notes: "",
};

export default function Home() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");
  const [draft, setDraft] = useState(emptyDraft);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setApplications(loadApplications());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveApplications(applications);
  }, [applications, loaded]);

  const today = new Date().toISOString().slice(0, 10);
  const counts = useMemo(() => countByStatus(applications), [applications]);
  const due = useMemo(
    () => dueFollowUps(applications, today),
    [applications, today],
  );
  const visible =
    filter === "all"
      ? applications
      : applications.filter((a) => a.status === filter);

  function addApplication(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.company.trim() || !draft.role.trim()) return;
    setApplications((current) => [
      {
        id: crypto.randomUUID(),
        company: draft.company.trim(),
        role: draft.role.trim(),
        location: draft.location.trim(),
        status: draft.status,
        appliedOn: draft.appliedOn,
        followUpOn: draft.followUpOn,
        url: draft.url.trim(),
        notes: draft.notes.trim(),
      },
      ...current,
    ]);
    setDraft(emptyDraft);
  }

  function updateStatus(id: string, status: ApplicationStatus) {
    setApplications((current) =>
      current.map((a) => (a.id === id ? { ...a, status } : a)),
    );
  }

  function removeApplication(id: string) {
    setApplications((current) => current.filter((a) => a.id !== id));
  }

  const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Job Application Tracker
        </h1>
        <p className="mt-2 text-slate-600">
          Local-first board for applications, statuses and follow-ups. Data
          stays in your browser (localStorage) — no account, no server.
        </p>
      </header>

      <section aria-label="Summary" className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            filter === "all"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-300"
          }`}
        >
          All · {applications.length}
        </button>
        {STATUS_ORDER.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              filter === status
                ? "bg-slate-900 text-white"
                : `${STATUS_STYLES[status]} ring-1 ring-slate-200`
            }`}
          >
            {STATUS_LABELS[status]} · {counts[status]}
          </button>
        ))}
      </section>

      {due.length > 0 && (
        <section
          aria-label="Due follow-ups"
          className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4"
        >
          <h2 className="font-semibold text-amber-900">
            Follow-ups due ({due.length})
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-900">
            {due.map((a) => (
              <li key={a.id}>
                {a.company} — {a.role} (follow up by {a.followUpOn})
              </li>
            ))}
          </ul>
        </section>
      )}

      <form
        onSubmit={addApplication}
        className="mb-8 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="text-sm font-medium">
          Company *
          <input
            required
            value={draft.company}
            onChange={(e) => setDraft({ ...draft, company: e.target.value })}
            className={inputClass}
            placeholder="Example GmbH"
          />
        </label>
        <label className="text-sm font-medium">
          Role *
          <input
            required
            value={draft.role}
            onChange={(e) => setDraft({ ...draft, role: e.target.value })}
            className={inputClass}
            placeholder="Full-Stack Developer"
          />
        </label>
        <label className="text-sm font-medium">
          Location / model
          <input
            value={draft.location}
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            className={inputClass}
            placeholder="Regensburg · hybrid"
          />
        </label>
        <label className="text-sm font-medium">
          Status
          <select
            value={draft.status}
            onChange={(e) =>
              setDraft({ ...draft, status: e.target.value as ApplicationStatus })
            }
            className={inputClass}
          >
            {STATUS_ORDER.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Applied on
          <input
            type="date"
            value={draft.appliedOn}
            onChange={(e) => setDraft({ ...draft, appliedOn: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-medium">
          Follow up on
          <input
            type="date"
            value={draft.followUpOn}
            onChange={(e) => setDraft({ ...draft, followUpOn: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-medium">
          Posting URL
          <input
            type="url"
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            className={inputClass}
            placeholder="https://…"
          />
        </label>
        <label className="text-sm font-medium">
          Notes
          <input
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            className={inputClass}
            placeholder="Salary asked, contact, …"
          />
        </label>
        <div className="sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Add application
          </button>
        </div>
      </form>

      <section aria-label="Applications" className="space-y-3">
        {visible.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
            No applications in this view yet.
          </p>
        )}
        {visible.map((a) => (
          <article
            key={a.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4"
          >
            <div>
              <h3 className="font-semibold">
                {a.role} · {a.company}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {a.location || "Location not set"}
                {a.appliedOn && ` · applied ${a.appliedOn}`}
                {a.followUpOn && ` · follow up ${a.followUpOn}`}
              </p>
              {a.notes && (
                <p className="mt-1 text-sm text-slate-500">{a.notes}</p>
              )}
              {a.url && (
                <a
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-sm font-medium text-blue-700 hover:underline"
                >
                  Open posting
                </a>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[a.status]}`}
              >
                {STATUS_LABELS[a.status]}
              </span>
              <select
                aria-label={`Status for ${a.company}`}
                value={a.status}
                onChange={(e) =>
                  updateStatus(a.id, e.target.value as ApplicationStatus)
                }
                className="rounded-md border border-slate-300 px-2 py-1 text-sm"
              >
                {STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeApplication(a.id)}
                className="rounded-md px-2 py-1 text-sm text-rose-700 hover:bg-rose-50"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
