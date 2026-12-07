import {
  collectionGroup,
  deleteField,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  serverTimestamp,
  setDoc,
  runTransaction,
  type Firestore,
} from "firebase/firestore";
import type {
  DataTransferServiceContract,
  ProgressService,
  SessionService,
  StudentProfileDeletionSummary,
  StudentProfileService,
} from "./contracts";
import {
  getProgressSnapshotLastModified,
  type ProgressSnapshot,
  validateProgressSnapshot,
} from "./dataTransferService";
import type { StudentProfile } from "../domain/models";
import { mergeProgressSnapshots } from "./progressMerge";
import { decodeProgress, encodeProgress } from "./syncCodec";
import type { StorageService } from "../storage/storageService";
import { db } from "./firebase";
import { normalizeStudentProfile } from "./studentProfileService";
import {
  getSyncDiagnosticErrorDetails,
  syncDiagnosticsStore,
} from "./syncDiagnostics";

const LEGACY_PROGRESS_SYNC_USER_ID = "daughter-1";
const STUDENT_ROSTER_SYNC_PATH = ["sync", "student_roster"] as const;

export type ProgressSyncStatus = "offline" | "pending" | "error" | "syncing" | "synced";

export interface CloudProgressDocument {
  appVersion: string;
  lastModified: string;
  syncedAt: string;
  snapshot: ProgressSnapshot;
}

export interface CloudStudentProfileDocument {
  studentId: string;
  displayName: string;
  createdAt: string;
  lastActiveAt: string;
  homeGrade?: string;
  gradeLevel?: string;
  placementProfile?: StudentProfile["placementProfile"];
  profileType?: StudentProfile["profileType"];
  featureFlags?: StudentProfile["featureFlags"];
}

export interface CloudStudentRosterDocument {
  profiles: CloudStudentProfileDocument[];
  syncedAt: string;
}

export interface ProgressSyncClient {
  isReady(): boolean;
  saveProgressToCloud(studentId: string, progressData: ProgressSnapshot): Promise<void>;
  loadProgressFromCloud(studentId: string): Promise<CloudProgressDocument | null>;
}

export interface StudentProfileSyncClient {
  getDeletedStudentIds?(): Promise<string[]>;
  isReady(): boolean;
  listProfilesFromCloud(): Promise<StudentProfile[]>;
  saveProfileToCloud(profile: StudentProfile): Promise<void>;
  deleteProfileFromCloud(studentId: string): Promise<void>;
}

type ProgressSyncListener = (status: ProgressSyncStatus) => void;

function hasSnapshotData(snapshot: ProgressSnapshot): boolean {
  return (
    snapshot.data.sessions.length > 0 ||
    snapshot.data.attempts.length > 0 ||
    snapshot.data.progress.length > 0
  );
}

function hasDerivedProgress(snapshot: ProgressSnapshot): boolean {
  return snapshot.data.attempts.length > 0 || snapshot.data.progress.length > 0;
}

function getAnsweredResponseCount(snapshot: ProgressSnapshot): number {
  return snapshot.data.sessions.reduce((total, session) => {
    return (
      total +
      Object.values(session.answers ?? {}).filter(
        (answer) => typeof answer?.response === "string" && answer.response.trim() !== "",
      ).length
    );
  }, 0);
}

function shouldPreferCloudSnapshot(
  localSnapshot: ProgressSnapshot,
  cloudSnapshot: ProgressSnapshot,
): boolean {
  const localLastModified = Date.parse(getProgressSnapshotLastModified(localSnapshot));
  const cloudLastModified = Date.parse(getProgressSnapshotLastModified(cloudSnapshot));

  if (cloudLastModified > localLastModified) {
    return true;
  }

  // For unsubmitted work, prefer the snapshot with more answered responses so a
  // newer empty local session does not override richer cloud resume state.
  if (!hasDerivedProgress(localSnapshot) && !hasDerivedProgress(cloudSnapshot)) {
    return getAnsweredResponseCount(cloudSnapshot) > getAnsweredResponseCount(localSnapshot);
  }

  return false;
}

function isCloudProgressDocument(value: unknown): value is CloudProgressDocument {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.appVersion === "string" &&
    typeof candidate.lastModified === "string" &&
    typeof candidate.syncedAt === "string" &&
    typeof candidate.snapshot === "object" &&
    candidate.snapshot !== null
  );
}

function parseCloudProgressDocument(value: unknown): CloudProgressDocument | null {
  const encoded = value as { encoding?: string; payload?: string; snapshot?: unknown; appVersion?: string; lastModified?: string; syncedAt?: string } | null;
  if (encoded?.encoding === "gzip-base64-v1" && typeof encoded.payload === "string") {
    let snapshot = decodeProgress(encoded.payload);
    // Older app versions may append a legacy snapshot. Preserve its unique work too.
    if (encoded.snapshot) snapshot = mergeProgressSnapshots(snapshot, validateProgressSnapshot(encoded.snapshot), snapshot.student!.studentId);
    return { appVersion: encoded.appVersion ?? snapshot.appVersion, lastModified: getProgressSnapshotLastModified(snapshot), syncedAt: encoded.syncedAt ?? snapshot.exportedAt, snapshot };
  }
  if (!isCloudProgressDocument(value)) {
    return null;
  }

  return {
    ...value,
    snapshot: validateProgressSnapshot(value.snapshot),
  };
}

