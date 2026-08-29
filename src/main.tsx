import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Archive,
  ArrowRight,
  ChevronRight,
  Clock3,
  Command,
  CornerDownLeft,
  MessageSquareText,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import "./styles.css";
import { useKeep, store } from "./store";
import { attention, daysAgo, isStale } from "./logic";
import { activeToolNames, registerWebMCP, tools } from "./webmcp";
import type { Pipeline, Person } from "./types";
const columns: { id: Pipeline; label: string }[] = [
  { id: "new", label: "New" },
  { id: "active", label: "Active" },
  { id: "waiting_them", label: "Waiting on them" },
  { id: "waiting_me", label: "Waiting on me" },
  { id: "dormant", label: "Dormant" },
];
const rel = (iso?: string) => {
  const d = daysAgo(iso);
  return d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d}d ago`;
};
function Card({
  person,
  onOpen,
  flash,
}: {
  person: Person;
  onOpen: () => void;
  flash: boolean;
}) {
  const s = useKeep(),
    open = s.promises.filter(
      (p) => p.personId === person.id && p.status === "open",
    ).length;
  return (
    <button className={`card ${flash ? "flash" : ""}`} onClick={onOpen}>
      <div className="card-top">
        <span className="avatar">
          {person.name
            .split(" ")
            .map((x) => x[0])
            .slice(0, 2)
            .join("")}
        </span>
        <span className="card-arrow">
          <ChevronRight size={15} />
        </span>
      </div>
      <strong>{person.name}</strong>
      <span className="muted">
        {person.role} · {person.org}
      </span>
      <div className="card-meta">
        <span className={isStale(person) ? "stale" : ""}>
          <Clock3 size={12} />
          {rel(person.lastTouchedAt)}
        </span>
        {open > 0 && (
          <span>
            <span className="promise-dot" />
            {open} promise{open > 1 ? "s" : ""}
          </span>
        )}
      </div>
      {person.nextAction && (
        <div className="next">
          <ArrowRight size={12} />
          {person.nextAction}
        </div>
      )}
    </button>
  );
}
function Drawer({ person, onClose }: { person: Person; onClose: () => void }) {
  const s = useKeep();
  const promises = s.promises.filter(
    (p) => p.personId === person.id && p.status === "open",
  );
  const events = s.events
    .filter((e) => e.personId === person.id)
    .sort((a, b) => b.at.localeCompare(a.at));
  const drafts = s.drafts.filter(
    (d) => d.personId === person.id && d.status === "open",
  );
  const [note, setNote] = useState("");
  const updatePromiseDue = (promiseId: string, due: string) =>
    store.set((state) => ({
      ...state,
      promises: state.promises.map((promise) =>
        promise.id === promiseId
          ? { ...promise, due: due || undefined }
          : promise,
      ),
    }));
  const keepPromise = (promiseId: string) =>
    tools()
      .find((tool) => tool.name === "resolve_promise")
      ?.execute({ promise_id: promiseId, resolution: "kept" });
  const log = () => {
    if (!note.trim()) return;
    const t = tools().find((x) => x.name === "log_interaction");
    void t?.execute({ person_id: person.id, kind: "note", text: note });
    setNote("");
  };
  return (
    <aside className="drawer">
      <div className="drawer-head">
        <button className="icon-button" onClick={onClose}>
          <X size={19} />
        </button>
        <div className="drawer-avatar">
          {person.name
            .split(" ")
            .map((x) => x[0])
            .slice(0, 2)
            .join("")}
        </div>
        <div>
          <h2>{person.name}</h2>
          <p>
            {person.role} at {person.org}
          </p>
        </div>
        <span className="status-pill">
          {columns.find((c) => c.id === person.pipeline)?.label || "Archived"}
        </span>
      </div>
      <div className="drawer-scroll">
        <section>
          <div className="section-title">
            <h3>Promises</h3>
            <span>{promises.length} open</span>
          </div>
          {promises.length ? (
            <div className="promises">
              {promises.map((p) => (
                <div className="promise" key={p.id}>
                  <span className={p.owner === "me" ? "owner me" : "owner"}>
                    {p.owner}
                  </span>
                  <span>{p.text}</span>
                  <input
                    className="promise-date"
                    aria-label={`Due date for ${p.text}`}
                    type="date"
                    value={p.due || ""}
                    onChange={(event) =>
                      updatePromiseDue(p.id, event.target.value)
                    }
                  />
                  <button
                    className="promise-done"
                    aria-label={`Mark ${p.text} kept`}
                    onClick={() => keepPromise(p.id)}
                  >
                    ✓
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty">
              No open promises. Log a note and ask the agent to extract them.
            </p>
          )}
        </section>
        <section>
          <div className="section-title">
            <h3>New note</h3>
            <span>Agent-readable</span>
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`What happened with ${person.name.split(" ")[0]}?`}
          />
          <button className="note-button" disabled={!note.trim()} onClick={log}>
            Log note <CornerDownLeft size={14} />
          </button>
        </section>
        {drafts.length > 0 && (
          <section>
            <div className="section-title">
              <h3>Draft</h3>
              <span>Never sent by Keep</span>
            </div>
            <textarea className="draft" defaultValue={drafts.at(-1)?.body} />
            <div className="safe">
              <ShieldCheck size={14} />
              Copy it, edit it, send it yourself.
            </div>
          </section>
        )}
        <section>
          <div className="section-title">
            <h3>Timeline</h3>
            <span>{events.length} moments</span>
          </div>
          <div className="timeline">
            {events.map((e) => (
              <div className="event" key={e.id}>
                <span className="event-icon">
                  <MessageSquareText size={13} />
                </span>
                <div>
                  <strong>{e.kind.replace("_", " ")}</strong>
                  <time>{rel(e.at)}</time>
                  <p>{e.raw}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
function AgentPanel({
  connected,
  selectedId,
  onClose,
  onRun,
}: {
  connected: boolean;
  selectedId?: string;
  onClose: () => void;
  onRun: (name: string, args: any) => void;
}) {
  const s = useKeep();
  const top = attention(s, 3);
  const activeNames = activeToolNames(selectedId);
  return (
    <aside className="agent-panel">
      <div className="agent-head">
        <div>
          <span className="eyebrow">
            <Sparkles size={13} />
            WebMCP desk
          </span>
          <h2>Work together</h2>
        </div>
        <button className="icon-button" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <div className={`connection ${connected ? "on" : ""}`}>
        <span />
        {connected
          ? "Connected to browser agent"
          : "Preview mode · enable WebMCP in Chrome"}
      </div>
      <p className="agent-copy">
        Ask your browser agent in plain language. It gets structured tools, not
        a screenshot and a prayer.
      </p>
      <div className="prompt-card">
        <span>Try this</span>
        <p>“Who needs my attention today?”</p>
        <button onClick={() => onRun("who_needs_attention", { limit: 3 })}>
          Run as a demo <ArrowRight size={14} />
        </button>
      </div>
      {top.length > 0 && (
        <div className="attention">
          <span className="rail-label">Needs attention</span>
          {top.map((x) => (
            <div key={x.person_id}>
              <strong>{x.name}</strong>
              <p>{x.reasons[0]}</p>
            </div>
          ))}
        </div>
      )}
      <div className="tools-list">
        <span className="rail-label">
          {activeNames.length} tools in this context
        </span>
        {tools()
          .filter((tool) => activeNames.includes(tool.name))
          .slice(0, 8)
          .map((t) => (
            <span key={t.name}>
              <i />
              {t.name}
            </span>
          ))}
      </div>
      <div className="no-send">
        <ShieldCheck size={18} />
        <div>
          <strong>No send tool. On purpose.</strong>
          <p>Keep can draft. Only you can contact someone.</p>
        </div>
      </div>
    </aside>
  );
}
function App() {
  const state = useKeep();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string>();
  const [agent, setAgent] = useState(true);
  const [connected, setConnected] = useState(false);
  const [toast, setToast] = useState("");
  const [flash, setFlash] = useState("");
  const notify = (m: string, p?: string) => {
    setToast(`Keep · ${m}`);
    if (p) {
      setSelected(p);
      setFlash(p);
      setTimeout(() => setFlash(""), 700);
    }
    setTimeout(() => setToast(""), 3200);
  };
  useEffect(() => {
    registerWebMCP(selected, notify).then(setConnected);
  }, [
    selected,
    state.events.length,
    state.promises.length,
    state.drafts.length,
  ]);
  const people = useMemo(
    () =>
      state.people.filter(
        (p) =>
          p.pipeline !== "archived" &&
          (!query ||
            `${p.name} ${p.org} ${p.role}`
              .toLowerCase()
              .includes(query.toLowerCase())),
      ),
    [state.people, query],
  );
  const run = (name: string, args: any) => {
    const t = tools(notify).find((x) => x.name === name);
    Promise.resolve(t?.execute(args)).then(() =>
      notify(
        name === "who_needs_attention"
          ? "ranked today’s relationships"
          : `ran ${name}`,
      ),
    );
  };
  const person = state.people.find((p) => p.id === selected);
  return (
    <div className="app">
      <header>
        <a className="brand" href="#">
          <span>k</span>keep
        </a>
        <div className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a person"
          />
          <kbd>⌘ K</kbd>
        </div>
        <div className="header-actions">
          <button
            className="reset"
            onClick={() => {
              if (confirm("Restore the original fictional demo data?")) {
                store.reset();
                setSelected(undefined);
                notify("demo restored");
              }
            }}
          >
            <RefreshCw size={15} />
            Reset demo
          </button>
          <button
            className={`agent-button ${agent ? "active" : ""}`}
            onClick={() => setAgent(!agent)}
          >
            <Sparkles size={15} />
            Agent desk
            <span className={connected ? "live" : ""} />
          </button>
          <button className="avatar user">DZ</button>
        </div>
      </header>
      <main>
        <div className="intro">
          <div>
            <span className="eyebrow">Your relationship desk</span>
            <h1>
              People you mean
              <br />
              to keep close.
            </h1>
            <p>
              Promises, context, and the next honest thing to do. Your agent
              handles the memory work. You stay human.
            </p>
          </div>
          <div className="date-card">
            <span>Saturday</span>
            <strong>29</strong>
            <small>August</small>
          </div>
        </div>
        <div className="board-head">
          <div>
            <h2>Relationships</h2>
            <span>{state.people.length} people · archived hidden</span>
          </div>
          <button
            onClick={() =>
              run("add_person", { name: "New person", cadence: "monthly" })
            }
          >
            <Plus size={15} />
            Add person
          </button>
        </div>
        <div className="board">
          {columns.map((col) => (
            <section className="column" key={col.id}>
              <div className="column-head">
                <span className={`col-dot ${col.id}`} />
                <h3>{col.label}</h3>
                <span>
                  {people.filter((p) => p.pipeline === col.id).length}
                </span>
              </div>
              <div className="cards">
                {people
                  .filter((p) => p.pipeline === col.id)
                  .map((p) => (
                    <Card
                      key={p.id}
                      person={p}
                      onOpen={() => setSelected(p.id)}
                      flash={flash === p.id}
                    />
                  ))}
                {people.filter((p) => p.pipeline === col.id).length === 0 && (
                  <div className="column-empty">Nothing here</div>
                )}
              </div>
            </section>
          ))}
        </div>
        <footer>
          <span>
            <ShieldCheck size={13} />
            Fictional data stays in this browser.
          </span>
          <span>Remember people. Don't impersonate them.</span>
        </footer>
      </main>
      {agent && (
        <AgentPanel
          connected={connected}
          selectedId={selected}
          onClose={() => setAgent(false)}
          onRun={run}
        />
      )}{" "}
      {person && (
        <Drawer person={person} onClose={() => setSelected(undefined)} />
      )}{" "}
      {toast && (
        <div className="toast">
          <Sparkles size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
