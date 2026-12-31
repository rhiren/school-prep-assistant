import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { BasicScoringEngine } from "../engines/basicScoringEngine";
import { DeterministicConceptTestEngine } from "../engines/deterministicConceptTestEngine";
import { MixedTestEligibilityEngine } from "../engines/mixedTestEligibilityEngine";
import { StableSelectionStrategy } from "../engines/questionSelectionStrategy";
import type {
  PlacementProfile,
  StudentFeatureFlags,
  StudentProfile,
  StudentProfileType,
} from "../domain/models";
import { createDefaultContentRepository } from "../services/contentRepository";
import { DataTransferService } from "../services/dataTransferService";
import {
  FirestoreProgressSyncClient,
  FirestoreStudentProfileSyncClient,
  ProgressSyncManager,
  SyncingSessionService,
  type ProgressSyncStatus,
  SyncingDataTransferService,
  SyncingProgressService,
  SyncingStudentProfileService,
} from "../services/firebaseProgressSync";
import { LocalProgressService } from "../services/progressService";
import { LocalSessionService } from "../services/sessionService";
import { LocalStudentProfileService } from "../services/studentProfileService";
import {
  FirestoreRemoteDiagnosticsClient,
  RemoteDiagnosticsManager,
  type RemoteDiagnosticsSettings,
} from "../services/remoteDiagnostics";
import {
  syncDiagnosticsStore,
  type SyncDiagnosticEntry,
} from "../services/syncDiagnostics";
import { IndexedDBStorageService } from "../storage/indexedDbStorageService";
import { MemoryStorageService } from "../storage/memoryStorageService";
import {
  AttemptRepository,
  ProgressRepository,
  SessionRepository,
  StudentProfileRepository,
} from "../storage/repositories";
import type { StorageService } from "../storage/storageService";
import type {
  ContentRepository,
  DataTransferServiceContract,
  MixedTestService,
  ProgressService,
  SessionService,
  StudentProfileDeletionSummary,
  StudentProfileService,
  TestGenerationService,
} from "../services/contracts";

export interface AppServices {
  listNotebookAttempts: AttemptRepository["list"];
  contentRepository: ContentRepository;
  testGenerationService: TestGenerationService;
  sessionService: SessionService;
  progressService: ProgressService;
  mixedTestService: MixedTestService;
  dataTransferService: DataTransferServiceContract;
  studentProfileService: StudentProfileService;
  progressSyncManager?: ProgressSyncManager;
  remoteDiagnosticsManager?: RemoteDiagnosticsManager;
}

const AppServicesContext = createContext<AppServices | null>(null);
const ProgressSyncStatusContext = createContext<ProgressSyncStatus>("offline");
const SyncDiagnosticsContext = createContext<SyncDiagnosticEntry[]>([]);
const RemoteDiagnosticsContext = createContext<{
  settings: RemoteDiagnosticsSettings;
  setEnabled: (enabled: boolean) => Promise<void>;
  setDeviceLabel: (deviceLabel: string) => Promise<void>;
  uploadNow: () => Promise<void>;
} | null>(null);
interface StudentProfilesContextValue {
  profiles: StudentProfile[];
  activeProfile: StudentProfile | null;
  setActiveStudent: (studentId: string) => Promise<void>;
  createStudentProfile: (
    displayName: string,
    homeGrade?: string,
    placementProfile?: PlacementProfile,
    options?: {
      profileType?: StudentProfileType;
      featureFlags?: StudentFeatureFlags;
    },
  ) => Promise<void>;
  convertStudentProfileToTest: (studentId: string) => Promise<void>;
  setTestStudentFeatureFlag: (studentId: string, featureName: string, enabled: boolean) => Promise<void>;
  getStudentProfileDeletionSummary: (studentId: string) => Promise<StudentProfileDeletionSummary>;
  deleteStudentProfile: (studentId: string) => Promise<void>;
  deleteTestStudentProfile: (studentId: string) => Promise<void>;
}

const StudentProfilesContext = createContext<StudentProfilesContextValue | null>(null);