function sanitizeProgressSnapshotForCloud<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeProgressSnapshotForCloud(item)) as T;
  }

  if (typeof value !== "object" || value === null) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([, entryValue]) => typeof entryValue !== "undefined")
      .map(([key, entryValue]) => [key, sanitizeProgressSnapshotForCloud(entryValue)]),
  ) as T;
}

function isCloudStudentProfileDocument(value: unknown): value is CloudStudentProfileDocument {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.studentId === "string" &&
    typeof candidate.displayName === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.lastActiveAt === "string"
  );
}

function parseCloudStudentProfileDocument(value: unknown): StudentProfile | null {
  if (value && typeof value === "object" && "deletedAt" in value) return null;
  if (!isCloudStudentProfileDocument(value)) {
    return null;
  }

  return normalizeStudentProfile({
    ...value,
    isActive: false,
  });
}

function buildCloudStudentProfileDocument(profile: StudentProfile): CloudStudentProfileDocument {
  return {
    studentId: profile.studentId,
    displayName: profile.displayName,
    createdAt: profile.createdAt,
    lastActiveAt: profile.lastActiveAt,
    gradeLevel: profile.gradeLevel,
    homeGrade: profile.homeGrade,
    placementProfile: profile.placementProfile,
    profileType: profile.profileType,
    featureFlags: profile.featureFlags,
  };
}

function isCloudStudentRosterDocument(value: unknown): value is CloudStudentRosterDocument {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.profiles) &&
    typeof candidate.syncedAt === "string" &&
    candidate.profiles.every((profile) => isCloudStudentProfileDocument(profile))
  );
}

function parseCloudStudentRosterDocument(value: unknown): StudentProfile[] {
  if (!isCloudStudentRosterDocument(value)) {
    return [];
  }

  return value.profiles
    .map((profile) => parseCloudStudentProfileDocument(profile))
    .filter((profile): profile is StudentProfile => profile !== null)
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}

function buildStudentProfileFromProgressFallback(
  value: unknown,
): StudentProfile | null {
  const progressDocument = parseCloudProgressDocument(value);
  if (!progressDocument?.snapshot.student) {
    return null;
  }

  return normalizeStudentProfile({
    studentId: progressDocument.snapshot.student.studentId,
    displayName: progressDocument.snapshot.student.displayName,
    gradeLevel: progressDocument.snapshot.student.gradeLevel,
    homeGrade: progressDocument.snapshot.student.homeGrade,
    placementProfile: progressDocument.snapshot.student.placementProfile,
    profileType: progressDocument.snapshot.student.profileType,
    featureFlags: progressDocument.snapshot.student.featureFlags,
    createdAt: progressDocument.syncedAt,
    lastActiveAt: progressDocument.lastModified,
    isActive: false,
  });
}

function recordProfileSyncInfo(message: string, details?: Record<string, unknown>): void {
  syncDiagnosticsStore.record({
    severity: "info",
    source: "profile-sync",
    message,
    details,
  });
}

function recordProfileSyncError(message: string, error: unknown, details?: Record<string, unknown>): void {
  syncDiagnosticsStore.record({
    severity: "error",
    source: "profile-sync",
    message,
    details: {
      ...details,
      ...getSyncDiagnosticErrorDetails(error),
    },
  });
}

function recordProgressSyncInfo(message: string, details?: Record<string, unknown>): void {
  syncDiagnosticsStore.record({
    severity: "info",
    source: "progress-sync",
    message,
    details,
  });
}

function recordProgressSyncError(message: string, error: unknown, details?: Record<string, unknown>): void {
  syncDiagnosticsStore.record({
    severity: "error",
    source: "progress-sync",
    message,
    details: {
      ...details,
      ...getSyncDiagnosticErrorDetails(error),
    },
  });
}

export class FirestoreProgressSyncClient implements ProgressSyncClient {
  constructor(private readonly firestore: Firestore | null = db) {}

  isReady(): boolean {
    return this.firestore !== null;
  }

  async saveProgressToCloud(studentId: string, progressData: ProgressSnapshot): Promise<void> {
    if (!this.firestore) {
      throw new Error("Firebase sync is not configured.");
    }

    const documentRef = doc(this.firestore, "students", studentId, "progress", "current");
    const snapshot = sanitizeProgressSnapshotForCloud(progressData);
    recordProgressSyncInfo("Attempting Firestore progress write.", {
      studentId,
      sessionCount: snapshot.data.sessions.length,
      attemptCount: snapshot.data.attempts.length,
      progressCount: snapshot.data.progress.length,
    });
    await runTransaction(this.firestore, async transaction => {
      const roster = await transaction.get(doc(this.firestore!, ...STUDENT_ROSTER_SYNC_PATH));
      if ((roster.data()?.deletedStudentIds ?? []).includes(studentId)) throw new Error("This profile was deleted. Its local work is preserved; select another profile.");
      const current = await transaction.get(documentRef);
      const cloud = current.exists() ? parseCloudProgressDocument(current.data()) : null;
      if (current.exists() && !cloud) throw new Error("Cloud progress could not be read safely. Local work is preserved.");
      const merged = cloud ? mergeProgressSnapshots(snapshot, cloud.snapshot, studentId) : snapshot;
      mergeProgressSnapshots(merged, merged, studentId);
      transaction.set(documentRef, {
        appVersion: merged.appVersion, debugCliWrite: deleteField(),
        lastModified: getProgressSnapshotLastModified(merged), syncedAt: new Date().toISOString(),
        snapshot: deleteField(), encoding: "gzip-base64-v1", payload: encodeProgress(merged),
        serverUpdatedAt: serverTimestamp(),
      }, { merge: true });
    });
    recordProgressSyncInfo("Firestore progress write succeeded.", {
      studentId,
      lastModified: getProgressSnapshotLastModified(snapshot),
    });
  }

