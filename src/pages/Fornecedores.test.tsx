import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import FornecedoresPage from "./Fornecedores";

const categoryData = vi.hoisted(() => [] as { slug: string; count: number }[]);
vi.mock("@/hooks/useSupabaseCategories", () => ({
  useSupabaseCategories: () => ({ data: categoryData }),
}));

const access = vi.hoisted(() => ({ hasBolsasOnly: false, hasEcosystemAccess: false }));
vi.mock("@/hooks/usePlanAccess", () => ({ usePlanAccess: () => access }));

vi.mock("@/hooks/useNovidades", () => ({ useNovidades: () => ({ hasNews: false }) }));

function CurrentPath() {
  return <div aria-label="Rota atual">{useLocation().pathname}</div>;
}
function setup(entry = "/fornecedores") {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <FornecedoresPage />
      <CurrentPath />
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  access.hasBolsasOnly = false;
  access.hasEcosystemAccess = false;
  categoryData.length = 0;
});

function cards() {
  return screen.getAllByRole("heading", { level: 3 });
}

describe("Central de Fornecedores", () => {
  it("ignora o antigo parâmetro de novidades e preserva a Central normal", () => {
    access.hasEcosystemAccess = true;
    setup("/fornecedores?novos=1");
    expect(cards()).toHaveLength(8);
    expect(screen.getByRole("region", { name: "Categorias disponíveis" })).toBeVisible();
    expect(screen.queryByRole("region", { name: "Novos fornecedores" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Novos fornecedores" })).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Buscar fornecedores" })).toBeVisible();
  });

  it("preserva as duas categorias disponíveis e os seis anúncios de outros segmentos", () => {
    setup();
    expect(cards()).toHaveLength(8);
    expect(document.querySelectorAll('[data-status="liberado"]')).toHaveLength(
      2,
    );
    expect(document.querySelectorAll('[data-status="em_breve"]')).toHaveLength(
      6,
    );
    expect(
      within(screen.getByRole("region", { name: "Categorias disponíveis" }))
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(["Importadoras 25 de Março", "Bolsas, Mochilas e Malas"]);
  });
  it("filtra cada segmento sem criar ou liberar categorias", () => {
    setup();
    const filters: [string, number][] = [
      ["25 de Março", 1],
      ["Bolsas, Mochilas e Malas", 1],
      ["Calçados", 4],
      ["Semi-jóias", 1],
      ["Fabricantes Nacionais", 1],
      ["Todos", 8],
    ];
    for (const [name, count] of filters) {
      const button = screen.getByRole("button", { name });
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-pressed", "true");
      expect(cards()).toHaveLength(count);
    }
  });
  it("mostra somente categorias publicadas do Brás e preserva a navegação", () => {
    access.hasEcosystemAccess = true;
    categoryData.push({ slug: "moda-praia", count: 2 }, { slug: "moda-feminina", count: 1 },
      { slug: "moda-fitness", count: 0 }, { slug: "bolsas-mochilas-e-malas", count: 112 });
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Moda Brás" }));
    expect(cards().map(card => card.textContent)).toEqual(["Moda Feminina", "Moda Praia"]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "PRAIA" } });
    expect(cards()).toHaveLength(1);
    fireEvent.click(cards()[0]);
    expect(screen.getByLabelText("Rota atual")).toHaveTextContent("/fornecedores/importadoras-25/categoria/moda-praia");
  });
  it("oculta o filtro Brás quando vazio ou fora do plano exclusivo", () => {
    access.hasEcosystemAccess = true;
    const view = setup();
    expect(screen.queryByRole("button", { name: "Moda Brás" })).not.toBeInTheDocument();
    view.unmount();
    access.hasEcosystemAccess = false;
    access.hasBolsasOnly = true;
    categoryData.push({ slug: "moda-praia", count: 1 });
    setup();
    expect(screen.queryByRole("button", { name: "Moda Brás" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Moda Praia" })).not.toBeInTheDocument();
  });
  it("exibe resultado vazio e permite limpar a busca", () => {
    setup();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "inexistente-teste" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nenhuma importadora encontrada",
    );
    expect(screen.queryAllByRole("heading", { level: 3 })).toHaveLength(0);
    fireEvent.click(
      within(screen.getByRole("status")).getByRole("button", {
        name: "Limpar busca",
      }),
    );
    expect(cards()).toHaveLength(8);
  });
  it.each([
    ["Importadoras 25 de Março", "/fornecedores/importadoras-25"],
    ["Bolsas, Mochilas e Malas", "/fornecedores/bolsas-mochilas-malas"],
  ])("preserva o destino de %s", (title, path) => {
    setup();
    fireEvent.click(screen.getByRole("heading", { level: 3, name: title }));
    expect(screen.getByLabelText("Rota atual")).toHaveTextContent(path);
  });
  it("preserva o bloqueio de Importadoras para o plano somente Bolsas", () => {
    access.hasBolsasOnly = true;
    setup();
    const title = screen.getByRole("heading", {
      name: "Importadoras 25 de Março",
    });
    const card = title.closest("[data-status]")!;
    expect(card).toHaveAttribute("data-status", "upgrade");
    expect(
      within(card.parentElement as HTMLElement).getByRole("button", {
        name: "Importadoras 25 de Março — Fazer upgrade",
      }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('[data-status="liberado"]')).toHaveLength(
      1,
    );
    fireEvent.click(title);
    expect(screen.getByLabelText("Rota atual")).toHaveTextContent(
      "/fornecedores/importadoras-25",
    );
  });
  it("mantém o modal existente de Avise-me e não navega para categorias futuras", () => {
    setup();
    fireEvent.keyDown(
      screen.getByRole("button", {
        name: "Nova Serrana — Em breve, Avise-me",
      }),
      { key: "Enter" },
    );
    expect(
      screen.getByRole("dialog", { name: "Nova Serrana" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Rota atual")).toHaveTextContent(
      /^\/fornecedores$/,
    );
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
