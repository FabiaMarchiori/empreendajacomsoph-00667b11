import { supabase } from "@/integrations/supabase/client";

export type SophResource = "scope" | "contacts" | "products" | "sales" | "finance" | "dashboard";

export async function sophRequest<T>(
  resource: SophResource,
  action: "GET" | "POST" | "PATCH" = "GET",
  input?: object,
  params?: Record<string, string>,
): Promise<T> {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.access_token) throw new Error("Faça login novamente no EmpreendaJá.");

  // ERP's own Edge Functions endpoint: no host dependency and no shared DB password.
  // Key is a PUBLIC publishable key (never a database or service-role credential).
  const response = await fetch("https://qdfjujkfclfoojjofgpq.supabase.co/functions/v1/soph-erp-catalog", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: "sb_publishable_w5Gn4PisjRkWoUgJdL-2AA_55C2iPwB",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ resource, action, ...(input ? { input } : {}), ...(params ?? {}) }),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const status = response.status;
    throw new Error(status === 409
      ? "O vínculo da sua conta com a empresa ainda precisa de aprovação."
      : status === 403 ? "Seu acesso ao Soph Gestão não está autorizado."
      : status === 503 ? "A conexão segura do Soph Gestão ainda não está disponível."
      : status === 401 ? "Sua sessão expirou. Entre novamente."
      : status === 422 ? "Confira os produtos, o estoque disponível e os valores informados."
      : "Não foi possível concluir a operação.");
  }
  return data as T;
}