  async loadProgressFromCloud(studentId: string): Promise<CloudProgressDocument | null> {
    if (!this.firestore) {
      throw new Error("Firebase sync is not configured.");
    }

    const documentRef = doc(this.firestore, "students", studentId, "progress", "current");
    recordProgressSyncInfo("Loading cloud progress document.", { studentId });
    const snapshot = await getDocFromServer(documentRef);

    if (snapshot.exists()) {
      recordProgressSyncInfo("Loaded cloud progress document.", { studentId });
      const parsed = parseCloudProgressDocument(snapshot.data());
      if (!parsed) throw new Error("Cloud progress could not be read safely. Local work is preserved.");
      return parsed;
    }

    if (studentId !== "student-1") {
      return null;
    }

    const legacyDocumentRef = doc(this.firestore, "progress", LEGACY_PROGRESS_SYNC_USER_ID);
    const legacySnapshot = await getDocFromServer(legacyDocumentRef);
    if (!legacySnapshot.exists()) {
      return null;
    }

    recordProgressSyncInfo("Loaded legacy cloud progress fallback.", {
      studentId,
      legacyUserId: LEGACY_PROGRESS_SYNC_USER_ID,
    });
    return parseCloudProgressDocument(legacySnapshot.data());
  }
}

export class FirestoreStudentProfileSyncClient implements StudentProfileSyncClient {
  constructor(private readonly firestore: Firestore | null = db) {}

  isReady(): boolean {
    return this.firestore !== null;
  }

  async getDeletedStudentIds(): Promise<string[]> {
    if (!this.firestore) throw new Error("Firebase sync is not configured.");
    const roster = await getDocFromServer(doc(this.firestore, ...STUDENT_ROSTER_SYNC_PATH));
    return (roster.data()?.deletedStudentIds ?? []).filter((id: unknown): id is string => typeof id === "string");
  }

  async listProfilesFromCloud(): Promise<StudentProfile[]> {
    if (!this.firestore) {
      throw new Error("Firebase sync is not configured.");
    }

    try {
      const deleted = new Set(await this.getDeletedStudentIds());
      const rosterProfiles = (await this.loadProfilesFromRoster()).filter(profile => !deleted.has(profile.studentId));
      if (rosterProfiles.length > 0 || deleted.size > 0) {
        return rosterProfiles;
      }
      recordProfileSyncInfo("Cloud student roster is empty. Falling back to legacy discovery.");
    } catch (error) {
      recordProfileSyncError(
        "Cloud student roster read failed. Falling back to legacy discovery.",
        error,
      );
      // Fall through to legacy discovery so source devices can still republish local profiles.
    }

    return this.loadProfilesFromLegacyDiscovery();
  }

  async saveProfileToCloud(profile: StudentProfile): Promise<void> {
    if (!this.firestore) {
      throw new Error("Firebase sync is not configured.");
    }

    recordProfileSyncInfo("Attempting cloud student profile sync.", {
      studentId: profile.studentId,
      displayName: profile.displayName,
      profileType: profile.profileType ?? "production",
    });
    await runTransaction(this.firestore, async transaction => {
      const ref = doc(this.firestore!, ...STUDENT_ROSTER_SYNC_PATH);
      const roster = await transaction.get(ref);
      const deletedStudentIds: string[] = roster.data()?.deletedStudentIds ?? [];
      if (deletedStudentIds.includes(profile.studentId)) return;
      const profiles = parseCloudStudentRosterDocument(roster.data()).filter(p => p.studentId !== profile.studentId && !deletedStudentIds.includes(p.studentId));
      const value = sanitizeProgressSnapshotForCloud(buildCloudStudentProfileDocument(profile));
      transaction.set(ref, { profiles: [...profiles.map(buildCloudStudentProfileDocument), value].map(sanitizeProgressSnapshotForCloud), deletedStudentIds, syncedAt: new Date().toISOString(), serverUpdatedAt: serverTimestamp() }, { merge: true });
      transaction.set(doc(this.firestore!, "students", profile.studentId, "profile", "current"), { ...value, syncedAt: new Date().toISOString(), serverUpdatedAt: serverTimestamp() }, { merge: true });
    });
    recordProfileSyncInfo("Cloud student profile sync succeeded.", {
      studentId: profile.studentId,
      displayName: profile.displayName,
    });
  }

