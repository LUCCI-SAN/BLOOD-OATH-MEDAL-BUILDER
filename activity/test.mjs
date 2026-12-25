import assert from "node:assert";
import { test } from "node:test";
import worker from "./src/worker.ts";

test("proxies the site and adds the Discord script", async () => {
  const seen = [];
  globalThis.fetch = async (url) => {
    seen.push(url);
    return new Response("<html><head><title>x</title></head></html>", { headers: { "content-type": "text/html" } });
  };
  const env = { DISCORD_CLIENT_ID: "123" };
  const res = await worker.fetch(new Request("https://w.dev/?frame_id=1"), env);
  assert.match(await res.text(), /<head><script src="\/_discord\.js" data-client-id="123">/);
  await worker.fetch(new Request("https://w.dev/OPBR-medal-set-builder/a.js"), env);
  assert.deepEqual(seen, [
    "https://ace-kyle.github.io/OPBR-medal-set-builder/?frame_id=1",
    "https://ace-kyle.github.io/OPBR-medal-set-builder/a.js",
  ]);
});

test("lists the site's files", async () => {
  globalThis.fetch = async () =>
    new Response('<script src="./js/app.js?v=2"></script><link href="data/m.json"><img src="a.png">');
  const res = await worker.fetch(new Request("https://w.dev/_files"), {});
  assert.equal(await res.text(), [
    "https://ace-kyle.github.io/OPBR-medal-set-builder/js/app.js?v=2",
    "https://ace-kyle.github.io/OPBR-medal-set-builder/data/m.json",
  ].join("\n"));
});
