import { beforeEach, describe, expect, it, vi } from "vitest";
import { seed } from "./seed";
import { store } from "./store";
import { activeToolNames, tools } from "./webmcp";

const memoryStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() {
      return values.size;
    },
  };
};

const output = async (name: string, args: unknown) => {
  const tool = tools().find((item) => item.name === name);
  if (!tool) throw new Error(`Missing tool ${name}`);
  const response = await tool.execute(args);
  return JSON.parse(response.content[0].text);
};

describe("WebMCP contract", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.stubGlobal("window", { confirm: vi.fn(() => false) });
    store.set(seed());
  });

  it("contains the named relationship tools and no send tool", () => {
    const names = tools().map((tool) => tool.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "list_people",
        "who_needs_attention",
        "update_person",
        "snooze",
        "suggest_followup",
        "revise_draft",
        "mark_sent",
      ]),
    );
    expect(names).not.toContain("send_message");
  });

  it("registers tools according to selected relationship state", async () => {
    expect(activeToolNames()).toEqual([
      "list_people",
      "who_needs_attention",
      "add_person",
    ]);
    expect(activeToolNames("p_priya")).toContain("resolve_promise");
    expect(activeToolNames("p_priya")).not.toContain("mark_sent");
    await output("draft_message", { person_id: "p_priya", tone: "brief" });
    expect(activeToolNames("p_priya")).toEqual(
      expect.arrayContaining(["revise_draft", "mark_sent"]),
    );
    expect(activeToolNames("p_ines")).toEqual(
      expect.arrayContaining(["get_person", "move_person"]),
    );
    expect(activeToolNames("p_ines")).not.toContain("log_interaction");
  });

  it("updates context and creates a visible follow-up suggestion", async () => {
    await output("update_person", {
      person_id: "p_priya",
      next_action: "Book pricing review",
      tags: ["founder"],
    });
    expect(
      store.get().people.find((person) => person.id === "p_priya"),
    ).toMatchObject({
      nextAction: "Book pricing review",
      tags: ["founder"],
    });
    const suggestion = await output("suggest_followup", {
      person_id: "p_priya",
    });
    expect(suggestion.talking_points).toContain("Book pricing review");
    expect(store.get().suggestions.at(-1)?.personId).toBe("p_priya");
  });

  it("does not mutate sent state when the human cancels confirmation", async () => {
    const before = store
      .get()
      .people.find((person) => person.id === "p_owen")?.lastTouchedAt;
    const response = await output("mark_sent", { person_id: "p_owen" });
    expect(response.cancelled).toBe(true);
    expect(
      store.get().people.find((person) => person.id === "p_owen")
        ?.lastTouchedAt,
    ).toBe(before);
    expect(store.get().events.at(-1)?.kind).not.toBe("message_out");
  });
});