  async deleteProfileFromCloud(studentId: string): Promise<void> {
    if (!this.firestore) {
      throw new Error("Firebase sync is not configured.");
    }

    recordProfileSyncInfo("Deleting cloud student profile.", { studentId });
    await runTransaction(this.firestore, async transaction => {
      const ref = doc(this.firestore!, ...STUDENT_ROSTER_SYNC_PATH);
      const roster = await transaction.get(ref);
      const deletedStudentIds = [...new Set<string>([...(roster.data()?.deletedStudentIds ?? []), studentId])];
      transaction.set(ref, {
        profiles: parseCloudStudentRosterDocument(roster.data()).filter(p => !deletedStudentIds.includes(p.studentId)).map(p => sanitizeProgressSnapshotForCloud(buildCloudStudentProfileDocument(p))),
        deletedStudentIds, syncedAt: new Date().toISOString(), serverUpdatedAt: serverTimestamp(),
      }, { merge: true });
      transaction.delete(doc(this.firestore!, "students", studentId, "profile", "current"));
      transaction.delete(doc(this.firestore!, "students", studentId, "progress", "current"));
    });
    recordProfileSyncInfo("Cloud student profile deleted.", { studentId });
  }

  private async loadProfilesFromRoster(): Promise<StudentProfile[]> {
    if (!this.firestore) {
      return [];
    }

    recordProfileSyncInfo("Loading shared student roster.", {
      path: STUDENT_ROSTER_SYNC_PATH.join("/"),
    });
    const rosterSnapshot = await getDocFromServer(doc(this.firestore, ...STUDENT_ROSTER_SYNC_PATH));
    if (!rosterSnapshot.exists()) {
      recordProfileSyncInfo("Shared student roster not found.", {
        path: STUDENT_ROSTER_SYNC_PATH.join("/"),
      });
      return [];
    }

    const profiles = parseCloudStudentRosterDocument(rosterSnapshot.data());
    recordProfileSyncInfo("Loaded shared student roster.", {
      path: STUDENT_ROSTER_SYNC_PATH.join("/"),
      profileCount: profiles.length,
    });
    return profiles;
  }

  private async loadProfilesFromLegacyDiscovery(): Promise<StudentProfile[]> {
    if (!this.firestore) {
      return [];
    }

    try {
      recordProfileSyncInfo("Attempting legacy cloud profile discovery.");
      const profilesById = new Map<string, StudentProfile>();
      const [profileSnapshot, progressSnapshot] = await Promise.all([
        getDocs(collectionGroup(this.firestore, "profile")),
        getDocs(collectionGroup(this.firestore, "progress")),
      ]);

      for (const documentSnapshot of profileSnapshot.docs) {
        const profile = parseCloudStudentProfileDocument(documentSnapshot.data());
        if (!profile) {
          continue;
        }

        profilesById.set(profile.studentId, profile);
      }

      for (const documentSnapshot of progressSnapshot.docs) {
        const profile = buildStudentProfileFromProgressFallback(documentSnapshot.data());
        if (!profile) {
          continue;
        }

        const existingProfile = profilesById.get(profile.studentId);
        if (
          !existingProfile ||
          Date.parse(profile.lastActiveAt) > Date.parse(existingProfile.lastActiveAt)
        ) {
          profilesById.set(profile.studentId, profile);
        }
      }

      return [...profilesById.values()].sort((left, right) =>
        left.createdAt.localeCompare(right.createdAt),
      );
    } catch (error) {
      recordProfileSyncError("Legacy cloud profile discovery failed.", error);
      return [];
    }
  }

  private async saveProfileToRoster(profile: StudentProfile): Promise<void> {
    if (!this.firestore) {
      return;
    }

    const existingProfiles = await this.loadProfilesFromRoster();
    const profilesById = new Map(
      existingProfiles.map((existingProfile) => [
        existingProfile.studentId,
        buildCloudStudentProfileDocument(existingProfile),
      ]),
    );
    profilesById.set(profile.studentId, buildCloudStudentProfileDocument(profile));

    await setDoc(
      doc(this.firestore, ...STUDENT_ROSTER_SYNC_PATH),
      sanitizeProgressSnapshotForCloud({
        profiles: [...profilesById.values()].sort((left, right) =>
          left.createdAt.localeCompare(right.createdAt),
        ),
        syncedAt: new Date().toISOString(),
        serverUpdatedAt: serverTimestamp(),
      }),
    );
    recordProfileSyncInfo("Updated shared student roster.", {
      path: STUDENT_ROSTER_SYNC_PATH.join("/"),
      profileCount: profilesById.size,
      studentId: profile.studentId,
    });
  }

