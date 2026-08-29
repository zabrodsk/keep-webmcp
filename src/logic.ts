import type { Cadence, KeepState, Person, PromiseItem } from "./types";
const DAY = 86400000;
export const cadenceDays: Record<Cadence, number> = {
  weekly: 10,
  monthly: 40,
  quarterly: 110,
  none: Infinity,
};
export const daysAgo = (iso?: string) =>
  iso ? Math.floor((Date.now() - new Date(iso).getTime()) / DAY) : 9999;
export const isStale = (p: Person) =>
  p.cadence !== "none" && daysAgo(p.lastTouchedAt) > cadenceDays[p.cadence];
export function attention(state: KeepState, limit = 5) {
  return state.people
    .filter(
      (p) =>
        p.pipeline !== "archived" &&
        (!p.snoozeUntil || new Date(p.snoozeUntil) < new Date()),
    )
    .map((person) => {
      const open = state.promises.filter(
        (x) => x.personId === person.id && x.status === "open",
      );
      const overdue = open.filter(
        (x) => x.owner === "me" && x.due && new Date(x.due) < new Date(),
      );
      const reasons: string[] = [];
      if (isStale(person))
        reasons.push(
          `${daysAgo(person.lastTouchedAt)} days since last touch, beyond ${person.cadence} cadence`,
        );
      if (overdue.length)
        reasons.push(
          `${overdue.length} overdue promise${overdue.length > 1 ? "s" : ""} owned by you`,
        );
      if (person.pipeline === "waiting_me") reasons.push("waiting on you");
      return {
        person_id: person.id,
        name: person.name,
        reasons,
        score:
          overdue.length * 4 +
          (person.pipeline === "waiting_me" ? 3 : 0) +
          (isStale(person) ? 2 : 0),
      };
    })
    .filter((x) => x.reasons.length)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
const clean = (s: string) =>
  s
    .replace(
      /\b(by|before)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week|\d{4}-\d{2}-\d{2}).*$/i,
      "",
    )
    .replace(/[.;,]+$/, "")
    .trim();
function dueFrom(s: string) {
  const iso = s.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  const weekday = s.match(
    /\b(?:by|before)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,
  );
  if (weekday) {
    const names = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    const d = new Date();
    let add =
      (names.indexOf(weekday[1].toLowerCase()) - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + add);
    return d.toISOString().slice(0, 10);
  }
  if (/next week/i.test(s)) {
    const d = new Date(Date.now() + 7 * DAY);
    return d.toISOString().slice(0, 10);
  }
  return undefined;
}
export function extractPromises(
  text: string,
  personId: string,
  eventId?: string,
): PromiseItem[] {
  const clauses = text
    .split(/(?:[.;]|\band\s+(?=(?:I|they|she|he)\b))/i)
    .map((x) => x.trim())
    .filter(Boolean);
  return clauses.flatMap((part, i) => {
    let owner: "me" | "them" | null = null,
      body = "";
    let m = part.match(
      /\bI\s+(?:will|'ll|should|need to|promised to|said I(?:'d| would))\s+(.+)/i,
    );
    if (m) {
      owner = "me";
      body = m[1];
    } else {
      m = part.match(
        /\b(?:they|she|he)\s+(?:will|'ll|said (?:they|she|he)(?:'d| would)|promised to)\s+(.+)/i,
      );
      if (m) {
        owner = "them";
        body = m[1];
      }
    }
    if (!owner) return [];
    return [
      {
        id: `pr_${Date.now()}_${i}`,
        personId,
        owner,
        text: clean(body),
        due: dueFrom(part),
        status: "open",
        sourceEventId: eventId,
        createdAt: new Date().toISOString(),
      },
    ];
  });
}
export function draftFor(
  person: Person,
  promises: PromiseItem[],
  goal?: string,
  tone: "warm" | "brief" | "formal" = "warm",
) {
  const first = person.name.split(" ")[0];
  const mine = promises.filter((x) => x.owner === "me" && x.status === "open");
  const theirs = promises.filter(
    (x) => x.owner === "them" && x.status === "open",
  );
  const lines = [`Hi ${first},`, ""];
  if (person.lastTouchedAt)
    lines.push(
      `Good talking ${daysAgo(person.lastTouchedAt) <= 1 ? "recently" : `${daysAgo(person.lastTouchedAt)} days ago`}.`,
    );
  if (mine.length)
    lines.push(`I still owe you ${mine.map((x) => x.text).join(" and ")}.`);
  if (theirs.length) lines.push(`You mentioned you'd ${theirs[0].text}.`);
  lines.push(
    goal ||
      person.nextAction ||
      "Wanted to keep this moving. Are you open to a quick catch-up next week?",
    "",
    tone === "formal"
      ? "Best regards,"
      : tone === "brief"
        ? "Best,"
        : "Talk soon,",
  );
  return lines.join("\n");
}
