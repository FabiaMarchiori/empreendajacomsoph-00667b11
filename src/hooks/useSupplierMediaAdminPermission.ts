import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { verifySupplierMediaPermission } from "@/components/admin/supplier-image-source";

/** Authorization is checked on the server. Storage and table RLS enforce writes independently. */
export function useSupplierMediaAdminPermission() {
  const { user, loading } = useAuth();
  const permission = useQuery({
    queryKey: ["supplier-media-admin-permission", user?.id],
    enabled: !loading && !!user,
    queryFn: ({ signal }) => verifySupplierMediaPermission(signal),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
  return { user, loading, permission };
}