  private async removeProfileFromRoster(studentId: string): Promise<void> {
    if (!this.firestore) {
      return;
    }

    const existingProfiles = await this.loadProfilesFromRoster();

    await setDoc(
      doc(this.firestore, ...STUDENT_ROSTER_SYNC_PATH),
      sanitizeProgressSnapshotForCloud({
        profiles: existingProfiles
          .filter((profile) => profile.studentId !== studentId)
          .map((profile) => buildCloudStudentProfileDocument(profile)),
        syncedAt: new Date().toISOString(),
        serverUpdatedAt: serverTimestamp(),
      }),
    );
    recordProfileSyncInfo("Removed student from shared roster.", {
      path: STUDENT_ROSTER_SYNC_PATH.join("/"),
      studentId,
      remainingProfileCount: existingProfiles.filter((profile) => profile.studentId !== studentId).length,
    });
  }
}

export interface ProgressSyncDetails {
  studentId: string;
  status: ProgressSyncStatus;
  pending: boolean;
  confirmedAt?: string;
  latestActivityAt?: string;
  completedTests?: number;
  answeredQuestions?: number;
  error?: string;
}

function stableData(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableData).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.entries(value).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${JSON.stringify(k)}:${stableData(v)}`).join(",")}}`;
  return JSON.stringify(value);
}

function includesProgress(cloud: ProgressSnapshot, local: ProgressSnapshot, id: string): boolean {
  return stableData(mergeProgressSnapshots(cloud, local, id).data) === stableData(mergeProgressSnapshots(cloud, cloud, id).data);
}

async function bounded<T>(operation: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  try {
    return await Promise.race([operation, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Cloud confirmation timed out. Local work is safe; sync will retry.")), 20000);
    })]);
  } finally { clearTimeout(timer!); }
}

export class ProgressSyncManager {
  private readonly listeners = new Set<ProgressSyncListener>();
  private queuedSync: Promise<void> = Promise.resolve();
  private status: ProgressSyncStatus = "offline";
  private readonly targets = new Set<string>();
  private readonly details = new Map<string, ProgressSyncDetails>();
  private retryTimer?: ReturnType<typeof setTimeout>;
  private retryDelay = 2000;
  private disposed = false;

  constructor(
    private readonly client: ProgressSyncClient,
    private readonly dataTransferService: DataTransferServiceContract,
    private readonly getActiveStudentId: () => Promise<string>,
    private readonly storage?: StorageService,
  ) {}

  getDetails(studentId: string): ProgressSyncDetails {
    if (!this.details.has(studentId)) {
      try {
        const saved = JSON.parse(localStorage.getItem(`school-prep:sync:${studentId}`) ?? "null");
        if (saved?.studentId === studentId) this.details.set(studentId, { ...saved, status: "pending", pending: true });
      } catch { /* Storage may be unavailable in private browsing. */ }
    }
    return this.details.get(studentId) ?? { studentId, status: "pending", pending: true };
  }

  private record(details: ProgressSyncDetails): void {
    this.details.set(details.studentId, details);
    try { localStorage.setItem(`school-prep:sync:${details.studentId}`, JSON.stringify(details)); } catch { /* IndexedDB remains the work store. */ }
    this.setStatus(details.status);
  }

  dispose(): void { this.disposed = true; clearTimeout(this.retryTimer); }

  getStatus(): ProgressSyncStatus {
    return this.status;
  }

