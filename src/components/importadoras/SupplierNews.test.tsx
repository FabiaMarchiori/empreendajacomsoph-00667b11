import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SupplierNews } from "./SupplierNews";
const state = vi.hoisted(() => ({ hasNews: true, newSuppliers: 7, newCategories: 2 }));
vi.mock("@/hooks/useNovidades", () => ({ useNovidades: () => state }));
afterEach(() => { cleanup(); state.hasNews = true; });
describe("supplier news notice", () => {
  it("uses live counts and links Home to the filtered Central", () => {
    render(<MemoryRouter><SupplierNews home /></MemoryRouter>);
    expect(screen.getByText("Mais oportunidades para o seu negócio!")).toBeInTheDocument();
    expect(screen.getByText("7 novos fornecedores")).toBeInTheDocument();
    expect(screen.getByText("2 novas categorias")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar novidades" })).toHaveAttribute("href", "/fornecedores?novos=1");
  });
  it("disappears when the recent period has no news", () => {
    state.hasNews = false;
    const { container } = render(<MemoryRouter><SupplierNews /></MemoryRouter>);
    expect(container).toBeEmptyDOMElement();
  });
});
