import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SupplierLogo } from "./SupplierLogo";
afterEach(cleanup);
describe("supplier logo fallback", () => {
  it("replaces neutral initials when a real URL is registered", () => {
    const { rerender } = render(<SupplierLogo name="Loja Teste" logo={null} />);
    expect(screen.getByText("LT")).toBeInTheDocument();
    rerender(<SupplierLogo name="Loja Teste" logo="https://example.test/logo.png" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://example.test/logo.png");
  });
  it("recovers from a broken logo when its URL changes", () => {
    const { rerender } = render(<SupplierLogo name="Loja Teste" logo="https://example.test/broken.png" />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByText("LT")).toBeInTheDocument();
    rerender(<SupplierLogo name="Loja Teste" logo="https://example.test/fixed.png" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://example.test/fixed.png");
  });
});
