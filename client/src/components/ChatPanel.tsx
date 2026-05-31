import { memo, useRef, useEffect } from "react";
import { Box } from "@mui/material";
import type { ChatMessage } from "../lib/protocol";
import { MessageItem } from "./MessageItem";

interface Props {
  messages: ChatMessage[];
  myId: string;
  seenByCount: number;
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

export const ChatPanel = memo(function ChatPanel({
  messages,
  myId,
  seenByCount,
  onEdit,
  onDelete,
}: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const myLastId = [...messages]
    .reverse()
    .find((m) => m.authorId === myId && !m.system)?.id;

  return (
    <Box
      role="log"
      aria-live="polite"
      sx={{
        flex: 1,
        minHeight: 0,
        px: 2.5,
        py: 1,
        overflowY: "auto",
      }}
    >
      {messages.map((m) => (
        <MessageItem
          key={m.id}
          msg={m}
          mine={m.authorId === myId}
          showReadTick={m.id === myLastId && seenByCount > 0}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <div ref={endRef} />
    </Box>
  );
});
