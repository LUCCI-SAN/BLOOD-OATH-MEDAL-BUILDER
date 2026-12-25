// Serves the original site live, so every update on the site appears immediately.
const UPSTREAM = "https://ace-kyle.github.io";
const BASE = "/OPBR-medal-set-builder";

// Lists the script and data files the site's page refers to, as absolute links.
async function listFiles(): Promise<Response> {
  const page = `${UPSTREAM}${BASE}/`;
  const response = await fetch(page);
  if (!response.ok) return new Response(`Site returned HTTP ${response.status}`, { status: 502 });
  const found = (await response.text()).matchAll(/(?:src|href)\s*=\s*["']([^"']+\.(?:m?js|json|csv)(?:\?[^"']*)?)["']/gi);
  const links = [...new Set([...found].map((match) => new URL(match[1], page).href))];
  return new Response(links.join("\n") || "No files found", {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: { DISCORD_CLIENT_ID?: string }): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    const url = new URL(request.url);
    if (url.pathname === "/_files") return listFiles();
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
