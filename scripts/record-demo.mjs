import { chromium } from "@playwright/test";
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve("demo-video/raw");
await mkdir(outputDirectory, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  recordVideo: { dir: outputDirectory, size: { width: 1280, height: 720 } },
});

await context.addInitScript(() => {
  const registered = new Map();
  const modelContext = {
    async registerTool(tool, options = {}) {
      registered.set(tool.name, tool);
      options.signal?.addEventListener("abort", () => {
        if (registered.get(tool.name) === tool) registered.delete(tool.name);
      });
    },
    async getTools() {
      return [...registered.values()].map(({ execute, ...tool }) => tool);
    },
    async executeTool(name, args) {
      const tool = registered.get(name);
      if (!tool) throw new Error(`Tool ${name} is not registered in this page state`);
      return tool.execute(args);
    },
  };
  Object.defineProperty(document, "modelContext", {
    configurable: true,
    value: modelContext,
  });
});

const page = await context.newPage();
const video = page.video();
const pause = (milliseconds) => page.waitForTimeout(milliseconds);
const caption = async (text) => {
  await page.evaluate((value) => {
    let element = document.querySelector("[data-demo-caption]");
    if (!element) {
      element = document.createElement("div");
      element.setAttribute("data-demo-caption", "");
      Object.assign(element.style, {
        position: "fixed",
        left: "28px",
        bottom: "24px",
        zIndex: "9999",
        maxWidth: "560px",
        padding: "13px 17px",
        borderRadius: "10px",
        background: "rgba(28, 29, 25, 0.94)",
        color: "#fffdf7",
        font: "600 14px Manrope, sans-serif",
        boxShadow: "0 8px 30px rgba(0,0,0,.22)",
      });
      document.body.appendChild(element);
    }
    element.textContent = value;
  }, text);
};
const runTool = async (name, args) => {
  await page.evaluate(
    ({ toolName, toolArgs }) => document.modelContext.executeTool(toolName, toolArgs),
    { toolName: name, toolArgs: args },
  );
  await pause(1300);
};

await page.goto("https://keep-webmcp.zabrodsk.chatgpt.site", {
  waitUntil: "networkidle",
});
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });
await pause(1800);

await caption("Keep remembers promises. The agent works in the same interface as the human.");
await pause(2600);

await caption('Agent tool: who_needs_attention { limit: 3 }');
await runTool("who_needs_attention", { limit: 3 });

await caption("The human opens Priya. Her context now changes the available WebMCP tools.");
await page.getByRole("button", { name: /Priya Shah/ }).click();
await pause(2200);

const callText =
  "She liked the deck. I will send revised pricing by Wednesday; she will introduce me to their CTO.";
await caption("Agent tool: log_interaction. The raw human note stays visible.");
await runTool("log_interaction", {
  person_id: "p_priya",
  kind: "call",
  text: callText,
});

await caption("Agent tool: extract_promises_from_note. Commitments become inspectable chips.");
await runTool("extract_promises_from_note", { person_id: "p_priya" });

await caption("Agent tool: move_person. Priya is now waiting on me.");
await runTool("move_person", {
  person_id: "p_priya",
  pipeline: "waiting_me",
  reason: "Revised pricing is the next action.",
});

await caption("Agent tool: draft_message. The draft appears here, but nothing is sent.");
await runTool("draft_message", {
  person_id: "p_priya",
  channel: "email",
  tone: "brief",
  goal: "Share revised pricing and ask for a short review call.",
});
await pause(1800);

await caption("mark_sent requires human confirmation. Keep has no send_message tool.");
page.once("dialog", async (dialog) => {
  await new Promise((resolve) => setTimeout(resolve, 1700));
  await dialog.dismiss();
});
await page.evaluate(() =>
  document.modelContext.executeTool("mark_sent", {
    person_id: "p_priya",
    channel: "email",
  }),
);
await pause(1800);

await caption("Remember people. Don't impersonate them.");
await pause(3000);

await context.close();
await browser.close();
const recordedPath = await video.path();
const finalPath = path.resolve("demo-video/keep-webmcp-demo.webm");
await copyFile(recordedPath, finalPath);
console.log(finalPath);
