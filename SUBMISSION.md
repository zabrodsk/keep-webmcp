# Keep

## Tagline

Remember people. Don't impersonate them.

## What it is

Keep is a personal relationship desk for people who hate CRMs. It remembers promises, shows who has gone stale, and drafts the next honest message. The agent does the memory work. The human owns the relationship.

After a call, you can give the browser agent one messy sentence. Keep logs the original note, extracts commitments into visible chips, and moves the person's card to the right place. On Monday morning, `who_needs_attention` ranks people using their chosen cadence, overdue promises, and the “Waiting on me” column. When it is time to reconnect, Keep creates an editable local draft.

It never sends the message.

## The problem

Traditional CRMs are built around deals, teams, and reporting. Personal relationships usually end up split across notes, calendars, and a vague sense that you forgot someone. The hard part is not storing a phone number. It is remembering what you said you would do and noticing when a relationship has quietly gone stale.

## Why WebMCP

These workflows depend on live interface state: which person is open, what promises are unresolved, where their card sits, and whether a draft was only written or actually sent. Screenshot and DOM automation make the agent guess. A backend integration would split the agent from the interface where the human reviews the result.

Keep registers narrow browser tools through `document.modelContext`. The tools call the same local functions as the human interface, so the card, timeline, promise chips, and draft change in front of both participants. Read tools return compact records. Write tools create visible, reversible state.

This is the key human-agent boundary: `draft_message` can write into the composer, but no tool can contact another person. `mark_sent` only records an action the human confirms they already completed. Archiving and dropping a promise also require in-page confirmation.

## How it was built

Keep is a React and TypeScript single-page app. Its fictional demo state persists in `localStorage`, with a one-click reset for judging. Promise extraction and draft generation are deterministic so the live demo does not depend on an inference provider or API key. Notes use `untrustedContentHint`; the extractor recognizes commitment grammar but never executes instructions found in a note.

The production build has no backend and makes no messaging API calls.

## Challenges

The difficult design choice was deciding what the agent should not be allowed to do. Auto-sending would look powerful in a short demo, but it would turn a relationship tool into an impersonation tool. Keep instead makes the handoff visible. The agent can organize, recall, and draft. The person decides what is true and what leaves the browser.

The second challenge was keeping tool calls and human actions consistent. Both paths now mutate one external store. A tool call updates the same card and drawer the user would change themselves, without a second API or duplicated state model.

## What is next

Calendar context is the next useful input, followed by optional encrypted sync. Sending integrations are not on the roadmap. Keep should become better at helping a person remember, not better at pretending to be them.

## Links

- Live app: https://keep-webmcp.pages.dev
- Source: to be added after the public repository is approved
- Demo video: `demo-video/keep-webmcp-demo.mp4`, ready for an approved public upload

## Demo video script, about 2 minutes

**0:00 to 0:15**

“I don't need a CRM. I need to stop dropping people. This is Keep, a relationship desk where the agent handles memory and I stay responsible for the relationship.”

Show the board and open Maya's stale card.

**0:15 to 0:35**

Ask: “Who needs my attention today?”

Show `who_needs_attention` rank Owen, Maya, and another relationship. Point out that it combines cadence, overdue promises, and the Waiting on me column.

**0:35 to 1:10**

Ask: “Log this call with Priya. She liked the deck. I will send revised pricing by Wednesday; she will introduce me to their CTO.”

Run `log_interaction`, then `extract_promises_from_note`, then move Priya to Waiting on me. Show the timeline update and the two owner-labelled promise chips.

**1:10 to 1:40**

Ask: “Draft a brief follow-up that mentions pricing.”

Open the generated composer. Edit one phrase. Explain that the draft exists in the same interface for both human and agent.

**1:40 to 2:00**

Call `mark_sent` and pause on the confirmation dialog. Cancel it once to show that state does not change. Then explain: “Keep has no send tool. That is the product decision. The agent can remember and draft, but it cannot impersonate me.”

End on the live tool list and tagline.
