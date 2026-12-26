export type Intent = {
  page: "calendar" | "alerts" | "add" | "day" | "detail" | "account";
  date?: string;
  id?: number;
};
export const iso = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const subsOrigin = "https://subs.3kkk.cn";
export function subscriptionURL(intent: Intent) {
  const url = new URL(subsOrigin);
  if (intent.date) url.searchParams.set("date", intent.date);
  if (intent.page === "add") url.searchParams.set("action", "add");
  if (intent.page === "detail" && intent.id != null)
    url.searchParams.set("bill", String(intent.id));
  if (intent.page === "alerts") url.hash = "/alerts";
  if (intent.page === "account") return "https://id.3kkk.cn/login";
  return url.href;
}
export type Summary = {
  date: string;
  badge?: number;
  total?: string;
  count?: number;
  month?: string;
  days?: Record<string, "late" | "due" | "expiry" | "paid">;
  bills?: { id: number; name: string }[];
  pending?: {
    id: number;
    name: string;
    color: string;
    date: string;
    price?: number;
    currency?: string;
  }[];
};
export async function loadSummary(
  query: string,
  signal: AbortSignal,
): Promise<Summary | null> {
  const options = {
    signal,
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "no-referrer",
  } as const;
  const auth = await fetch("https://id.3kkk.cn/api/widget-ticket", {
    ...options,
    method: "POST",
    credentials: "include",
  });
  if (!auth.ok) throw new Error("session");
  const info = await auth.json();
  if (info.authenticated === false) return null;
  if (!/^[a-f0-9]{64}$/.test(info.ticket)) throw new Error("session");
  const result = await fetch(
    "https://widgets.3kkk.cn/v1/widgets/summary?" + query,
    {
      ...options,
      credentials: "omit",
      headers: { Authorization: "Bearer " + info.ticket },
    },
  );
  if (result.status === 401) return null;
  if (!result.ok) throw new Error("summary");
  const data = (await result.json()).subscriptions;
  if (!data?.date || !query.includes("today=" + data.date))
    throw new Error("invalid");
  return data;
}
