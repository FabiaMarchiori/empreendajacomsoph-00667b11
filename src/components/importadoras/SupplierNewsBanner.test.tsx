import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SupplierNewsBanner } from "./SupplierNewsBanner";

const news = vi.hoisted(() => ({ hasNews: true, newSuppliers: 7, newCategories: 2 }));
vi.mock("@/hooks/useNovidades", () => ({ useNovidades: () => news }));
afterEach(() => { cleanup(); Object.assign(news, { hasNews: true, newSuppliers: 7, newCategories: 2 }); });

describe("approved supplier-news flow", () => {
  it("keeps Home compact and opens the normal Central without a filter", () => {
    render(<MemoryRouter><SupplierNewsBanner home /></MemoryRouter>);
    expect(screen.getByText("NOVIDADES")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Novos fornecedores e categorias no ar!" })).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar novidades" })).toHaveAttribute("href", "/fornecedores");
    expect(screen.queryByText(/Nossa Central de Fornecedores cresceu/)).not.toBeInTheDocument();
  });
  it("links Central directly to the existing category route", () => {
    render(<MemoryRouter><SupplierNewsBanner /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Novidades na Central de Fornecedores" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver categorias" })).toHaveAttribute("href", "/fornecedores/importadoras-25/categorias");
  });
  it("uses the supplied Central art without changing the default Home artwork", () => {
    const { container } = render(<MemoryRouter><SupplierNewsBanner artworkSrc="/approved-cart.webp" /><SupplierNewsBanner home /></MemoryRouter>);
    const pictures = container.querySelectorAll("picture");
    expect(pictures[0].querySelector("img")).toHaveAttribute("src", "/approved-cart.webp");
    expect(pictures[0].querySelector("img")).not.toHaveAttribute("srcset");
    expect(pictures[0].querySelector("source")).toBeNull();
    expect(pictures[1].querySelector("source")).not.toBeNull();
    expect(pictures[1].querySelector("img")?.getAttribute("src")).toContain("home-desktop");
  });
  it("updates its counts from the hook without fixed figures", () => {
    const { rerender } = render(<MemoryRouter><SupplierNewsBanner /></MemoryRouter>);
    Object.assign(news, { newSuppliers: 1, newCategories: 0 });
    rerender(<MemoryRouter><SupplierNewsBanner /></MemoryRouter>);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText(/novo fornecedor$/)).toBeInTheDocument();
    expect(screen.queryByText("7")).not.toBeInTheDocument();
  });
  it("hides both variants after all news expires", () => {
    news.hasNews = false;
    const { container } = render(<MemoryRouter><SupplierNewsBanner home /><SupplierNewsBanner /></MemoryRouter>);
    expect(container).toBeEmptyDOMElement();
  });
});
