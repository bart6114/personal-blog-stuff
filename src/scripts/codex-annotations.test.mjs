import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { WebSocketServer } from "ws";
import { readBlogPosts } from "./blog-posts.mjs";
import { annotationHandler, contactCodex } from "./codex-annotations.mjs";

// Exercise the complete HTTP -> Codex protocol without starting a real turn.
test("local annotations stay in the preview's Codex chat", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "blog-test-"));
  const path = join(dir, "codex.sock");
  const daemon = createServer();
  const sockets = new WebSocketServer({ server: daemon });
  const thread = { id: "original", cwd: resolve(import.meta.dirname, "../.."), status: { type: "idle" }, name: "Blog edits" };
  const messages = [];
  sockets.on("connection", (client) => {
    client.on("message", (raw) => {
      const { id, method, params } = JSON.parse(raw.toString());
      if (method === "initialized") return;
      messages.push({ method, params });
      const results = {
        initialize: {},
        "thread/read": { thread },
        "thread/resume": { thread: { ...thread, status: { type: "idle" } } },
        "thread/turns/list": { data: [{ id: "current", status: "inProgress" }] },
        "turn/steer": { turnId: "current" },
        "turn/start": { turn: { id: "new" } }
      };
      client.send(JSON.stringify({ method: "notification" }));
      client.send(JSON.stringify({ id, result: results[method] }));
    });
  });
  const preview = createServer(annotationHandler(thread.id, (id, note) => contactCodex(id, note, path)));
  t.after(async () => {
    preview.close();
    sockets.close();
    daemon.close();
    await rm(dir, { recursive: true, force: true });
  });
  await once(daemon.listen(path), "listening");
  await once(preview.listen(0, "127.0.0.1"), "listening");
  const origin = "http://127.0.0.1:" + preview.address().port;
  const post = (body, headers) => fetch(origin, {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: JSON.stringify(body)
  });

  assert.equal((await post({ action: "status" }, { origin: "https://example.org" })).status, 403);
  assert.equal((await post({ action: "status" }, { "content-type": "text/plain" })).status, 415);
  assert.equal(messages.length, 0);
  const { key, title } = await (await post({ action: "status" })).json();
  assert.equal(title, thread.name);
  assert.ok(key);
  assert.deepEqual(messages.map(m => m.method), ["initialize", "thread/read"]);

  const { value: article } = await readBlogPosts().next();
  const body = { action: "send", key, slug: article.data.slug, quote: 'First line\n<code>"$"</code>', note: "Shorten this.", threadId: "other" };
  assert.equal((await post({ ...body, key: "stale" })).status, 403);
  assert.equal((await post({ ...body, note: " " })).status, 400);
  assert.equal((await post({ ...body, slug: "../alien" })).status, 404);
  assert.equal((await post({ ...body, quote: "a".repeat(33000) })).status, 413);
  assert.equal(messages.length, 2);

  for (const type of ["idle", "active", "notLoaded"]) {
    thread.status.type = type;
    messages.length = 0;
    assert.deepEqual(await (await post(body)).json(), { sent: true });
    const { method, params } = messages.at(-1);
    assert.equal(method, type === "active" ? "turn/steer" : "turn/start");
    if (type === "active") assert.equal(params.expectedTurnId, "current");
    if (type === "notLoaded") assert.equal(messages.at(-2).method, "thread/resume");
    assert.equal(params.threadId, "original");
    assert.ok(params.input[0].text.includes("content/blog/" + article.filename));
    assert.ok(params.input[0].text.includes('> First line\n> <code>"$"</code>'));
    assert.ok(params.input[0].text.endsWith(body.note));
  }

  thread.cwd = dir;
  assert.equal((await post(body)).status, 502);
  assert.equal(messages.at(-1).method, "thread/read");
});
