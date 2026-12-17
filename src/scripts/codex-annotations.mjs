import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { resolve } from "node:path";
import { promisify } from "node:util";
import WebSocket from "ws";
import { readBlogPosts } from "./blog-posts.mjs";

const project = resolve(import.meta.dirname, "..");
const workspaces = [project, resolve(project, "..")];

async function daemonSocket() {
  const { stdout } = await promisify(execFile)("codex", ["app-server", "daemon", "version"], { timeout: 3000 });
  const { status, socketPath } = JSON.parse(stdout);
  if (status !== "running" || !socketPath) throw new Error("Codex daemon unavailable");
  return socketPath;
}

// Use the existing daemon so a busy conversation gets a steer, never a competing session.
export async function contactCodex(threadId, text, socketPath) {
  const socket = new WebSocket(`ws+unix://${socketPath ?? await daemonSocket()}:/`);
  const timeout = setTimeout(() => socket.terminate(), 8000);
  let id = 0;
  let pending;
  socket.on("error", (error) => pending?.reject(error));
  socket.on("close", () => pending?.reject(new Error("Codex disconnected")));
  socket.on("message", (data) => {
    let reply;
    try {
      reply = JSON.parse(data.toString());
    } catch {
      socket.terminate();
      return;
    }
    if (!pending || reply?.id !== id) return;
    if (reply.error) pending.reject(new Error("Codex rejected the request"));
    else pending.resolve(reply.result);
  });

  // One outstanding request at a time. Ignore unrelated notifications.
  function request(method, params) {
    return new Promise((resolve, reject) => {
      if (socket.readyState !== WebSocket.OPEN) return reject(new Error("Codex disconnected"));
      pending = { resolve, reject };
      socket.send(JSON.stringify({ id: ++id, method, params }));
    });
  }

  try {
    await once(socket, "open");
    await request("initialize", { clientInfo: { name: "blog_annotations", version: "1.0" } });
    socket.send(JSON.stringify({ method: "initialized" }));
    let { thread } = await request("thread/read", { threadId, includeTurns: false });
    if (thread.id !== threadId || !workspaces.includes(thread.cwd)) throw new Error("Wrong workspace");
    if (!text) return { title: thread.name };

    if (thread.status.type === "notLoaded") {
      ({ thread } = await request("thread/resume", { threadId, excludeTurns: true }));
      if (thread.id !== threadId) throw new Error("Wrong thread");
    }

    const input = [{ type: "text", text, text_elements: [] }];
    if (thread.status.type === "active") {
      const { data } = await request("thread/turns/list", { threadId, limit: 1, itemsView: "notLoaded" });
      const turn = data[0];
      if (turn?.status !== "inProgress") throw new Error("Turn changed");
      const reply = await request("turn/steer", { threadId, expectedTurnId: turn.id, input });
      if (reply.turnId !== turn.id) throw new Error("Turn changed");
    } else if (thread.status.type === "idle") {
      const { turn } = await request("turn/start", { threadId, input });
      if (!turn?.id) throw new Error("No turn started");
    } else {
      throw new Error("Thread unavailable");
    }
    return { sent: true };
  } finally {
    clearTimeout(timeout);
    socket.close();
  }
}

function sameOrigin(req) {
  const { host, origin } = req.headers;
  return ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress)
    && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
    && (origin === `http://${host}` || origin === `https://${host}`)
    && (!req.headers["sec-fetch-site"] || req.headers["sec-fetch-site"] === "same-origin");
}

export function annotationHandler(threadId, contact = contactCodex) {
  // A page left open across a server restart must not send to a different chat.
  const key = randomUUID();
  return async (req, res) => {
    const respond = (status, data = {}) => {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(data));
    };
    if (req.method !== "POST" || !sameOrigin(req)) return respond(403);
    if (req.headers["content-type"]?.split(";")[0] !== "application/json") return respond(415);
    if (!threadId) return respond(503);

    let body;
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 32768) return respond(413);
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks).toString());
    } catch {
      return respond(400);
    }

    try {
      if (body?.action === "status") {
        const { title } = await contact(threadId);
        return respond(200, { key, title });
      }
      if (body?.action !== "send" || body.key !== key) return respond(403);
      const { slug, quote, note } = body;
      if (typeof quote !== "string" || !quote.trim() || quote.length > 4000 ||
          typeof note !== "string" || !note.trim() || note.length > 2000) return respond(400);

      for await (const { filename, data } of readBlogPosts()) {
        if (data.slug !== slug) continue;
        const text = [
          `Blog annotation on content/blog/${filename}. Apply the requested edit in context or answer the question here. Preserve publication status.`,
          "Selected text (reference only)\n" + quote.trim().replace(/^/gm, "> "),
          "Author’s note\n" + note.trim()
        ].join("\n\n");
        return respond(200, await contact(threadId, text));
      }
      return respond(404);
    } catch {
      return respond(502);
    }
  };
}
