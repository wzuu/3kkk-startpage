import {
  useEffect,
  useState,
  createContext,
  useContext,
  useCallback,
} from "react";
import { ArrowUpRight, Eye, EyeOff, Plus, RefreshCw } from "lucide-react";
import {
  iso,
  loadSummary,
  type Summary,
  type Intent,
} from "../storage/subscriptions";
import type { Config } from "../../apps/desktop/data";

type Status = "loading" | "guest" | "ready" | "offline";
export function useLedger(d: Config) {
  const [snapshot, set] = useState<Summary>();
  const [status, mark] = useState<Status>("loading");
  const [month, setMonth] = useState(iso(new Date()).slice(0, 7));
  const [version, bump] = useState(0);
  const refresh = useCallback(() => bump((v) => v + 1), []);
  const params = new URLSearchParams();
  if (d.date && d.subsCalendar) params.set("month", month);
  if (d.pinSubs && d.subsBadge) params.set("badge", "1");
  if (d.subsWidget) params.set("card", "1");
  if (d.subsWidget && d.subsAmounts) params.set("amounts", "1");
  if (d.subsSearch) params.set("search", "1");
  const query = d.tools ? params.toString() : "";
  useEffect(() => {
    if (!query) {
      set(undefined);
      return;
    }
    let active = true,
      controller: AbortController | undefined,
      queued = false;
    async function read() {
      if (document.hidden || !active) return;
      if (controller) {
        queued = true;
        return;
      }
      controller = new AbortController();
      const signal = controller.signal;
      const timer = setTimeout(() => controller?.abort(), 10000);
      try {
        const data = await loadSummary(
          query + "&today=" + iso(new Date()),
          signal,
        );
        if (!active) return;
        set(data ?? undefined);
        mark(data ? "ready" : "guest");
      } catch {
        if (active) {
          mark("offline");
          set(undefined);
        }
      } finally {
        clearTimeout(timer);
        controller = undefined;
        if (queued) {
          queued = false;
          read();
        }
      }
    }
    let init = setTimeout(read, 100);
    const focus = () => {
      clearTimeout(init);
      init = setTimeout(read, 200);
    };
    const timer = setInterval(read, 300000);
    window.addEventListener("online", read);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", focus);
    return () => {
      active = false;
      controller?.abort();
      clearTimeout(init);
      clearInterval(timer);
      window.removeEventListener("online", read);
      window.removeEventListener("focus", focus);
      document.removeEventListener("visibilitychange", focus);
    };
  }, [query, version]);
  return { snapshot, status, refresh, setMonth };
}
type Actions = {
  snapshot?: Summary;
  open: (intent: Intent) => void;
  amounts: boolean;
  calendar: boolean;
  setMonth: (key: string) => void;
};
export const Ledger = createContext<Actions>({
  open: () => {},
  amounts: false,
  calendar: false,
  setMonth: () => {},
});
export function useLedgerDay(date: Date) {
  const { snapshot, calendar, setMonth } = useContext(Ledger);
  const key = iso(date).slice(0, 7);
  useEffect(() => {
    if (calendar) setMonth(key);
  }, [calendar, key, setMonth]);
  if (!calendar || snapshot?.month !== key) return [];
  return Array.from(
    { length: 31 },
    (_, i) => snapshot.days?.[key + "-" + String(i + 1).padStart(2, "0")],
  );
}
export function SubscriptionSummary({
  toggle,
  status,
  refresh,
}: {
  toggle: () => void;
  status: Status;
  refresh: () => void;
}) {
  const { snapshot, open, amounts } = useContext(Ledger);
  const items = snapshot?.pending ?? [];
  return (
    <section className="ledger-card tile wide" aria-label="订阅摘要">
      <div className="ledger-heading">
        <button onClick={() => open({ page: "calendar" })}>
          三块订阅 <ArrowUpRight size={15} />
        </button>
        {snapshot ? (
          <button
            onClick={toggle}
            aria-label={amounts ? "隐藏金额" : "显示金额"}
          >
            {amounts ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : (
          <button
            className="ledger-refresh"
            onClick={refresh}
            aria-label="刷新订阅"
          >
            <RefreshCw size={14} />
          </button>
        )}
      </div>
      {!snapshot ? (
        <div className="ledger-message" role="status">
          {status === "loading" ? (
            "正在获取订阅摘要…"
          ) : status === "offline" ? (
            <>
              <strong>暂时无法同步</strong>本地导航仍可使用
              <button className="ledger-add" onClick={refresh}>
                重新连接
              </button>
            </>
          ) : (
            <>
              <strong>在桌面查看续费提醒</strong>登录三块后自动同步
              <button
                className="ledger-add"
                onClick={() => open({ page: "account" })}
              >
                前往登录 <ArrowUpRight size={14} />
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="ledger-total">
            <b>{amounts ? (snapshot.total ?? "—") : "••••"}</b>
            <span>本月剩余自动扣款 · {snapshot.count} 笔</span>
          </div>
          {!items.length ? (
            <button
              className="ledger-add"
              onClick={() => open({ page: "add" })}
            >
              <Plus size={15} />
              添加订阅
            </button>
          ) : (
            items.map((item) => (
              <button
                className="ledger-entry"
                key={item.id + ":" + item.date}
                onClick={() =>
                  open({ page: "detail", id: item.id, date: item.date })
                }
              >
                <i style={{ backgroundColor: item.color }} />
                <span>{item.name}</span>
                <span>
                  {item.date === snapshot.date ? "今天" : item.date.slice(5)}
                </span>
                {amounts && item.price !== undefined && (
                  <b>
                    {item.currency} {item.price}
                  </b>
                )}
              </button>
            ))
          )}
        </>
      )}
    </section>
  );
}
