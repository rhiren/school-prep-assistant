import { useEffect, useState } from "react";
import type { StudentProfile } from "../domain/models";
import { useAppServices, useStudentProfiles } from "../state/AppServicesProvider";

export function ProgressSyncPanel({ student }: { student?: StudentProfile }) {
  const { progressSyncManager } = useAppServices();
  const { activeProfile } = useStudentProfiles();
  const profile = student ?? activeProfile;
  const [, refresh] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => progressSyncManager?.subscribe(() => refresh(value => value + 1)), [progressSyncManager]);
  if (!profile) return null;
  const state = progressSyncManager?.getDetails(profile.studentId);
  const label = !state ? "Cloud sync unavailable" : state.status === "synced" ? "Cloud copy confirmed"
    : state.status === "syncing" ? "Syncing with cloud" : state.status === "offline" ? "Offline; cloud sync pending"
    : state.status === "error" ? "Cloud sync needs attention" : "Cloud sync pending";
  const format = (value: string) => new Date(value).toLocaleString();
  return <section aria-label={`Sync for ${profile.displayName}`} className="mt-4 border-t border-stone-200 pt-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="font-semibold text-ink">{profile.displayName}</div>
        <p className="text-sm text-stone-600">Saved work stays on this device.</p>
        <p role="status" className={`text-sm ${state?.status === "error" ? "text-red-700" : "text-stone-600"}`}>{label}</p>
      </div>
      <button type="button" className="secondary-link" disabled={!progressSyncManager || busy || state?.status === "syncing"}
        onClick={async () => { setBusy(true); try { await progressSyncManager?.syncNow(profile.studentId); } finally { setBusy(false); } }}>
        {busy || state?.status === "syncing" ? "Syncing..." : "Sync now"}
      </button>
    </div>
    {state?.error ? <p className="mt-2 break-words text-sm text-red-700">{state.error}</p> : null}
    {state?.confirmedAt ? <dl className="mt-3 grid gap-2 text-sm text-stone-600 sm:grid-cols-2">
      <div><dt>Last cloud confirmation</dt><dd>{format(state.confirmedAt)}</dd></div>
      <div><dt>Latest learning activity in cloud</dt><dd>{state.latestActivityAt && Date.parse(state.latestActivityAt) > 0 ? format(state.latestActivityAt) : "No activity recorded"}</dd></div>
      <div><dt>Completed tests in cloud</dt><dd>{state.completedTests ?? 0}</dd></div>
      <div><dt>Saved answers in cloud sessions</dt><dd>{state.answeredQuestions ?? 0}</dd></div>
    </dl> : null}
  </section>;
}
