# Real-Time Chat

A real-time, multi-participant chat application built with React 19, TypeScript, and Material UI (MUI). Multiple participants can join a room, exchange messages live (no refresh), see who is present, edit and delete their own messages, share images and files, and use a few AI-assisted conveniences.

The UI follows the provided mockup: a single chat window with a segmented Participants / Chat switcher, an author + timestamp message list, system notices for join/leave, and a composer with attach, emoji, and send controls.

## Build & Run

The project has two parts: a client (the chat UI) and a server (used only for the optional AI features). The chat itself works without the server running.

### Client

    cd client
    npm install
    npm run dev

The app starts on http://localhost:5173.

To try multi-participant chat, open the app in two or more separate browser tabs (type the URL into a fresh tab rather than duplicating an existing one, so each tab gets its own identity). Each tab prompts for a display name, then joins the shared room. You can use distinct rooms with a query parameter, e.g. http://localhost:5173/?room=standup.

### Server (optional — only needed for AI features)

The AI features (summarization, autocomplete, moderation) call a small Express server, which calls the OpenAI API. The chat works fully without this; AI features degrade gracefully when unavailable.

    cd server
    npm install
    OPENAI_API_KEY=your_key_here npm run dev

The server starts on http://localhost:5000. The key is read from the environment (or a server/.env file, which is git-ignored).

### Tests

    cd client
    npm test

## Architecture

### Transport: a swappable message bus

All real-time communication goes through a small Bus interface (broadcast + close). The current implementation, createLocalBus, is built on the browser's BroadcastChannel API: every tab in the same browser that opens the same room receives every other tab's events in real time, with no server in the loop.

Why BroadcastChannel? It let me build and demonstrate the full real-time experience — live messaging, presence, edit/delete propagation, typing indicators, history sync — without standing up a stateful socket server, keeping the focus on the client architecture and the message protocol. The key decision is that the transport sits behind the Bus interface, so it can be swapped without touching application logic.

The honest limitation: BroadcastChannel only connects tabs within the same browser on the same machine; it is not networked. This was a deliberate scope choice. The upgrade path is real and partially scaffolded — the repo includes a WebSocket signaling server, and moving to cross-device chat means writing one new Bus implementation that speaks to it. No reducer, hook, or component code would change.

### State: a pure reducer

All chat state lives in a single pure reducer (chatState.ts) that folds protocol events into state. This keeps logic deterministic and easily testable in isolation. The reducer owns the dedup, ordering, and authority rules. The useChat hook wires the reducer to the bus, manages presence/heartbeat and ephemeral UI state (typing, read receipts), and exposes a clean API to components.

## Message Protocol

Peers communicate by broadcasting typed events over the bus. Each event has a type discriminator; a runtime guard validates anything arriving over the wire before processing.

- chat — a new message (text and/or a file attachment)
- edit — update the text of an existing message
- delete — tombstone an existing message
- presence — announce join / leave / heartbeat ping
- system — a locally generated notice (e.g. "Alex joined")
- history — a snapshot of messages sent to a newly joined peer
- typing — ephemeral "is typing" signal
- read — ephemeral read-receipt (latest message timestamp seen)

Key rules enforced by the reducer:
- Deduplication — every message carries a unique id; an id already in state is ignored, so re-delivered or echoed events never duplicate.
- Authority — edit and delete apply only if the event's author matches the original message's author; a peer cannot modify another's messages, and a deleted message cannot be revived.
- Ordering — messages are sorted by timestamp with id as a stable tiebreaker, so all peers render the same order.

typing and read are ephemeral and never written into message history.

## Edge Cases

1. Disconnect / reconnect — presence uses a heartbeat. On clean exit a leave event fires via beforeunload; for abrupt disconnects a pruning timer removes peers gone silent past a generous staleness window. Because browsers throttle timers in background tabs, the window is generous and pruning is skipped while the tab is hidden, to avoid false "left/joined" flapping.

2. New joiner sees history — yes. When a peer joins, existing peers respond to its first presence event with a history snapshot, which the joiner merges without overwriting anything it already has.

3. Large message volumes — the list is memoized so re-renders stay cheap. I evaluated react-window but reverted it: fixed-row-height virtualization clipped and mis-spaced the variable-height content. The correct solution is variable-height virtualization (e.g. react-virtuoso), documented as the next step rather than shipped half-working.

## Features

Core: real-time messaging, multi-participant presence list, edit and delete your own messages (propagated to all), UI styled to the mockup.

Bonus: image & file sharing with preview (image thumbnails / downloadable file cards), typing indicators, read receipts (double-tick on your latest message — see known issues), emoji picker, automatic link detection, join/leave notices, theming via the MUI theme, accessibility (ARIA labels, a live region for messages), and AI assist via the optional server (summarize, autocomplete, background moderation).

## Trade-offs, Known Issues & Future Improvements

- Same-browser transport: BroadcastChannel connects tabs in one browser only; cross-device chat requires swapping in the scaffolded socket transport.
- Timer-based presence is best-effort and throttled in background tabs; a production system would derive presence from the transport's own connection state (e.g. WebSocket close events).
- Inline file size limit: files are embedded as base64 and capped at 1 MB to avoid bloating messages; production would upload to object storage and send a URL.
- AI features need a funded API key; they fail gracefully and moderation never blocks sending.
- Read receipts are partial: the protocol, per-peer tracking, and tick UI are in place, but cross-tab read-state sync is not fully reliable yet. Typing indicators fully cover real-time signalling.
- Virtualization for very large histories is documented as the next step.

## Testing

Unit tests (Vitest) focus on the pure reducer — adding messages, dedup, edit/delete authority, no-revive-after-delete, presence join/leave, history merge, ordering — plus key component behaviour. Because all state transitions live in a pure reducer, they are tested directly without rendering or mocking the transport.

    cd client && npm test

## Time Spent

Approximately 8 hours, most of it on the real-time state model (reducer + protocol), matching the mockup, the presence/heartbeat edge cases, and the bonus features.
