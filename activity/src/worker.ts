// Serves the original site live, so every update on the site appears immediately.
const UPSTREAM = "https://ace-kyle.github.io";
const BASE = "/OPBR-medal-set-builder";

export default {
  async fetch(request: Request, env: { DISCORD_CLIENT_ID?: string }): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    const url = new URL(request.url);
    const path = url.pathname.startsWith(`${BASE}/`) ? url.pathname.slice(BASE.length) : url.pathname;
    // Built by concatenation so the request can never leave this one site.
    const upstream = await fetch(`${UPSTREAM}${BASE}${path}${url.search}`, { method: request.method });

    if (!upstream.headers.get("content-type")?.includes("text/html")) return upstream;

    const clientId = (env.DISCORD_CLIENT_ID ?? "").replace(/\D/g, "");
    const tag = `<script src="/_discord.js" data-client-id="${clientId}"></script>`;
    const html = (await upstream.text()).replace(/<head[^>]*>/i, (head) => head + tag);
    const headers = new Headers(upstream.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    headers.delete("etag");
    return new Response(request.method === "HEAD" ? null : html, { status: upstream.status, headers });
  },
};
