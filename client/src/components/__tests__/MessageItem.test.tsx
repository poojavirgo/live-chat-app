import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MessageItem } from "../MessageItem";
import type { ChatMessage } from "../../lib/protocol";
import { DELETED_MESSAGE_TEXT } from "../../lib/constants";

const msg: ChatMessage = {
  id: "msg-1",
  authorId: "user-1",
  authorName: "Pooja",
  text: "Hello",
  ts: 100,
  edited: false,
  deleted: false,
};

describe("MessageItem", () => {
  it("renders message and edited label", () => {
    render(
      <MessageItem
        msg={{ ...msg, edited: true }}
        mine={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("Pooja")).toBeInTheDocument();
    expect(screen.getByText(/Hello/i)).toBeInTheDocument();
    expect(screen.getByText("(edited)")).toBeInTheDocument();
  });

  it("allows own message to be edited and deleted", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(<MessageItem msg={msg} mine onEdit={onEdit} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: /edit message/i }));
    const input = screen.getByRole("textbox");

    await user.clear(input);
    await user.type(input, "Updated");
    await user.click(screen.getByRole("button", { name: /save edit/i }));

    expect(onEdit).toHaveBeenCalledWith("msg-1", "Updated");

    await user.click(screen.getByRole("button", { name: /delete message/i }));

    expect(onDelete).toHaveBeenCalledWith("msg-1");
  });

  it("shows deleted message text", () => {
    render(
      <MessageItem
        msg={{ ...msg, deleted: true }}
        mine
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText(DELETED_MESSAGE_TEXT)).toBeInTheDocument();
  });
});
