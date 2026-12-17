import "./annotations.css";

const root = document.querySelector<HTMLElement>("#blog-annotations");
const article = document.querySelector("article");
if (root && article && window.self === window.top && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
  setup(root, article);
}

function setup(root: HTMLElement, article: HTMLElement) {
  const trigger = root.querySelector<HTMLButtonElement>(".annotate")!;
  const dialog = root.querySelector("dialog")!;
  const form = dialog.querySelector("form")!;
  const quote = dialog.querySelector("blockquote")!;
  const note = dialog.querySelector("textarea")!;
  const destination = dialog.querySelector(".destination")!;
  const send = dialog.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const copy = dialog.querySelector<HTMLButtonElement>(".copy")!;
  const cancel = dialog.querySelector<HTMLButtonElement>(".cancel")!;
  const toast = root.querySelector<HTMLElement>(".toast")!;
  let selected = "";
  let key = "";
  let busy = false;
  let attempt = 0;
  let timer: number;
  root.hidden = false;

  function notify(message: string) {
    toast.textContent = message;
    clearTimeout(timer);
    timer = window.setTimeout(() => { toast.textContent = ""; }, 3500);
  }

  function position() {
    if (dialog.open) return;
    const selection = window.getSelection();
    trigger.hidden = true;
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    if (!article.contains(range.commonAncestorContainer)) return;
    selected = selection.toString().trim();
    if (!selected) return;

    const rect = range.getBoundingClientRect();
    if (!rect.height || rect.bottom < 0 || rect.top > innerHeight) return;
    trigger.hidden = false;
    const x = rect.left + (rect.width - trigger.offsetWidth) / 2;
    const above = rect.top - trigger.offsetHeight - 8;
    const below = Math.min(innerHeight - trigger.offsetHeight - 8, rect.bottom + 8);
    trigger.style.left = Math.max(8, Math.min(innerWidth - trigger.offsetWidth - 8, x)) + "px";
    trigger.style.top = (above >= 8 ? above : below) + "px";
  }

  async function request(body: object) {
    const response = await fetch("/__dev/annotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(14000)
    });
    if (!response.ok) throw new Error("Annotation unavailable");
    return response.json();
  }

  function updateButtons() {
    send.disabled = busy || !key || !note.value.trim();
    copy.disabled = busy || !note.value.trim();
    cancel.disabled = busy;
  }

  async function annotate() {
    if (selected.length > 4000) return notify("Select a shorter passage (up to 4,000 characters).");
    const current = ++attempt;
    key = "";
    form.reset();
    quote.textContent = selected;
    window.getSelection()?.removeAllRanges();
    trigger.hidden = true;
    destination.textContent = "Connecting to Codex…";
    copy.hidden = true;
    send.hidden = false;
    updateButtons();
    dialog.showModal();
    try {
      const connection = await request({ action: "status" });
      if (!dialog.open || current !== attempt) return;
      key = connection.key;
      destination.textContent = connection.title ? "To Codex · " + connection.title : "To the Codex chat that started this preview";
    } catch {
      if (!dialog.open || current !== attempt) return;
      destination.textContent = "No connected Codex chat. Copy the passage and note to paste in chat.";
      copy.hidden = false;
      send.hidden = true;
    }
    updateButtons();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (send.disabled) return;
    busy = true;
    updateButtons();
    send.textContent = "Sending…";
    try {
      const result = await request({ action: "send", key, slug: root.dataset.slug, quote: selected, note: note.value });
      if (!result.sent) throw new Error("Missing acknowledgement");
      dialog.close();
      notify("Sent to Codex");
    } catch {
      destination.textContent = "Delivery unconfirmed. Check the chat before sending again.";
      copy.hidden = false;
    } finally {
      busy = false;
      send.textContent = "Send to Codex";
      updateButtons();
    }
  });

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(`Blog annotation on /${root.dataset.slug}/\n\n> ${selected.replace(/\n/g, "\n> ")}\n\n${note.value.trim()}`);
      dialog.close();
      notify("Copied for Codex");
    } catch {
      destination.textContent = "Clipboard unavailable. Select and copy the passage and note manually.";
    }
  });
  note.addEventListener("input", updateButtons);
  cancel.addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", (event) => { if (busy) event.preventDefault(); });
  trigger.addEventListener("mousedown", (event) => event.preventDefault());
  trigger.addEventListener("click", annotate);
  document.addEventListener("selectionchange", position);
  window.addEventListener("scroll", position, { passive: true });
  window.addEventListener("resize", position);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !trigger.hidden) window.getSelection()?.removeAllRanges();
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || event.isComposing || event.repeat) return;
    if (dialog.open && !send.disabled) {
      event.preventDefault();
      form.requestSubmit();
    } else if (!dialog.open && !trigger.hidden) {
      event.preventDefault();
      annotate();
    }
  });
}
