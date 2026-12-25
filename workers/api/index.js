// App sessions never cross the public gateway. Each read spends one short-lived ticket.
const desktop = "https://3kkk.cn";
const headers = {
  "Access-Control-Allow-Origin": desktop,
  "Access-Control-Allow-Methods": "GET",
  "Access-Control-Allow-Headers": "Authorization",
  "Access-Control-Max-Age": "600",
  "Cache-Control": "private, no-store",
  "Content-Type": "application/json",
  "X-Content-Type-Options": "nosniff",
  Vary: "Origin",
};
const error = (status, code) =>
  Response.json({ error: code }, { status, headers });
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol !== "https:" || url.hostname !== "widgets.3kkk.cn")
      return error(404, "missing");
    if (url.pathname === "/v1/health")
      return Response.json({ ok: !!env.SUBS }, { headers });
    if (request.headers.get("Origin") !== desktop) return error(403, "origin");
    if (!["/v1/auth/session", "/v1/widgets/summary"].includes(url.pathname))
      return error(404, "missing");
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (request.method !== "GET") return error(405, "method");
    const auth = request.headers.get("Authorization");
    if (!/^Bearer [a-f0-9]{64}$/.test(auth ?? "")) return error(401, "expired");
    if (url.search.length > 240) return error(400, "invalid");
    const upstream = new URL(
      "https://widgets.internal/api/" + url.pathname.slice(4),
    );
    for (const key of ["today", "month", "card", "search", "badge", "amounts"])
      if (url.searchParams.has(key))
        upstream.searchParams.set(key, url.searchParams.get(key));
    try {
      const response = await env.SUBS.fetch(upstream.href, {
        method: "POST",
        headers: { Authorization: auth },
        redirect: "manual",
      });
      if (!response.ok)
        return response.status === 401
          ? error(401, "expired")
          : response.status === 400
            ? error(400, "invalid")
            : error(502, "subscriptions");
      const data = await response.json();
      return Response.json(
        url.pathname.endsWith("summary") ? { subscriptions: data } : data,
        { headers },
      );
    } catch {
      return error(503, "offline");
    }
  },
};
