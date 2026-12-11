import NotFound from "@/pages/NotFound";
import type { ReactNode } from "react";
import { useSupplierMediaAdminPermission } from "@/hooks/useSupplierMediaAdminPermission";

export function SupplierMediaAdminGate({ children }: { children: ReactNode }) {
  const { user, loading, permission } = useSupplierMediaAdminPermission();

  if (loading || (user && permission.isPending)) {
    return <p role="status" className="p-8 text-center">Carregando…</p>;
  }
  if (!user || (!permission.isError && permission.data !== true)) return <NotFound />;
  if (!permission.isError) return <div key={user.id}>{children}</div>;

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p role="alert">Não foi possível carregar esta página.</p>
      <button type="button" className="text-primary underline" onClick={() => void permission.refetch()}>
        Tentar novamente
      </button>
    </main>
  );
}
