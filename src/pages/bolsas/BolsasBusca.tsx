import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useBolsasSuppliers } from "@/hooks/useBolsasSuppliers";
import { matchesSupplier } from "@/lib/supplierSearch";
import { useSupabaseFavorites } from "@/hooks/useSupabaseFavorites";
import { SupplierCategoryGrid, SupplierCategoryLayout } from "@/components/suppliers/SupplierCategoryLayout";
import "./bolsas-premium.css";

const slug = "bolsas-mochilas-e-malas";
const title = "Bolsas, Mochilas e Malas";
const basePath = "/fornecedores/bolsas-mochilas-malas";

export default function BolsasBusca() {
  const [search, setSearch] = useState("");
  const { toggle, isFavorite } = useSupabaseFavorites();
  const { data: allSuppliers, isLoading, error } = useBolsasSuppliers();

  const query = search.trim();
  const suppliers = allSuppliers ?? [];
  const filtered =
    query.length >= 2 || /^f?\d+$/i.test(query)
      ? suppliers.filter((supplier) => matchesSupplier(supplier, search))
      : suppliers;

  return (
    <SupplierCategoryLayout
      className="bolsas-busca"
      slug={slug}
      title={title}
      eyebrow="Buscar fornecedor"
      countLabel={`${filtered.length} ${filtered.length === 1 ? "fornecedor encontrado" : "fornecedores encontrados"}`}
      backTo={basePath}
      backLabel="Voltar para Bolsas, Mochilas e Malas"
      search={search}
      onSearchChange={setSearch}
      searchLabel="Nome da loja ou código"
      searchPlaceholder="Nome da loja ou código (ex.: F012)..."
    >
      {isLoading && (
        <div className="importadoras-nicho-state" role="status">
          <Loader2 className="h-6 w-6 text-primary animate-spin" />
          <span>Carregando fornecedores...</span>
        </div>
      )}
      {!isLoading && error && (
        <p className="importadoras-nicho-state" role="alert">
          Erro ao carregar fornecedores. Tente novamente.
        </p>
      )}
      {!isLoading && !error && filtered.length === 0 && (
        <p className="importadoras-nicho-state" role="status">
          Nenhum fornecedor encontrado{query ? ` para "${search}"` : ""}.
        </p>
      )}
      {filtered.length > 0 && (
        <SupplierCategoryGrid
          slug={slug}
          title={title}
          catalog={allSuppliers}
          suppliers={filtered}
          isFavorite={(supplier) => supplier.allIds.some(isFavorite)}
          onToggleFavorite={toggle}
          profileBasePath={basePath}
        />
      )}
    </SupplierCategoryLayout>
  );
}
