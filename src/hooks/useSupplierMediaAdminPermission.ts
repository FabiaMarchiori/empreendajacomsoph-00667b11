import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

/** Authorization is checked on the server. Storage and table RLS enforce writes independently. */
export function useSupplierMediaAdminPermission() {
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
  return { user, loading, permission };
}