interface CreateAppServicesOptions {
  progressSyncManager?: ProgressSyncManager;
  studentProfileService?: StudentProfileService;
  remoteDiagnosticsManager?: RemoteDiagnosticsManager;
}

export async function createAppServices(
  store: StorageService = new MemoryStorageService(),
  options: CreateAppServicesOptions = {},
): Promise<AppServices> {
  const contentRepository = await createDefaultContentRepository();
  const studentProfileService =
    options.studentProfileService ??
    new LocalStudentProfileService(new StudentProfileRepository(store), store);
  const remoteDiagnosticsManager =
    options.remoteDiagnosticsManager ??
    new RemoteDiagnosticsManager(
      new FirestoreRemoteDiagnosticsClient(null),
      async () => studentProfileService.getActiveProfile(),
    );
  const sessionRepository = new SessionRepository(store, studentProfileService);
  const attemptRepository = new AttemptRepository(store, studentProfileService);
  const progressRepository = new ProgressRepository(store, studentProfileService);
  const localProgressService = new LocalProgressService(
    contentRepository,
    attemptRepository,
    progressRepository,
  );
  const progressService = options.progressSyncManager
    ? new SyncingProgressService(localProgressService, options.progressSyncManager)
    : localProgressService;
  const scoringService = new BasicScoringEngine(contentRepository);
  const localSessionService = new LocalSessionService(
    sessionRepository,
    attemptRepository,
    scoringService,
    progressService,
  );
  const sessionService = options.progressSyncManager
    ? new SyncingSessionService(localSessionService, options.progressSyncManager)
    : localSessionService;
  const selectionStrategy = new StableSelectionStrategy();
  const testGenerationService = new DeterministicConceptTestEngine(
    contentRepository,
    sessionRepository,
    selectionStrategy,
    studentProfileService,
    progressService,
  );
  const mixedTestService = new MixedTestEligibilityEngine(progressService);
  const localDataTransferService = new DataTransferService(
    store,
    studentProfileService,
    contentRepository,
  );
  const dataTransferService = options.progressSyncManager
    ? new SyncingDataTransferService(localDataTransferService, options.progressSyncManager)
    : localDataTransferService;

  return {
    listNotebookAttempts: () => attemptRepository.list(),
    contentRepository,
    testGenerationService,
    sessionService,
    progressService,
    mixedTestService,
    dataTransferService,
    studentProfileService,
    progressSyncManager: options.progressSyncManager,
    remoteDiagnosticsManager,
  };
}

async function createDefaultAppServices(): Promise<AppServices> {
  const store = await IndexedDBStorageService.create();
  const contentRepository = await createDefaultContentRepository();
  const localStudentProfileService = new LocalStudentProfileService(
    new StudentProfileRepository(store),
    store,
  );
  const studentProfileServiceWithStorage = new SyncingStudentProfileService(
    localStudentProfileService,
    new FirestoreStudentProfileSyncClient(),
    new FirestoreProgressSyncClient(),
  );
  const progressSyncManager = new ProgressSyncManager(
    new FirestoreProgressSyncClient(),
    new DataTransferService(store, studentProfileServiceWithStorage, contentRepository),
    () => studentProfileServiceWithStorage.getActiveStudentId(),
    store,
  );
  const remoteDiagnosticsManager = new RemoteDiagnosticsManager(
    new FirestoreRemoteDiagnosticsClient(),
    async () => studentProfileServiceWithStorage.getActiveProfile(),
  );
  const services = await createAppServices(store, {
    progressSyncManager,
    studentProfileService: studentProfileServiceWithStorage,
    remoteDiagnosticsManager,
  });
  await progressSyncManager.initialize();
  return services;
}

