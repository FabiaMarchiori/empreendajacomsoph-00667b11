import { type ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

type GateStatus = "loading" | "approved" | "required" | "error";

/**
 * Applies only to authenticated users. The database decides whether the account
 * predates rollout or has a valid server-side receipt; no user_metadata trust.
 */
export function LegalRegistrationGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [status, setStatus] = useState<GateStatus>("loading");

  useEffect(() => {
    let active = true;
    if (loading) return;
    if (!user) { setStatus("approved"); return; }
    setStatus("loading");
    void supabase.rpc("registration_legal_status" as never).then(({ data, error }) => {
      if (!active) return;
      setStatus(error ? "error" : data === true ? "approved" : "required");
    });
    return () => { active = false; };
  }, [user?.id, loading, location.pathname]);

  if (loading || (user && status === "loading")) {
    return <main role="status" className="min-h-screen grid place-items-center bg-[#041329] text-white">
      Verificando registro jurídico da conta…
    </main>;
  }
  if (user && status === "required" && location.pathname !== "/cadastro/confirmacao") {
    return <Navigate to="/cadastro/confirmacao" replace />;
  }
  if (user && status === "error") {
    return <main role="alert" className="min-h-screen grid place-items-center bg-[#041329] p-6 text-center text-white">
      Não foi possível verificar as declarações de cadastro. Nenhum acesso foi alterado. Tente novamente em instantes.
    </main>;
  }
  return <>{children}</>;
}
