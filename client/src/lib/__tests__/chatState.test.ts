import { describe, expect, it } from "vitest";
import { initialState, reduce, orderedMessages, peerList } from "../chatState";

describe("chatState", () => {
  it("adds a chat message and peer", () => {
    const state = reduce(initialState(), {
      type: "chat",
      id: "msg-1",
      authorId: "user-1",
      authorName: "Pooja",
      text: "Hello",
      ts: 100,
    });

    expect(state.messages["msg-1"].text).toBe("Hello");
    expect(state.peers["user-1"]).toBe("Pooja");
  });

  it("allows only the author to edit a message", () => {
    const state = reduce(initialState(), {
      type: "chat",
      id: "msg-1",
      authorId: "user-1",
      authorName: "Pooja",
      text: "Hello",
      ts: 100,
    });

    const editedState = reduce(state, {
      type: "edit",
      id: "msg-1",
      authorId: "user-1",
      text: "Updated",
      ts: 200,
    });

    expect(editedState.messages["msg-1"].text).toBe("Updated");
    expect(editedState.messages["msg-1"].edited).toBe(true);

    const invalidState = reduce(editedState, {
      type: "edit",
      id: "msg-1",
      authorId: "user-2",
      text: "Wrong edit",
      ts: 300,
    });

    expect(invalidState.messages["msg-1"].text).toBe("Updated");
  });

  it("allows only the author to delete a message", () => {
    const state = reduce(initialState(), {
      type: "chat",
      id: "msg-1",
      authorId: "user-1",
      authorName: "Pooja",
      text: "Hello",
      ts: 100,
    });

    const deletedState = reduce(state, {
      type: "delete",
      id: "msg-1",
      authorId: "user-1",
      ts: 200,
    });

    expect(deletedState.messages["msg-1"].deleted).toBe(true);
    expect(deletedState.messages["msg-1"].text).toBe("");
  });

  it("handles participant join and leave", () => {
    const joinedState = reduce(initialState(), {
      type: "presence",
      authorId: "user-1",
      authorName: "Pooja",
      state: "join",
    });

    expect(joinedState.peers["user-1"]).toBe("Pooja");

    const leftState = reduce(joinedState, {
      type: "presence",
      authorId: "user-1",
      authorName: "Pooja",
      state: "leave",
    });

    expect(leftState.peers["user-1"]).toBeUndefined();
  });

  it("returns ordered messages and sorted peers", () => {
    let state = initialState();

    state = reduce(state, {
      type: "chat",
      id: "msg-2",
      authorId: "user-2",
      authorName: "Zara",
      text: "Second",
      ts: 200,
    });

    state = reduce(state, {
      type: "chat",
      id: "msg-1",
      authorId: "user-1",
      authorName: "Anna",
      text: "First",
      ts: 100,
    });

    expect(orderedMessages(state).map((msg) => msg.id)).toEqual([
      "msg-1",
      "msg-2",
    ]);

    expect(peerList(state).map((peer) => peer.name)).toEqual(["Anna", "Zara"]);
  });
});
