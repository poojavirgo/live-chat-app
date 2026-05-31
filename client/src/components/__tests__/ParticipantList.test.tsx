import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ParticipantList } from "../ParticipantList";

describe("ParticipantList", () => {
  it("renders participant names", () => {
    render(
      <ParticipantList
        peers={[
          { id: "1", name: "Pooja" },
          { id: "2", name: "Shraddha" },
        ]}
      />,
    );

    expect(screen.getByText("Pooja")).toBeInTheDocument();
    expect(screen.getByText("Shraddha")).toBeInTheDocument();
  });

  it("shows empty state when no participants exist", () => {
    render(<ParticipantList peers={[]} />);

    expect(screen.getByText("No one here yet")).toBeInTheDocument();
  });
});
