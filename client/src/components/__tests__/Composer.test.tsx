import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Composer } from "../Composer";

describe("Composer", () => {
  it("sends trimmed message and clears input", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const onTyping = vi.fn();

    render(<Composer onSend={onSend} onTyping={onTyping} />);

    const input = screen.getByRole("textbox", { name: /message/i });

    await user.type(input, "  Hello  ");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(onSend).toHaveBeenCalledWith("Hello");
    expect(input).toHaveValue("");
  });

  it("sends message on Enter", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const onTyping = vi.fn();

    render(<Composer onSend={onSend} onTyping={onTyping} />);

    await user.type(screen.getByRole("textbox", { name: /message/i }), "Hi");
    await user.keyboard("{Enter}");

    expect(onSend).toHaveBeenCalledWith("Hi");
  });

  it("does not send whitespace-only message", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const onTyping = vi.fn();

    render(<Composer onSend={onSend} onTyping={onTyping} />);

    await user.type(screen.getByRole("textbox", { name: /message/i }), "   ");
    await user.keyboard("{Enter}");

    expect(onSend).not.toHaveBeenCalled();
  });
});
