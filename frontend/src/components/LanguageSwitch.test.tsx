import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../i18n";
import { LanguageSwitch } from "./LanguageSwitch";
import { MatchReport } from "./MatchReport";

const analysis = {
  match_score: 60,
  summary: "Ok.",
  strengths: [],
  gaps: ["No AWS"],
  suggested_bullets: [],
  interview_questions: [],
};

describe("LanguageSwitch", () => {
  it("switches the interface to Brazilian Portuguese", () => {
    localStorage.setItem("ai-job-copilot-lang", "en");
    render(
      <I18nProvider>
        <LanguageSwitch />
        <MatchReport analysis={analysis} />
      </I18nProvider>,
    );
    expect(screen.getByText("Gaps")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Português (Brasil)" }));

    expect(screen.getByText("Lacunas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Português (Brasil)" })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(localStorage.getItem("ai-job-copilot-lang")).toBe("pt");
  });
});
