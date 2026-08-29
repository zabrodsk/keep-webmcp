# Keep

Remember people. Don't impersonate them.

Keep is a local-first personal relationship desk built for the [OpenAI WebMCP Challenge](https://openai.com/webmcp-challenge/). It turns messy notes into visible promises, ranks relationships that need attention, and drafts the next message. It never sends one.

Open the live app on [OpenAI Sites](https://keep-webmcp.zabrodsk.chatgpt.site).

![Keep relationship board with Priya's promise desk open](submission-assets/keep-board.png)

Watch the [27-second narrated browser demo on YouTube](https://youtu.be/36Y5Wv5Vy-w). It invokes the registered WebMCP tools through an in-page test host and captures their real UI mutations. The source MP4 is also included in `demo-video/`.

## Why WebMCP

A browser agent should not have to infer which card is open, scrape a kanban board, or guess whether a draft was sent. Keep exposes the verbs its interface already uses through `document.modelContext.registerTool`. Every write updates the human interface immediately.

The human stays in charge of the relationship. Archiving a person, dropping a promise, and recording a message as sent require in-page confirmation. `mark_sent` records something the human already did. There is no `send_message` tool and no mail integration.

All state lives in `localStorage` under `keep.v1`. The included people and organizations are fictional.

## WebMCP tools

| Tool                         | What it does                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `list_people`                | Searches the board by text, pipeline, staleness, or open promises.           |
| `who_needs_attention`        | Ranks stale relationships, overdue promises, and people waiting on the user. |
| `get_person`                 | Returns one compact relationship history.                                    |
| `add_person`                 | Adds and displays a new person.                                              |
| `update_person`              | Updates profile context, cadence, tags, and next actions.                    |
| `move_person`                | Moves a card. Archiving requires confirmation.                               |
| `log_interaction`            | Appends a note, call, meeting, or message and updates last touch.            |
| `extract_promises_from_note` | Runs a deterministic, injection-resistant commitment extractor.              |
| `resolve_promise`            | Marks a promise kept or dropped. Dropping requires confirmation.             |
| `snooze`                     | Defers attention for one person or promise.                                  |
| `suggest_followup`           | Creates talking points and a visible suggestion without drafting.            |
| `draft_message`              | Creates an editable local draft. Nothing leaves the browser.                 |
| `revise_draft`               | Applies a deterministic revision to an open draft.                           |
| `mark_sent`                  | Records a message the human confirms they already sent.                      |

Read tools use `readOnlyHint`. Promise extraction uses `untrustedContentHint`; note contents are parsed as text and never executed as instructions.

The registered tool set follows the page state. With no selected card, the agent sees discovery and creation tools. Selecting a relationship adds its relevant read and write actions. Promise and draft tools appear only when the selected person has those objects. Archived relationships expose only read and restore actions.

## Run it

```bash
npm install
npm run dev
```

For a production check:

```bash
npm test
npm run build
npm run preview
```

Test WebMCP in ChatGPT's in-app browser or Chrome with its experimental WebMCP flag enabled. The page also has an Agent desk with a local demo button so the state transitions remain inspectable in ordinary browsers.

## Demo path

1. Ask, "Who needs my attention today?"
2. Ask, "Log this call with Priya: she liked the deck. I will send revised pricing by Wednesday; she will introduce me to their CTO."
3. Run `extract_promises_from_note`, then move Priya to `waiting_me`.
4. Ask for a brief message that mentions pricing.
5. Edit or copy the draft yourself. Use `mark_sent` only after sending it elsewhere and confirm the in-page prompt.

Use **Reset demo** to restore the same 12-person fictional world.

## Project structure

- `src/webmcp.ts` registers the agent tools and their schemas.
- `src/store.ts` is the local browser store shared by the UI and tools.
- `src/logic.ts` contains attention ranking, promise extraction, and drafting.
- `src/seed.ts` restores the judge-ready demo.
- `src/main.tsx` renders the relationship board, person desk, and agent desk.

MIT licensed.