  subscribe(listener: ProgressSyncListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async initialize(): Promise<void> {
    const activeId = await this.getActiveStudentId();
    await this.syncNow(activeId);
    // Revisit pending work for profiles that are not currently selected.
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith("school-prep:sync:")) continue;
        const saved = JSON.parse(localStorage.getItem(key) ?? "null");
        if (saved?.pending && saved.studentId !== activeId && !/deleted|no longer exists/.test(saved.error ?? "")) {
          this.syncInBackground(saved.studentId);
        }
      }
    } catch { /* Local work remains available when browser preferences are blocked. */ }
  }

  syncInBackground(studentId?: string): void {
    void this.syncNow(studentId);
  }

  async syncNow(studentId?: string): Promise<void> {
    this.disposed = false;
    const id = studentId ?? await this.getActiveStudentId();
    this.record({ ...this.getDetails(id), pending: true, status: "pending", error: undefined });
    this.targets.add(id);
    this.queuedSync = this.queuedSync.catch(() => undefined).then(async () => {
      if (!this.targets.delete(id)) return;
      await this.runSync(id);
    });
    await this.queuedSync;
  }

  waitForIdle(): Promise<void> {
    return this.queuedSync.catch(() => undefined);
  }

  private async localSnapshot(studentId: string): Promise<ProgressSnapshot> {
    const profile = await this.storage?.get<StudentProfile>("students", studentId);
    if (this.storage && !profile) throw new Error("Profile no longer exists on this device.");
    const snapshot = profile ? await this.dataTransferService.exportProgressForStudent(profile) : await this.dataTransferService.exportProgress();
    mergeProgressSnapshots(snapshot, snapshot, studentId);
    return snapshot;
  }

  private async runSync(studentId: string): Promise<void> {
    this.record({ ...this.getDetails(studentId), status: "syncing", pending: true });
    try {
      if (!this.client.isReady()) throw new Error("Cloud sync is not configured on this device.");
      recordProgressSyncInfo("Starting background progress sync.", { studentId });
      const localSnapshot = await this.localSnapshot(studentId);
      const cloudDocument = await bounded(this.client.loadProgressFromCloud(studentId));
      if (cloudDocument) {
        await this.dataTransferService.mergeSyncedProgress(mergeProgressSnapshots(localSnapshot, cloudDocument.snapshot, studentId), studentId);
      }
      const outgoing = await this.localSnapshot(studentId);
      await bounded(this.client.saveProgressToCloud(studentId, outgoing));
      const confirmed = await bounded(this.client.loadProgressFromCloud(studentId));
      if (!confirmed || !includesProgress(confirmed.snapshot, outgoing, studentId)) throw new Error("Cloud confirmation does not include all local work. Sync will retry.");
      await this.dataTransferService.mergeSyncedProgress(confirmed.snapshot, studentId);
      const current = await this.localSnapshot(studentId);
      const pending = !includesProgress(confirmed.snapshot, current, studentId);
      this.record({ studentId, status: pending ? "pending" : "synced", pending,
        confirmedAt: new Date().toISOString(), latestActivityAt: getProgressSnapshotLastModified(confirmed.snapshot),
        completedTests: confirmed.snapshot.data.attempts.length, answeredQuestions: getAnsweredResponseCount(confirmed.snapshot) });
      this.retryDelay = 2000;
      if (pending) this.scheduleRetry(studentId);
    } catch (error) {
      recordProgressSyncError("Background progress sync failed.", error, {
        studentId,
      });
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      const message = error instanceof Error ? error.message : "Cloud sync failed. Local work is safe.";
      this.record({ ...this.getDetails(studentId), pending: true, status: offline ? "offline" : "error", error: message });
      if (this.client.isReady() && !message.includes("deleted") && !message.includes("no longer exists")) this.scheduleRetry(studentId);
    }
  }

  private scheduleRetry(studentId: string): void {
    clearTimeout(this.retryTimer);
    if (this.disposed) return;
    this.retryTimer = setTimeout(() => {
      // Retry every pending profile, not just the last selected student.
      for (const details of this.details.values()) {
        if (details.pending && !/deleted|no longer exists/.test(details.error ?? "")) this.syncInBackground(details.studentId);
      }
    }, this.retryDelay);
    this.retryDelay = Math.min(this.retryDelay * 2, 60000);
  }

  private setStatus(status: ProgressSyncStatus): void {
    this.status = status;
    this.listeners.forEach((listener) => listener(status));
  }
}

export class SyncingSessionService implements SessionService {
  constructor(
    private readonly delegate: SessionService,
    private readonly syncManager: ProgressSyncManager,
  ) {}

  getSession(sessionId: string) {
    return this.delegate.getSession(sessionId);
  }

  getLatestInProgressSession() {
    return this.delegate.getLatestInProgressSession();
  }

  async saveAnswer(
    sessionId: string,
    answer: Parameters<SessionService["saveAnswer"]>[1],
  ): Promise<void> {
    const session = await this.delegate.getSession(sessionId);
    await this.delegate.saveAnswer(sessionId, answer);
    this.syncManager.syncInBackground(session?.studentId);
  }

  async setCurrentQuestionIndex(sessionId: string, index: number): Promise<void> {
    const session = await this.delegate.getSession(sessionId);
    await this.delegate.setCurrentQuestionIndex(sessionId, index);
    this.syncManager.syncInBackground(session?.studentId);
  }

  submitSession(sessionId: string, support?: "independent" | "help") {
    return this.delegate.submitSession(sessionId, support);
  }
}

export class SyncingProgressService implements ProgressService {
  constructor(
    private readonly delegate: ProgressService,
    private readonly syncManager: ProgressSyncManager,
  ) {}

  getProgress() {
    return this.delegate.getProgress();
  }

  getConceptProgress(conceptId: string) {
    return this.delegate.getConceptProgress(conceptId);
  }

  getConceptAttempts(conceptId: string) {
    return this.delegate.getConceptAttempts(conceptId);
  }

  getAttempt(attemptId: string) {
    return this.delegate.getAttempt(attemptId);
  }

  async updateFromAttempt(attempt: Parameters<ProgressService["updateFromAttempt"]>[0]): Promise<void> {
    await this.delegate.updateFromAttempt(attempt);
    this.syncManager.syncInBackground(attempt.studentId);
  }
}

export class SyncingDataTransferService implements DataTransferServiceContract {
  constructor(
    private readonly delegate: DataTransferServiceContract,
    private readonly syncManager: ProgressSyncManager,
  ) {}

  exportProgress() {
    return this.delegate.exportProgress();
  }

  exportProgressForStudent(student: StudentProfile) {
    return this.delegate.exportProgressForStudent(student);
  }

  mergeSyncedProgress(value: unknown, studentId: string) {
    return this.delegate.mergeSyncedProgress(value, studentId);
  }

  async importProgress(value: unknown) {
    const snapshot = await this.delegate.importProgress(value);
    this.syncManager.syncInBackground();
    return snapshot;
  }
}

export class SyncingStudentProfileService implements StudentProfileService {
  private mergedCloudProfiles = false;
  private queuedSync: Promise<void> = Promise.resolve();
  private merging?: Promise<void>;
  private readonly deleted = new Set<string>(this.readIds("school-prep:deleted-profiles"));