export function AppServicesProvider({
  children,
  services: providedServices,
}: PropsWithChildren<{ services?: AppServices }>) {
  const [services, setServices] = useState<AppServices | null>(providedServices ?? null);
  const [syncStatus, setSyncStatus] = useState<ProgressSyncStatus>(
    providedServices?.progressSyncManager?.getStatus() ?? "offline",
  );
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<StudentProfile | null>(null);
  const [syncDiagnostics, setSyncDiagnostics] = useState<SyncDiagnosticEntry[]>(
    syncDiagnosticsStore.getEntries(),
  );
  const [remoteDiagnosticsSettings, setRemoteDiagnosticsSettings] = useState<RemoteDiagnosticsSettings>(
    providedServices?.remoteDiagnosticsManager?.getSettings() ?? {
      deviceId: "unavailable",
      deviceLabel: "This device",
      enabled: false,
      status: "unavailable",
      lastUploadedAt: null,
      lastError: null,
    },
  );

  useEffect(() => {
    if (providedServices) {
      setServices(providedServices);
      setSyncStatus(providedServices.progressSyncManager?.getStatus() ?? "offline");
      return;
    }

    let isMounted = true;
    void createDefaultAppServices().then((initializedServices) => {
      if (isMounted) {
        setServices(initializedServices);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [providedServices]);

  useEffect(() => {
    if (!services?.progressSyncManager) {
      setSyncStatus("offline");
      return;
    }

    return services.progressSyncManager.subscribe(setSyncStatus);
  }, [services]);

  useEffect(() => {
    if (!services?.progressSyncManager) return;
    let live = true;
    const refresh = async () => {
      if (document.visibilityState === "hidden") return;
      await services.studentProfileService.refreshCloudProfiles?.();
      const profile = await services.studentProfileService.getActiveProfile();
      // Cloud hydration must finish before a changed profile is exposed to the learner.
      await services.progressSyncManager!.syncNow(profile.studentId);
      if (live && (await services.studentProfileService.getActiveProfile()).studentId === profile.studentId) {
        setProfiles(await services.studentProfileService.listProfiles());
        setActiveProfile(profile);
      }
    };
    const trigger = () => { void refresh().catch(() => undefined); };
    window.addEventListener("online", trigger);
    window.addEventListener("focus", trigger);
    document.addEventListener("visibilitychange", trigger);
    const timer = window.setInterval(trigger, 60000);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("online", trigger);
      window.removeEventListener("focus", trigger);
      document.removeEventListener("visibilitychange", trigger);
      services.progressSyncManager?.dispose();
    };
  }, [services]);

  useEffect(() => {
    return syncDiagnosticsStore.subscribe(setSyncDiagnostics);
  }, []);

  useEffect(() => {
    if (!services?.remoteDiagnosticsManager) {
      return;
    }

    setRemoteDiagnosticsSettings(services.remoteDiagnosticsManager.getSettings());
    return services.remoteDiagnosticsManager.subscribe(setRemoteDiagnosticsSettings);
  }, [services]);

  useEffect(() => {
    if (!services) {
      setProfiles([]);
      setActiveProfile(null);
      return;
    }

    let isMounted = true;
    void services.studentProfileService.listProfiles().then((loadedProfiles) => {
      if (isMounted) {
        setProfiles(loadedProfiles);
      }
    });
    void services.studentProfileService.getActiveProfile().then((profile) => {
      if (isMounted) {
        setActiveProfile(profile);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [services]);

  const resolvedServices = useMemo(() => services, [services]);
  const studentProfilesValue = useMemo<StudentProfilesContextValue | null>(() => {
    if (!resolvedServices) {
      return null;
    }

    return {
      profiles,
      activeProfile,
      setActiveStudent: async (studentId: string) => {
        const profile = await resolvedServices.studentProfileService.setActiveStudent(studentId);
        await resolvedServices.progressSyncManager?.initialize();
        setActiveProfile(profile);
        setProfiles(await resolvedServices.studentProfileService.listProfiles());
      },
      createStudentProfile: async (
        displayName: string,
        homeGrade?: string,
        placementProfile?: PlacementProfile,
        options?: {
          profileType?: StudentProfileType;
          featureFlags?: StudentFeatureFlags;
        },
      ) => {
        await resolvedServices.studentProfileService.createProfile(
          displayName,
          homeGrade,
          placementProfile,
          options,
        );
        setProfiles(await resolvedServices.studentProfileService.listProfiles());
      },
      convertStudentProfileToTest: async (studentId: string) => {
        const updatedProfile = await resolvedServices.studentProfileService.convertProfileToTest(
          studentId,
        );
        setProfiles(await resolvedServices.studentProfileService.listProfiles());
        if (updatedProfile.isActive) {
          setActiveProfile(updatedProfile);
        }
      },
      setTestStudentFeatureFlag: async (studentId: string, featureName: string, enabled: boolean) => {
        const updatedProfile = await resolvedServices.studentProfileService.setTestProfileFeatureFlag(
          studentId,
          featureName,
          enabled,
        );
        setProfiles(await resolvedServices.studentProfileService.listProfiles());
        if (updatedProfile.isActive) {
          setActiveProfile(updatedProfile);
        }
      },
      getStudentProfileDeletionSummary: (studentId: string) =>
        resolvedServices.studentProfileService.getProfileDeletionSummary(studentId),
      deleteStudentProfile: async (studentId: string) => {
        await resolvedServices.studentProfileService.deleteProfile(studentId);
        const refreshedProfiles = await resolvedServices.studentProfileService.listProfiles();
        setProfiles(refreshedProfiles);
        setActiveProfile(await resolvedServices.studentProfileService.getActiveProfile());
        await resolvedServices.progressSyncManager?.initialize();
      },
      deleteTestStudentProfile: async (studentId: string) => {
        await resolvedServices.studentProfileService.deleteTestProfile(studentId);
        const refreshedProfiles = await resolvedServices.studentProfileService.listProfiles();
        setProfiles(refreshedProfiles);
        setActiveProfile(await resolvedServices.studentProfileService.getActiveProfile());
        await resolvedServices.progressSyncManager?.initialize();
      },
    };
  }, [activeProfile, profiles, resolvedServices]);

  if (!resolvedServices) {
    return <div className="app-shell"><div className="panel panel-padding">Loading app data...</div></div>;
  }

  const remoteDiagnosticsValue = resolvedServices.remoteDiagnosticsManager
    ? {
        settings: remoteDiagnosticsSettings,
        setEnabled: (enabled: boolean) =>
          resolvedServices.remoteDiagnosticsManager?.setEnabled(enabled) ?? Promise.resolve(),
        setDeviceLabel: (deviceLabel: string) =>
          resolvedServices.remoteDiagnosticsManager?.setDeviceLabel(deviceLabel) ?? Promise.resolve(),
        uploadNow: () =>
          resolvedServices.remoteDiagnosticsManager?.uploadNow() ?? Promise.resolve(),
      }
    : null;

  return (
    <ProgressSyncStatusContext.Provider value={syncStatus}>
      <SyncDiagnosticsContext.Provider value={syncDiagnostics}>
        <RemoteDiagnosticsContext.Provider value={remoteDiagnosticsValue}>
          <StudentProfilesContext.Provider value={studentProfilesValue}>
            <AppServicesContext.Provider value={resolvedServices}>
              {children}
            </AppServicesContext.Provider>
          </StudentProfilesContext.Provider>
        </RemoteDiagnosticsContext.Provider>
      </SyncDiagnosticsContext.Provider>
    </ProgressSyncStatusContext.Provider>
  );
}

export function useAppServices(): AppServices {
  const value = useContext(AppServicesContext);
  if (!value) {
    throw new Error("AppServicesProvider is missing.");
  }

  return value;
}

export function useProgressSyncStatus(): ProgressSyncStatus {
  return useContext(ProgressSyncStatusContext);
}

export function useSyncDiagnostics(): SyncDiagnosticEntry[] {
  return useContext(SyncDiagnosticsContext);
}

export function useRemoteDiagnostics() {
  const value = useContext(RemoteDiagnosticsContext);
  if (!value) {
    throw new Error("RemoteDiagnosticsContext is missing.");
  }

  return value;
}

export function useStudentProfiles(): StudentProfilesContextValue {
  const value = useContext(StudentProfilesContext);
  if (!value) {
    throw new Error("StudentProfilesContext is missing.");
  }

  return value;
}
