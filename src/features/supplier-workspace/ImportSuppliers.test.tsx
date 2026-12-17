import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImportSuppliers } from "./ImportSuppliers";
import { readSupplierFile } from "./files";

vi.mock("./files", () => ({ readSupplierFile: vi.fn() }));

describe("ImportSuppliers", () => {
  it("shows page-based percentages and reads selected files in order", async () => {
    const first = new File(["%PDF-"], "Praia.pdf");
    const second = new File(["%PDF-"], "Fitness.pdf");
    type Parsed = Awaited<ReturnType<typeof readSupplierFile>>;
    let finishFirst: (value: Parsed) => void;
    const pending = new Promise<Parsed>(resolve => { finishFirst = resolve; });
    vi.mocked(readSupplierFile).mockReset()
      .mockImplementationOnce((_file, progress) => { progress(1, 4); return pending; })
      .mockImplementationOnce(async (_file, progress) => {
        progress(1, 1);
        return { contacts: [], pages: 1, note: "" };
      });
    render(<ImportSuppliers categories={["Bolsas"]} catalog={new Set()} drafts={[]} onImport={vi.fn()} busy={false}/>);
    fireEvent.change(screen.getByLabelText("Arquivos para importar"), { target: { files: [first, second] } });

    expect(await screen.findByText("Lendo páginas 1/4 · 25%")).toBeVisible();
    expect(screen.getByRole("progressbar", { name: "Leitura de Praia.pdf" })).toHaveValue(25);
    expect(screen.getByText("Aguardando leitura")).toBeVisible();
    expect(readSupplierFile).toHaveBeenCalledTimes(1);

    finishFirst({ contacts: [], pages: 4, note: "" });
    await waitFor(() => expect(screen.getByRole("progressbar", { name: "Leitura de Fitness.pdf" })).toHaveValue(100));
    expect(readSupplierFile).toHaveBeenNthCalledWith(2, second, expect.any(Function));
  });

  it("keeps the selected filename and counts separate from category readiness", async () => {
    const first = { Instagram_url: "https://www.instagram.com/loja_um/", location: "Página 1" };
    const second = { Instagram_url: "https://www.instagram.com/loja_dois/", location: "Página 2" };
    vi.mocked(readSupplierFile).mockReset().mockResolvedValue({
      contacts: [first, second, { ...first, location: "Página 3" }], pages: 3, note: "",
    });
    const onImport = vi.fn().mockResolvedValue(true);
    render(<ImportSuppliers categories={["Bolsas", "Moda Infantil"]} catalog={new Set()} drafts={[]} onImport={onImport} busy={false}/>);
    const file = new File(["%PDF-"], "Arquivo escolhido.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText("Arquivos para importar"), { target: { files: [file] } });

    expect(await screen.findByText("2 encontrados · 2 selecionados")).toBeVisible();
    expect(screen.getByRole("heading", { name: file.name })).toBeVisible();
    expect(readSupplierFile).toHaveBeenCalledWith(file, expect.any(Function));
    const confirm = screen.getByRole("button", { name: "Confirmar importação" });
    expect(confirm).toBeDisabled();
    fireEvent.click(screen.getByText("Selecione as categorias", { exact: true }));
    fireEvent.click(screen.getByLabelText("Moda Infantil", { exact: true }));
    fireEvent.click(screen.getByLabelText("Bolsas", { exact: true }));
    expect(confirm).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Desmarcar todos" }));
    expect(screen.getByText("2 encontrados · 0 selecionados")).toBeVisible();
    expect(confirm).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Selecionar todos" }));
    fireEvent.click(confirm);
    await waitFor(() => expect(onImport).toHaveBeenCalledWith([first, second].map(contact => ({
      ...contact, categoria: "Moda Infantil", categorias_adicionais: ["Bolsas"], source: file.name, source_location: contact.location, source_batch: expect.any(String),
    }))));
    await waitFor(() => expect(screen.queryByRole("heading", { name: file.name })).not.toBeInTheDocument());
  });
});