  private readIds(key: string): string[] {
    try { return JSON.parse(localStorage.getItem(key) ?? "[]").filter((id: unknown) => typeof id === "string"); }
    catch { return []; }
  }

  async refreshCloudProfiles(): Promise<void> {
    this.mergedCloudProfiles = false;
    await this.ensureCloudProfilesMerged();
  }

  constructor(
    private readonly delegate: StudentProfileService & {
      upsertProfileFromCloud(profile: StudentProfile): Promise<StudentProfile>;
    },
    private readonly syncClient: StudentProfileSyncClient,
    private readonly progressSyncClient?: ProgressSyncClient,
  ) {}

  async listProfiles(): Promise<StudentProfile[]> {
    await this.ensureCloudProfilesMerged();
    return (await this.delegate.listProfiles()).filter(profile => !this.deleted.has(profile.studentId));
  }

  async getActiveProfile(): Promise<StudentProfile> {
    await this.ensureCloudProfilesMerged();
    const current = await this.delegate.getActiveProfile();
    if (!this.deleted.has(current.studentId)) return current;
    const available = (await this.delegate.listProfiles()).filter(p => !this.deleted.has(p.studentId));
    const next = available[0] ?? await this.delegate.createProfile("Student");
    return this.delegate.setActiveStudent(next.studentId);
  }

  async getActiveStudentId(): Promise<string> {
    return (await this.getActiveProfile()).studentId;
  }

  async setActiveStudent(studentId: string): Promise<StudentProfile> {
    await this.ensureCloudProfilesMerged();
    if (this.deleted.has(studentId)) throw new Error("This profile was deleted. Select another profile.");
    const profile = await this.delegate.setActiveStudent(studentId);
    this.queueProfileSync(profile);
    return profile;
  }

  async createProfile(
    displayName: string,
    homeGrade?: string,
    placementProfile?: StudentProfile["placementProfile"],
    options?: {
      profileType?: StudentProfile["profileType"];
      featureFlags?: StudentProfile["featureFlags"];
    },
  ): Promise<StudentProfile> {
    await this.ensureCloudProfilesMerged();
    const profile = await this.delegate.createProfile(
      displayName,
      homeGrade,
      placementProfile,
      options,
    );
    this.queueProfileSync(profile);
    return profile;
  }

  async isFeatureEnabled(studentId: string, featureName: string): Promise<boolean> {
    await this.ensureCloudProfilesMerged();
    return this.delegate.isFeatureEnabled(studentId, featureName);
  }

  async convertProfileToTest(studentId: string): Promise<StudentProfile> {
    await this.ensureCloudProfilesMerged();
    const profile = await this.delegate.convertProfileToTest(studentId);
    this.queueProfileSync(profile);
    return profile;
  }

  async setTestProfileFeatureFlag(
    studentId: string,
    featureName: string,
    enabled: boolean,
  ): Promise<StudentProfile> {
    await this.ensureCloudProfilesMerged();
    const profile = await this.delegate.setTestProfileFeatureFlag(studentId, featureName, enabled);
    this.queueProfileSync(profile);
    return profile;
  }

  async getProfileDeletionSummary(studentId: string): Promise<StudentProfileDeletionSummary> {
    await this.ensureCloudProfilesMerged();
    const localSummary = await this.delegate.getProfileDeletionSummary(studentId);

    if (!this.progressSyncClient?.isReady()) {
      return localSummary;
    }

    try {
      const cloudDocument = await this.progressSyncClient.loadProgressFromCloud(studentId);
      if (!cloudDocument) {
        return localSummary;
      }

      const inProgressSessionCount = cloudDocument.snapshot.data.sessions.filter((session) => {
        if (session.status !== "in_progress") {
          return false;
        }

        const answeredCount = Object.values(session.answers ?? {}).filter(
          (answer) => typeof answer?.response === "string" && answer.response.trim() !== "",
        ).length;
        return answeredCount > 0 || session.currentQuestionIndex > 0;
      }).length;

      return {
        ...localSummary,
        hasSavedWork:
          localSummary.hasSavedWork ||
          cloudDocument.snapshot.data.attempts.length > 0 ||
          cloudDocument.snapshot.data.progress.length > 0 ||
          inProgressSessionCount > 0,
        inProgressSessionCount: Math.max(localSummary.inProgressSessionCount, inProgressSessionCount),
        submittedAttemptCount: Math.max(
          localSummary.submittedAttemptCount,
          cloudDocument.snapshot.data.attempts.length,
        ),
        progressRecordCount: Math.max(
          localSummary.progressRecordCount,
          cloudDocument.snapshot.data.progress.length,
        ),
      };
    } catch (error) {
      recordProfileSyncError("Cloud profile deletion summary lookup failed.", error, {
        studentId,
      });
      return localSummary;
    }
  }

  async deleteProfile(studentId: string): Promise<void> {
    await this.ensureCloudProfilesMerged();
    const pending = [...new Set([...this.readIds("school-prep:pending-profile-deletes"), studentId])];
    // Persist deletion intent before removing local data, so offline deletion survives restart.
    localStorage.setItem("school-prep:pending-profile-deletes", JSON.stringify(pending));
    this.deleted.add(studentId);
    localStorage.setItem("school-prep:deleted-profiles", JSON.stringify([...this.deleted]));
    await this.delegate.deleteProfile(studentId);
    this.queueDeleteProfile(studentId);
  }

