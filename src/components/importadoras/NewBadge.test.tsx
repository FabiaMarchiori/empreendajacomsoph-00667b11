import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NewBadge } from "./NewBadge";
afterEach(cleanup);
describe("shared novelty badge", () => {
 it("uses the global supplier variant with its original text and icon", () => {
  render(<NewBadge />);
  const badge=screen.getByText("NOVO");
  expect(badge).toHaveAttribute("data-supplier-new");
  expect(badge).toHaveClass("supplier-new-badge");
  expect(badge.querySelector("svg")).toHaveAttribute("aria-hidden","true");
 });
 it("preserves category NOVA styling and caller positioning", () => {
  render(<NewBadge label="NOVA" className="absolute top-3 right-3" />);
  const badge=screen.getByText("NOVA");
  expect(badge).not.toHaveAttribute("data-supplier-new");
  expect(badge).not.toHaveClass("supplier-new-badge");
  expect(badge).toHaveClass("top-3","right-3","from-[#00EFFF]");
 });
 it("reserves a legacy card's favorite control without changing the label", () => {
  render(<NewBadge rightInset={38} />);
  expect(screen.getByText("NOVO").style.getPropertyValue("--supplier-new-right")).toBe("38px");
 });
});
