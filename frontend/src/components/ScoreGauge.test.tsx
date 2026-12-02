import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScoreGauge } from "./ScoreGauge";

describe("ScoreGauge", () => {
  it("describes the score for screen readers", () => {
    render(<ScoreGauge score={75} />);
    expect(screen.getByRole("img", { name: "Match score: 75 out of 100" })).toBeInTheDocument();
  });

  it("clamps scores outside 0–100", () => {
    render(<ScoreGauge score={140} />);
    expect(screen.getByRole("img", { name: "Match score: 100 out of 100" })).toBeInTheDocument();
  });
});
