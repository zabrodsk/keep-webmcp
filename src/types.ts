export type Pipeline =
  "new" | "active" | "waiting_them" | "waiting_me" | "dormant" | "archived";
export type Cadence = "weekly" | "monthly" | "quarterly" | "none";
export type EventKind =
  | "note"
  | "call"
  | "meet"
  | "message_in"
  | "message_out"
  | "promise_made"
  | "promise_kept"
  | "promise_dropped";
export interface Person {
  id: string;
  name: string;
  role?: string;
  org?: string;
  tags: string[];
  pipeline: Pipeline;
  cadence: Cadence;
  howWeMet?: string;
  notes?: string;
  lastTouchedAt?: string;
  nextAction?: string;
  nextActionBy?: string;
  snoozeUntil?: string;
  createdAt: string;
  updatedAt: string;
}
export interface TimelineEvent {
  id: string;
  personId: string;
  kind: EventKind;
  at: string;
  raw: string;
  summary?: string;
}
export interface PromiseItem {
  id: string;
  personId: string;
  owner: "me" | "them";
  text: string;
  due?: string;
  status: "open" | "kept" | "dropped" | "snoozed";
  snoozeUntil?: string;
  sourceEventId?: string;
  createdAt: string;
}
export interface Draft {
  id: string;
  personId: string;
  channel: "email" | "im" | "sms" | "unspecified";
  purpose: string;
  body: string;
  status: "open" | "copied" | "discarded";
  createdAt: string;
}
export interface Suggestion {
  id: string;
  personId: string;
  kind: "followup" | "stale" | "promise_due" | "pipeline_move";
  title: string;
  rationale: string;
  status: "pending" | "accepted" | "dismissed";
  createdAt: string;
}
export interface KeepState {
  people: Person[];
  events: TimelineEvent[];
  promises: PromiseItem[];
  drafts: Draft[];
  suggestions: Suggestion[];
}
