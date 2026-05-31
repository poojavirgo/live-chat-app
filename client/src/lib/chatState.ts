import type { ChatMessage, PeerId, ProtocolEvent } from "./protocol";

export interface ChatState {
  messages: Record<string, ChatMessage>;
  peers: Record<PeerId, string>;
}

export const initialState = (): ChatState => ({ messages: {}, peers: {} });

export const reduce = (state: ChatState, event: ProtocolEvent): ChatState => {
  switch (event.type) {
    case "chat": {
      if (state.messages[event.id]) {
        return state;
      }
      const msg: ChatMessage = {
        id: event.id,
        authorId: event.authorId,
        authorName: event.authorName,
        text: event.text,
        ts: event.ts,
        edited: false,
        deleted: false,
        file: event.file,
      };
      return {
        ...state,
        messages: { ...state.messages, [event.id]: msg },
        peers: state.peers[event.authorId]
          ? state.peers
          : { ...state.peers, [event.authorId]: event.authorName },
      };
    }
    case "system": {
      if (state.messages[event.id]) return state;
      const msg: ChatMessage = {
        id: event.id,
        authorId: "system",
        authorName: "",
        text: event.text,
        ts: event.ts,
        edited: false,
        deleted: false,
        system: true,
      };
      return {
        ...state,
        messages: { ...state.messages, [event.id]: msg },
      };
    }

    case "edit": {
      const existing = state.messages[event.id];
      if (!existing) return state;
      if (existing.authorId !== event.authorId) return state;
      if (existing.deleted) return state;
      return {
        ...state,
        messages: {
          ...state.messages,
          [event.id]: { ...existing, text: event.text, edited: true },
        },
      };
    }

    case "delete": {
      const existing = state.messages[event.id];
      if (!existing) return state;
      if (existing.authorId !== event.authorId) return state;
      if (existing.deleted) return state;
      return {
        ...state,
        messages: {
          ...state.messages,
          [event.id]: { ...existing, text: "", deleted: true },
        },
      };
    }

    case "history": {
      const messages = { ...state.messages };
      for (const m of event.messages) {
        if (!messages[m.id]) messages[m.id] = m;
      }
      return { ...state, messages };
    }

    case "presence": {
      if (event.state === "leave") {
        if (!state.peers[event.authorId]) return state;
        const peers = { ...state.peers };
        delete peers[event.authorId];
        return { ...state, peers };
      }
      if (state.peers[event.authorId] === event.authorName) return state;
      return {
        ...state,
        peers: { ...state.peers, [event.authorId]: event.authorName },
      };
    }

    default:
      return state;
  }
};

export const reduceAll = (
  state: ChatState,
  events: ProtocolEvent[],
): ChatState => events.reduce(reduce, state);

export const orderedMessages = (state: ChatState): ChatMessage[] =>
  Object.values(state.messages).sort((a, b) =>
    a.ts !== b.ts ? a.ts - b.ts : a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );

export const peerList = (state: ChatState): { id: PeerId; name: string }[] =>
  Object.entries(state.peers)
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
