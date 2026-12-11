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

export function BolsasCatalogo({ mode }: { mode: "lista" | "busca" }) {
  const isList = mode === "lista";
  const [search, setSearch] = useState("");
  const { toggle, isFavorite } = useSupabaseFavorites();
  const { data: allSuppliers, isLoading, error } = useBolsasSuppliers();

  const query = search.trim();
  const suppliers = allSuppliers ?? [];
  const filtered =
    isList || query.length >= 2 || /^f?\d+$/i.test(query)
      ? suppliers.filter((supplier) => matchesSupplier(supplier, search))
      : suppliers;

  return (
    <SupplierCategoryLayout
      className="bolsas-catalogo"
      slug={slug}
      title={title}
      eyebrow={isList ? "Todos os fornecedores" : "Buscar fornecedor"}
      countLabel={
        isList
          ? `${filtered.length} ${filtered.length === 1 ? "fornecedor" : "fornecedores"}`
          : `${filtered.length} ${filtered.length === 1 ? "fornecedor encontrado" : "fornecedores encontrados"}`
      }
      backTo={basePath}
      backLabel="Voltar para Bolsas, Mochilas e Malas"
      search={search}
      onSearchChange={setSearch}
      searchLabel={isList ? "Buscar fornecedor" : "Nome da loja ou código"}
      searchPlaceholder={isList ? "Buscar fornecedor..." : "Nome da loja ou código (ex.: F012)..."}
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
          Nenhum fornecedor encontrado{!isList && query ? ` para "${search}"` : ""}.
        </p>
      )}
      {(!isList || !isLoading) && filtered.length > 0 && (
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
