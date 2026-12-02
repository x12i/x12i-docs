import {
  AccessD1HttpClient,
  D1DatabaseProvider,
  HttpBucketStorageProvider,
  HybridDocStore,
  createDocStoreFromEnv,
} from "@x12i/hybrid-docstore";
import { HybridGraph } from "@x12i/hybrid-graph";
import { COLLECTIONS } from "./collections.js";
import { CenterConfigError, readCredentials, resolveCenterEnv } from "./center-env.js";

function accessHeaders(credentials: { clientId: string; clientSecret: string }): Record<string, string> {
  return {
    "CF-Access-Client-Id": credentials.clientId,
    "CF-Access-Client-Secret": credentials.clientSecret,
  };
}

export type LocalCenterOptions = {
  sqlitePath?: string;
  storageDir?: string;
};

export type OpenCenterOptions = {
  env?: Record<string, string | undefined>;
  envFile?: string;
  homeDir?: string;
  /** In-process SQLite center. Used by tests and offline fixtures. */
  local?: LocalCenterOptions;
  session?: CenterSession;
};

export type CenterHealth = {
  ok: boolean;
  mode: "local" | "remote";
  missing: string[];
  status?: number;
  service?: string;
};

export type CenterSession = {
  mode: "local" | "remote";
  store: HybridDocStore;
  graph: HybridGraph;
  ownsStore: boolean;
  health(): Promise<CenterHealth>;
  close(): Promise<void>;
};

function graphFor(store: HybridDocStore): HybridGraph {
  return new HybridGraph({
    docstore: store,
    nodesCollectionName: COLLECTIONS.nodes,
    edgesCollectionName: COLLECTIONS.edges,
  });
}

async function openLocal(local: LocalCenterOptions): Promise<CenterSession> {
  const store = await createDocStoreFromEnv({
    env: {
      STORAGE_PROVIDER: "local",
      DATABASE_PROVIDER: "sqlite",
      SQLITE_DB_PATH: local.sqlitePath ?? ":memory:",
      STORAGE_LOCAL_DIR: local.storageDir ?? "./.storage",
    },
  });
  const session: CenterSession = {
    mode: "local",
    store,
    graph: graphFor(store),
    ownsStore: true,
    async health() {
      return { ok: true, mode: "local", missing: [], service: "local" };
    },
    async close() {
      await store.disconnect();
    },
  };
  return session;
}

async function openRemote(env: Record<string, string | undefined>): Promise<CenterSession> {
  const credentials = readCredentials(env);
  const database = new D1DatabaseProvider(
    new AccessD1HttpClient({
      apiUrl: credentials.apiUrl,
      clientId: credentials.clientId,
      clientSecret: credentials.clientSecret,
      ...(credentials.folder ? { folder: credentials.folder } : {}),
    }),
  );
  const storage = new HttpBucketStorageProvider({
    bucketUrl: credentials.bucketUrl,
    ...(credentials.folder ? { keyPrefix: credentials.folder } : {}),
    headers: accessHeaders(credentials),
  });
  const store = new HybridDocStore({ database, storage });
  await store.connect();
  return {
    mode: "remote",
    store,
    graph: graphFor(store),
    ownsStore: true,
    async health() {
      const response = await fetch(new URL("/health", credentials.apiUrl), {
        headers: accessHeaders(credentials),
      });
      let service: string | undefined;
      try {
        const body = (await response.json()) as { service?: string };
        service = body.service;
      } catch {
        service = undefined;
      }
      return {
        ok: response.ok,
        mode: "remote",
        missing: [],
        status: response.status,
        service,
      };
    },
    async close() {
      await store.disconnect();
    },
  };
}

export async function openCenter(options: OpenCenterOptions = {}): Promise<CenterSession> {
  if (options.session) return { ...options.session, ownsStore: false };
  if (options.local) return openLocal(options.local);
  const env = resolveCenterEnv(options);
  if (env.DOCIFIER_CENTER === "local") {
    return openLocal({
      sqlitePath: env.SQLITE_DB_PATH,
      storageDir: env.STORAGE_LOCAL_DIR,
    });
  }
  return openRemote(env);
}

export async function checkCenter(options: OpenCenterOptions = {}): Promise<CenterHealth> {
  if (options.local || options.session?.mode === "local") {
    const session = await openCenter(options);
    const health = await session.health();
    if (session.ownsStore) await session.close();
    return health;
  }
  const env = resolveCenterEnv(options);
  if (env.DOCIFIER_CENTER === "local") {
    const session = await openCenter({ ...options, env });
    const health = await session.health();
    if (session.ownsStore) await session.close();
    return health;
  }
  try {
    readCredentials(env);
  } catch (error) {
    if (error instanceof CenterConfigError) {
      return { ok: false, mode: "remote", missing: error.missing };
    }
    throw error;
  }
  const session = await openCenter({ ...options, env });
  try {
    return await session.health();
  } finally {
    if (session.ownsStore) await session.close();
  }
}
