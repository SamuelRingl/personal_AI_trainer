import { useContext, useState, useRef } from "react";
import type { ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Plan,
  Profile,
  SessionInput,
  Snapshot,
  StrengthSession,
} from "./types";
import { adaptDemo, demoSnapshot, restoreDemo } from "../mocks/demo";
import { loadSnapshot, request, saveRun } from "./api";
import { Store } from "./store-context";

type Connection = { mode: "demo" | "api"; id: number } | null;
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}
export type TrainingStore = ReturnType<typeof useTrainingStore>;
function useTrainingStore() {
  const client = useQueryClient();
  const [connection, setConnection] = useState<Connection>(() =>
    read("trainer.connection", null),
  );
  const [demo, setDemo] = useState<Snapshot>(() =>
    read("trainer.demo", demoSnapshot()),
  );
  const [history, setHistory] = useState<Plan[]>(() =>
    read("trainer.history", []),
  );
  const [strength, setStrength] = useState<StrengthSession[]>(() =>
    read("trainer.strength", []),
  );
  const [notice, setNotice] = useState("");
  const demoRef = useRef(demo);
  const query = useQuery({
    queryKey: ["training", connection?.mode, connection?.id],
    queryFn: () => loadSnapshot(connection!.id),
    enabled: connection?.mode === "api",
    retry: false,
  });
  const snapshot = connection?.mode === "demo" ? demo : query.data;
  function updateDemo(value: Snapshot) {
    write("trainer.demo", value);
    demoRef.current = value;
    setDemo(value);
  }
  function connect(value: Connection) {
    write("trainer.connection", value);
    setConnection(value);
    setNotice("");
  }
  async function profileSave(input: Omit<Profile, "id">) {
    if (connection?.mode === "demo") {
      updateDemo({ ...demo, profile: { ...input, id: 0 } });
      return;
    }
    const profile = await request<Profile>(
      connection ? "/me/profile" : "/users",
      connection?.id ?? null,
      connection ? "PUT" : "POST",
      input,
    );
    connect({ mode: "api", id: profile.id });
    await client.invalidateQueries({ queryKey: ["training"] });
  }
  async function generate() {
    const demo = demoRef.current;
    if (connection?.mode === "demo") {
      const old = demo.plan;
      const plan = adaptDemo(demo);
      if (
        old &&
        JSON.stringify(old.days) === JSON.stringify(plan.days) &&
        JSON.stringify(old.source_ids) === JSON.stringify(plan.source_ids)
      )
        return;
      if (old) {
        const next = [...history, old];
        write("trainer.history", next);
        setHistory(next);
      }
      updateDemo({ ...demo, plan });
      return;
    }
    await request("/me/plans/generate", connection!.id, "POST");
    await client.invalidateQueries({ queryKey: ["training"] });
  }
  async function logRun(input: SessionInput) {
    const demo = demoRef.current;
    if (connection?.mode === "demo") {
      if (demo.runs.some((r) => r.client_id === input.client_id)) return;
      updateDemo({
        ...demo,
        runs: [{ ...input, id: Date.now() }, ...demo.runs],
      });
      return;
    }
    await saveRun(connection!.id, input);
    await client.invalidateQueries({ queryKey: ["training"] });
  }
  async function undo() {
    if (connection?.mode === "demo") {
      const previous = history.at(-1);
      if (!previous) throw new Error("Keine vorherige Version vorhanden.");
      const restored = restoreDemo(demo, previous);
      const next = demo.plan ? [...history, demo.plan] : history;
      write("trainer.history", next);
      setHistory(next);
      updateDemo({ ...demo, plan: restored });
      return;
    }
    await request("/me/plans/undo", connection!.id, "POST");
    await client.invalidateQueries({ queryKey: ["training"] });
  }
  function saveStrength(value: StrengthSession) {
    const next = [value, ...strength];
    write("trainer.strength", next);
    setStrength(next);
  }
  return {
    connection,
    snapshot,
    loading: query.isLoading,
    error: query.error,
    notice,
    setNotice,
    connect,
    profileSave,
    generate,
    logRun,
    undo,
    strength,
    saveStrength,
    reload: () => query.refetch(),
  };
}
export function TrainingProvider({ children }: { children: ReactNode }) {
  const store = useTrainingStore();
  return <Store.Provider value={store}>{children}</Store.Provider>;
}
export function useTraining() {
  const value = useContext(Store);
  if (!value) throw new Error("TrainingProvider missing");
  return value;
}
