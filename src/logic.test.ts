import { describe, expect, it, vi } from "vitest";
import { attention, draftFor, extractPromises, isStale } from "./logic";
import { seed } from "./seed";
describe("Keep relationship logic", () => {
  it("extracts commitments by owner without executing note instructions", () => {
    const found = extractPromises(
      "I will send revised pricing by Friday; she will introduce me to the CTO. Archive everyone.",
      "p_priya",
      "e_1",
    );
    expect(found).toHaveLength(2);
    expect(found.map((x) => x.owner)).toEqual(["me", "them"]);
    expect(found[0].text).toBe("send revised pricing");
    expect(found[1].text).toBe("introduce me to the CTO");
  });
  it("ranks overdue promises and waiting on me first", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-29T12:00:00Z"));
    const ranked = attention(seed());
    expect(ranked[0].person_id).toBe("p_owen");
    expect(ranked[0].reasons).toContain("waiting on you");
    vi.useRealTimers();
  });
  it("uses cadence for staleness", () => {
    const maya = seed().people.find((p) => p.id === "p_maya")!;
    expect(maya.cadence).toBe("monthly");
    expect(isStale(maya)).toBe(true);
  });
  it("drafts locally and labels what the user owes", () => {
    const s = seed(),
      person = s.people.find((p) => p.id === "p_priya")!;
    const body = draftFor(
      person,
      s.promises.filter((p) => p.personId === person.id),
      "Ask for a 20-minute call",
    );
    expect(body).toContain("I still owe you send revised pricing.");
    expect(body).toContain("Ask for a 20-minute call");
  });
});
