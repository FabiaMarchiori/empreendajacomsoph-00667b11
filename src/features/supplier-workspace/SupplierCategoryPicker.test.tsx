import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupplierCategoryPicker } from "./SupplierCategoryPicker";

describe("SupplierCategoryPicker", () => {
  it("ordena as opções, mantém o nome oficial no payload e omite o rótulo incorreto", () => {
    const onChange = vi.fn();
    render(<SupplierCategoryPicker
      options={["Moda Praia", "MODA PRAIA", "Moda em Serrana", "BOLSAS, MOCHILAS E MALAS", "Acessórios"]}
      selected={["BOLSAS, MOCHILAS E MALAS"]} onChange={onChange}
    />);
    fireEvent.click(screen.getByText("Bolsas, Mochilas e Malas", { selector: "summary" }));
    expect(screen.getAllByRole("checkbox").map(box => box.closest("label")?.textContent)).toEqual([
      "Acessórios", "Bolsas, Mochilas e Malas", "Moda Praia",
    ]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Moda Praia" }));
    expect(onChange).toHaveBeenCalledWith(["BOLSAS, MOCHILAS E MALAS", "Moda Praia"]);
  });
});
