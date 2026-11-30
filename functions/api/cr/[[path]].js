// Same-origin proxy: kaizenblue.io/api/cr/* -> Contract Remediation API (Mac mini via cloudflared tunnel).
export async function onRequest({ request, env, params }) {
  const path = Array.isArray(params.path) ? params.path.join("/") : (params.path || "");
  const url = new URL(request.url);
  const target = (env.CR_API_ORIGIN || "https://cr-api.trex-nest.app") + "/" + path + url.search;
  const headers = new Headers(request.headers);
  headers.set("x-cr-client-ip", request.headers.get("cf-connecting-ip") || "");
  headers.set("x-cr-proxy-secret", env.CR_PROXY_SECRET || "");
  headers.delete("host");
  const init = { method: request.method, headers, redirect: "manual" };
  if (!["GET", "HEAD"].includes(request.method)) init.body = request.body;
  const r = await fetch(target, init);
  const out = new Headers(r.headers);
  out.set("cache-control", "no-store");
  return new Response(r.body, { status: r.status, headers: out });
}
