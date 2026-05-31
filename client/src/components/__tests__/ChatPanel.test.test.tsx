import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { ChatPanel } from "../ChatPanel";
import type { ChatMessage } from "../../lib/protocol";

vi.mock("../MessageItem", () => ({
  MessageItem: ({
    msg,
    mine,
  }: {
    msg: ChatMessage;
    mine: boolean;
    onEdit: (id: string, text: string) => void;
    onDelete: (id: string) => void;
  }) => (
    <div data-testid="message-item">
      <span>{msg.text}</span>
      <span>{mine ? "mine" : "others"}</span>
    </div>
  ),
}));

const messages: ChatMessage[] = [
  {
    id: "msg-1",
    authorId: "user-1",
    authorName: "Pooja",
    text: "Hello",
    ts: 100,
    edited: false,
    deleted: false,
  },
  {
    id: "msg-2",
    authorId: "user-2",
    authorName: "Anna",
    text: "Hi Pooja",
    ts: 200,
    edited: false,
    deleted: false,
  },
];

describe("ChatPanel", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renders all messages with correct ownership", () => {
    render(
      <ChatPanel
        messages={messages}
        myId="user-1"
        seenByCount={0}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getAllByTestId("message-item")).toHaveLength(2);
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByText("Hi Pooja")).toBeInTheDocument();

    expect(screen.getByText("mine")).toBeInTheDocument();
    expect(screen.getByText("others")).toBeInTheDocument();
  });

  it("scrolls to the latest message when message count changes", () => {
    const { rerender } = render(
      <ChatPanel
        messages={[messages[0]]}
        myId="user-1"
        seenByCount={0}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    rerender(
      <ChatPanel
        messages={messages}
        myId="user-1"
        seenByCount={0}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
    });
  });
});
