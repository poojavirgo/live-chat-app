import { isProtocolEvent } from "./protocol";
import type { ProtocolEvent } from "./protocol";

type Handler = (event: ProtocolEvent) => void;

export interface Bus {
  broadcast: (event: ProtocolEvent) => void;
  close: () => void;
}

export const createLocalBus = (room: string, onEvent: Handler): Bus => {
  const channel = new BroadcastChannel(`chat-${room}`);

  channel.onmessage = (e) => {
    console.log(
      "🚌 bus got raw:",
      e.data?.type,
      "valid?",
      isProtocolEvent(e.data),
    );
    if (isProtocolEvent(e.data)) onEvent(e.data);
  };

  return {
    broadcast: (event) => channel.postMessage(event),
    close: () => channel.close(),
  };
};
