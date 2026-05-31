/**
 * useChat — orchestrates a live chat session.
 * Wires the transport (bus), applies incoming events through the reducer,
 * and manages presence (join/leave/heartbeat), typing, and read receipts.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { createLocalBus } from "../lib/localBus";
import type { Bus } from "../lib/localBus";
import {
  initialState,
  reduce,
  orderedMessages,
  peerList,
} from "../lib/chatState";
import type {
  ChatMessage,
  ChatFile,
  PeerId,
  ProtocolEvent,
} from "../lib/protocol";
import { PRESENCE_INTERVAL_MS } from "../lib/constants";
import { makeId } from "../utils/general";

const systemMessage = (text: string): ProtocolEvent => ({
  type: "system",
  id: makeId(),
  text,
  ts: Date.now(),
});

export interface UseChat {
  myId: PeerId;
  myName: string;
  messages: ChatMessage[];
  peers: { id: PeerId; name: string }[];
  typingPeers: string[];
  seenByCount: number;
  send: (text: string, file?: ChatFile) => void;
  edit: (id: string, text: string) => void;
  remove: (id: string) => void;
  setTyping: (isTyping: boolean) => void;
  markRead: (lastSeenTs: number) => void;
}

export const useChat = (room: string, myName: string): UseChat => {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const [typingPeers, setTypingPeers] = useState<Record<string, string>>({});
  const [readBy, setReadBy] = useState<Record<string, number>>({});
  const busRef = useRef<Bus | null>(null);
  const seenPeers = useRef<Set<string>>(new Set());
  const lastSeen = useRef<Map<string, number>>(new Map());
  const stateRef = useRef(state);

  stateRef.current = state;

  const myId = useMemo(() => {
    const existing = sessionStorage.getItem("myId");
    if (existing) return existing;
    const id = makeId();
    sessionStorage.setItem("myId", id);
    return id;
  }, []);

  const applyAndBroadcast = useCallback((event: ProtocolEvent) => {
    dispatch(event);
    busRef.current?.broadcast(event);
  }, []);

  const markRead = useCallback(
    (lastSeenTs: number) => {
      busRef.current?.broadcast({ type: "read", authorId: myId, lastSeenTs });
    },
    [myId],
  );

  useEffect(() => {
    const bus = createLocalBus(room, (event) => {
      if ("authorId" in event && event.authorId === myId) {
        return;
      }

      if (event.type === "read") {
        setReadBy((prev) => ({ ...prev, [event.authorId]: event.lastSeenTs }));
        return;
      }

      if (event.type === "typing") {
        setTypingPeers((prev) => {
          const next = { ...prev };
          if (event.isTyping) {
            next[event.authorId] = event.authorName;
          } else {
            delete next[event.authorId];
          }
          return next;
        });
        return;
      }

      if (event.type === "presence") {
        lastSeen.current.set(event.authorId, Date.now());

        const known = seenPeers.current.has(event.authorId);
        if ((event.state === "join" || event.state === "ping") && !known) {
          seenPeers.current.add(event.authorId);
          dispatch(systemMessage(`${event.authorName} joined`));

          const myMessages = Object.values(stateRef.current.messages).filter(
            (m) => !m.system,
          );
          if (myMessages.length > 0) {
            busRef.current?.broadcast({
              type: "history",
              messages: myMessages,
            });
          }
        }

        if (event.state === "leave" && known) {
          seenPeers.current.delete(event.authorId);
          lastSeen.current.delete(event.authorId);
          setTypingPeers((prev) => {
            const next = { ...prev };
            delete next[event.authorId];
            return next;
          });
          setReadBy((prev) => {
            const next = { ...prev };
            delete next[event.authorId];
            return next;
          });
          dispatch(systemMessage(`${event.authorName || "Someone"} left`));
        }
      }

      dispatch(event);
    });

    busRef.current = bus;

    const presence = (st: "join" | "leave") => {
      const evt: ProtocolEvent = {
        type: "presence",
        authorId: myId,
        authorName: myName,
        state: st,
      };
      if (st === "join") dispatch(evt);
      bus.broadcast(evt);
    };

    presence("join");
    const ping = setInterval(() => presence("join"), PRESENCE_INTERVAL_MS);

    const STALE_MS = PRESENCE_INTERVAL_MS * 8;

    const prune = setInterval(() => {
      if (document.hidden) return;

      const now = Date.now();
      for (const [peerId, seen] of lastSeen.current) {
        if (now - seen > STALE_MS) {
          lastSeen.current.delete(peerId);
          seenPeers.current.delete(peerId);

          const name = stateRef.current.peers[peerId] ?? "Someone";
          dispatch({
            type: "presence",
            authorId: peerId,
            authorName: name,
            state: "leave",
          });
          dispatch(systemMessage(`${name} left`));
        }
      }
    }, PRESENCE_INTERVAL_MS);

    const leave = () => presence("leave");
    window.addEventListener("beforeunload", leave);

    return () => {
      clearInterval(ping);
      clearInterval(prune);
      leave();
      window.removeEventListener("beforeunload", leave);
      bus.close();
    };
  }, [room, myId, myName]);

  const messages = useMemo(() => orderedMessages(state), [state]);
  const peers = useMemo(() => peerList(state), [state]);

  const lastMessageTs = useMemo(() => {
    const real = messages.filter((m) => !m.system);
    return real.length ? real[real.length - 1].ts : 0;
  }, [messages]);

  const seenByCount = useMemo(
    () =>
      Object.entries(readBy).filter(
        ([peerId, ts]) =>
          peerId !== myId && lastMessageTs > 0 && ts >= lastMessageTs,
      ).length,
    [readBy, myId, lastMessageTs],
  );

  const send = useCallback(
    (text: string, file?: ChatFile) =>
      applyAndBroadcast({
        type: "chat",
        id: makeId(),
        authorId: myId,
        authorName: myName,
        text,
        ts: Date.now(),
        file,
      }),
    [applyAndBroadcast, myId, myName],
  );

  const edit = useCallback(
    (id: string, text: string) =>
      applyAndBroadcast({
        type: "edit",
        id,
        authorId: myId,
        text,
        ts: Date.now(),
      }),
    [applyAndBroadcast, myId],
  );

  const remove = useCallback(
    (id: string) =>
      applyAndBroadcast({
        type: "delete",
        id,
        authorId: myId,
        ts: Date.now(),
      }),
    [applyAndBroadcast, myId],
  );

  const setTyping = useCallback(
    (isTyping: boolean) => {
      busRef.current?.broadcast({
        type: "typing",
        authorId: myId,
        authorName: myName,
        isTyping,
      });
    },
    [myId, myName],
  );

  return {
    myId,
    myName,
    messages,
    peers,
    typingPeers: Object.values(typingPeers),
    seenByCount,
    send,
    edit,
    remove,
    setTyping,
    markRead,
  };
};