  async deleteTestProfile(studentId: string): Promise<void> {
    const profile = (await this.listProfiles()).find(p => p.studentId === studentId);
    if (profile?.profileType !== "test") throw new Error("Only test student profiles can be deleted.");
    await this.deleteProfile(studentId);
  }

  waitForIdle(): Promise<void> {
    return this.queuedSync.catch(() => undefined);
  }

  private async ensureCloudProfilesMerged(): Promise<void> {
    if (this.merging) return this.merging;
    this.merging = this.mergeProfiles().finally(() => { this.merging = undefined; });
    return this.merging;
  }

  private async mergeProfiles(): Promise<void> {
    if (this.mergedCloudProfiles || !this.syncClient.isReady()) {
      return;
    }

    try {
      for (const id of this.readIds("school-prep:pending-profile-deletes")) {
        await this.syncClient.deleteProfileFromCloud(id);
        localStorage.setItem("school-prep:pending-profile-deletes", JSON.stringify(this.readIds("school-prep:pending-profile-deletes").filter(value => value !== id)));
      }
      for (const id of await this.syncClient.getDeletedStudentIds?.() ?? []) this.deleted.add(id);
      try { localStorage.setItem("school-prep:deleted-profiles", JSON.stringify([...this.deleted])); } catch { /* Keep the in-memory deletion filter. */ }
      const localProfiles = await this.delegate.listProfiles();
      const cloudProfiles = (await this.syncClient.listProfilesFromCloud()).filter(p => !this.deleted.has(p.studentId));
      const localProfilesById = new Map(localProfiles.map((profile) => [profile.studentId, profile]));

      await this.mergeCloudProfilesIntoLocal(localProfilesById, cloudProfiles);
      await this.syncProfilesNow((await this.delegate.listProfiles()).filter(p => !this.deleted.has(p.studentId)));
      this.mergedCloudProfiles = true;
      recordProfileSyncInfo("Completed cloud profile merge.", {
        localProfileCount: localProfiles.length,
        cloudProfileCount: cloudProfiles.length,
      });
    } catch (error) {
      recordProfileSyncError(
        "Cloud profile merge failed. Keeping local profiles only.",
        error,
      );
      // Keep local-first behavior if Firebase is unavailable.
    }
  }

  private async mergeCloudProfilesIntoLocal(
    localProfilesById: Map<string, StudentProfile>,
    cloudProfiles: StudentProfile[],
  ): Promise<void> {
    for (const cloudProfile of cloudProfiles) {
      const localProfile = localProfilesById.get(cloudProfile.studentId);
      if (!localProfile) {
        const importedProfile = await this.delegate.upsertProfileFromCloud({
          ...cloudProfile,
          isActive: false,
        });
        localProfilesById.set(importedProfile.studentId, importedProfile);
        continue;
      }

      const localTimestamp = Date.parse(localProfile.lastActiveAt);
      const cloudTimestamp = Date.parse(cloudProfile.lastActiveAt);
      const shouldPreferCloud =
        cloudTimestamp > localTimestamp ||
        (cloudTimestamp === localTimestamp &&
          JSON.stringify(buildCloudStudentProfileDocument(cloudProfile)).length >
            JSON.stringify(buildCloudStudentProfileDocument(localProfile)).length);

      if (!shouldPreferCloud) {
        continue;
      }

      const mergedProfile = await this.delegate.upsertProfileFromCloud({
        ...cloudProfile,
        isActive: localProfile.isActive,
      });
      localProfilesById.set(mergedProfile.studentId, mergedProfile);
    }
  }

  private async syncProfilesNow(profiles: StudentProfile[]): Promise<void> {
    if (!this.syncClient.isReady()) {
      return;
    }

    for (const profile of profiles) {
      await this.syncClient.saveProfileToCloud(profile);
    }
  }

  private queueProfileSync(profile: StudentProfile): void {
    if (!this.syncClient.isReady() || this.deleted.has(profile.studentId)) {
      return;
    }

    this.queuedSync = this.queuedSync
      .catch(() => undefined)
      .then(async () => {
        await this.syncClient.saveProfileToCloud(profile);
      })
      .catch((error) => {
        recordProfileSyncError("Queued student profile sync failed.", error, {
          studentId: profile.studentId,
        });
      });
  }

  private queueDeleteProfile(studentId: string): void {
    if (!this.syncClient.isReady()) {
      return;
    }

    this.queuedSync = this.queuedSync
      .catch(() => undefined)
      .then(async () => {
        await this.syncClient.deleteProfileFromCloud(studentId);
        localStorage.setItem("school-prep:pending-profile-deletes", JSON.stringify(this.readIds("school-prep:pending-profile-deletes").filter(id => id !== studentId)));
      })
      .catch((error) => {
        recordProfileSyncError("Queued student profile delete failed.", error, {
          studentId,
        });
      });
  }
}
