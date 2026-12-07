import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import NotFound from "@/pages/NotFound";
import type { ReactNode } from "react";

/** Authorization is checked on the server. Storage and table RLS enforce writes independently. */
export function SupplierMediaAdminGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const permission = useQuery({
    queryKey: ["supplier-media-admin-permission", user?.id],
    enabled: !loading && !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("is_admin");
      if (error) throw error;
      return data === true;
    },
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
  if (loading || (user && permission.isPending)) {
    return <p role="status" className="p-8 text-center">Carregando…</p>;
  }
  if (!user || permission.isError || permission.data !== true) return <NotFound />;
  return <div key={user.id}>{children}</div>;
}
