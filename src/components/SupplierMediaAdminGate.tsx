import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { useSupplierMediaAdminPermission } from "@/hooks/useSupplierMediaAdminPermission";

export function SupplierMediaAdminGate({ children }: { children: ReactNode }) {
  const { user, loading, permission } = useSupplierMediaAdminPermission();

  if (loading || (user && permission.isPending)) {
    return <p role="status" className="p-8 text-center">Carregando…</p>;
  }
  if (user && !permission.isError && permission.data === true) {
    return <div key={user.id}>{children}</div>;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="font-display text-2xl font-semibold">Gerenciador de Imagens</h1>
      {!user ? (
        <>
          <p>Entre com uma conta administrativa para acessar o gerenciador.</p>
          <Link to="/login" className="text-primary underline">Entrar</Link>
        </>
      ) : permission.isError ? (
        <>
          <p role="alert">Não foi possível verificar a permissão administrativa.</p>
          <button type="button" className="text-primary underline" onClick={() => void permission.refetch()}>
            Tentar novamente
          </button>
        </>
      ) : (
        <>
          <p role="alert">Acesso restrito a administradores.</p>
          <Link to="/conta" className="text-primary underline">Voltar para Conta / Plano</Link>
        </>
      )}
    </main>
  );
}
