import { useEffect, useState } from "react";
export type Profile = { id: string; alias: string; avatar?: string };
async function request(path: string, data?: object) {
  const res = await fetch("https://id.3kkk.cn/api/" + path, {
    method: data ? "POST" : "GET",
    credentials: "include",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: data ? { "Content-Type": "application/json", "X-3KKK": "1" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!res.ok) throw Error(String(res.status));
  return res.json();
}
export function useIdentity() {
  const [profile, set] = useState<Profile | null>(null);
  useEffect(() => {
    let seq = 0;
    async function refresh() {
      if (document.hidden || location.hostname !== "3kkk.cn") return;
      const n = ++seq;
      try {
        const { user } = await request("profile");
        if (n === seq)
          set((previous) =>
            previous?.id === user?.id &&
            previous?.alias === user?.alias &&
            previous?.avatar === user?.avatar
              ? previous
              : user,
          );
      } catch {
        // Keep the current desktop on transient network failures.
      }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      seq++;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return profile;
}
export function backup(
  uid: string,
  save?: { payload: string; version: number },
): Promise<{ version: number; payload?: string }> {
  return request("desktop", { uid, ...save });
}

import { useRef, type SetStateAction } from "react";
import { defaults, readBackup, type Config } from "./data";
type Snapshot = { config: Config; version: number; dirty: boolean };
type Sync = "ready" | "pending" | "offline" | "storage" | "conflict";
export function useDesktop(uid?: string) {
  const key = uid ? "3kkk.desktop." + uid : "3kkk.v1";
  const [snapshot, setSnapshot] = useState<Snapshot>(() => {
    try {
      const raw = localStorage.getItem(key)!;
      if (!uid) return { config: readBackup(raw), version: 0, dirty: false };
      const v = JSON.parse(raw);
      return {
        config: readBackup(JSON.stringify(v.config)),
        version: v.version,
        dirty: v.dirty,
      };
    } catch {
      return { config: defaults, version: 0, dirty: false };
    }
  });
  const current = useRef(snapshot);
  const [syncState, status] = useState<Sync>(uid ? "pending" : "ready");
  const conflict = useRef<Snapshot | null>(null);
  function update(next: Snapshot) {
    current.current = next;
    setSnapshot(next);
    try {
      localStorage.setItem(key, JSON.stringify(uid ? next : next.config));
    } catch {
      status("storage");
    }
  }
  function save(change: SetStateAction<Config>) {
    const before = current.current;
    const config =
      typeof change === "function" ? change(before.config) : change;
    if (uid && !conflict.current) status("pending");
    update({ ...before, config, dirty: !!uid });
  }
  function resolveSync(local: boolean) {
    const remote = conflict.current;
    if (!remote) return;
    conflict.current = null;
    status(local ? "pending" : "ready");
    update(
      local
        ? { ...remote, config: current.current.config, dirty: true }
        : remote,
    );
  }
  const schedule = useRef(() => {});
  useEffect(() => {
    if (!uid) return;
    let live = true,
      running = false,
      queued = false;
    async function sync() {
      if (!live || conflict.current || document.hidden) return;
      if (running) {
        queued = true;
        return;
      }
      running = true;
      const before = current.current;
      try {
        const result = await request("desktop", {
          uid,
          live: true,
          version: before.version,
          ...(before.dirty ? { payload: JSON.stringify(before.config) } : {}),
        });
        if (!live) return;
        const latest = current.current;
        if (before.dirty) {
          const dirty = before.config !== latest.config;
          status(dirty ? "pending" : "ready");
          update({ ...latest, version: result.version, dirty });
        } else if (result.payload) {
          const remote = {
            config:
              result.payload === "null" ? defaults : readBackup(result.payload),
            version: result.version,
            dirty: false,
          };
          if (
            latest.dirty &&
            JSON.stringify(latest.config) !== result.payload
          ) {
            conflict.current = remote;
            status("conflict");
          } else {
            status("ready");
            update(remote);
          }
        } else if (!latest.dirty) status("ready");
      } catch (e) {
        if (!live) return;
        if (e instanceof Error && e.message === "409") {
          try {
            const res = await request("desktop", { uid, live: true });
            if (!live) return;
            const remote = {
              config:
                res.payload === "null" ? defaults : readBackup(res.payload),
              version: res.version,
              dirty: false,
            };
            if (JSON.stringify(current.current.config) === res.payload) {
              status("ready");
              update(remote);
            } else {
              conflict.current = remote;
              status("conflict");
            }
          } catch {
            status("offline");
          }
        } else status("offline");
      } finally {
        running = false;
        if (queued) {
          queued = false;
          void sync();
        }
      }
    }
    schedule.current = sync;
    if (!current.current.dirty) void sync();
    const timer = setInterval(sync, 60000);
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [uid]);
  useEffect(() => {
    if (!snapshot.dirty) return;
    const timer = setTimeout(() => schedule.current(), 450);
    return () => clearTimeout(timer);
  }, [snapshot]);
  return { d: snapshot.config, save, syncState, resolveSync };
}
