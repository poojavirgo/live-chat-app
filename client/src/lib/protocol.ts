export type PeerId = string;
export type MessageId = string;

export interface ChatFile {
  name: string;
  type: string;
  dataUrl: string;
}

export interface ChatMessage {
  id: MessageId;
  authorId: PeerId;
  authorName: string;
  text: string;
  ts: number;
  edited: boolean;
  deleted: boolean;
  system?: boolean;
  file?: ChatFile;
}

export interface ChatEvent {
  type: "chat";
  id: MessageId;
  authorId: PeerId;
  authorName: string;
  text: string;
  ts: number;
  file?: ChatFile;
}

export interface EditEvent {
  type: "edit";
  id: MessageId;
  authorId: PeerId;
  text: string;
  ts: number;
}

export interface DeleteEvent {
  type: "delete";
  id: MessageId;
  authorId: PeerId;
  ts: number;
}

export interface PresenceEvent {
  type: "presence";
  authorId: PeerId;
  authorName: string;
  state: "join" | "leave" | "ping";
}

export interface SystemEvent {
  type: "system";
  id: MessageId;
  text: string;
  ts: number;
}

export interface HistoryEvent {
  type: "history";
  messages: ChatMessage[];
}

export interface ReadEvent {
  type: "read";
  authorId: PeerId;
  lastSeenTs: number;
}

export interface TypingEvent {
  type: "typing";
  authorId: PeerId;
  authorName: string;
  isTyping: boolean;
}

export type ProtocolEvent =
  | ChatEvent
  | EditEvent
  | DeleteEvent
  | PresenceEvent
  | SystemEvent
  | HistoryEvent
  | TypingEvent
  | ReadEvent;

export const isProtocolEvent = (value: unknown): value is ProtocolEvent => {
  if (typeof value !== "object" || value === null) return false;
  const t = (value as { type?: unknown }).type;
  return (
    t === "chat" ||
    t === "edit" ||
    t === "delete" ||
    t === "presence" ||
    t === "system" ||
    t === "history" ||
    t === "typing" ||
    t === "read"
  );
};
