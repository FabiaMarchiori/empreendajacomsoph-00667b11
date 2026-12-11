import { supabase } from "@/integrations/supabase/client";
import type { ImageKind } from "./supplier-image-crop";

export async function verifySupplierMediaPermission(signal?: AbortSignal): Promise<boolean> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return false;
  const response = await fetch("/.netlify/functions/supplier-media-source", {
    method: "POST", signal, credentials: "same-origin", cache: "no-store",
    headers: { Authorization: `Bearer ${data.session.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "permission" }),
  });
  if (response.status === 401 || response.status === 403) return false;
  if (response.status !== 204) throw new Error("Não foi possível verificar a permissão.");
  return true;
}

// The server resolves the saved URL after checking is_admin. No third-party CORS proxies.
export async function loadSavedSupplierImage(id: number, kind: ImageKind, signal: AbortSignal): Promise<HTMLImageElement> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new Error("Entre novamente com a conta administrativa.");
  const response = await fetch("/.netlify/functions/supplier-media-source", {
    method: "POST", signal, credentials: "same-origin", cache: "no-store",
    headers: { Authorization: `Bearer ${data.session.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ id, kind }),
  });
  if (!response.ok) {
    const result = await response.json().catch(()=>null);
    throw new Error(result?.message || "Não foi possível abrir a imagem cadastrada. Tente novamente ou selecione uma cópia local.");
  }
  const blob = await response.blob();
  if (!['image/png','image/jpeg','image/webp'].includes(blob.type) || blob.size > 12 * 1024 * 1024) throw new Error("Use PNG, JPG ou WebP de até 12 MB.");
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image(); image.src = url; await image.decode();
    if (signal.aborted) throw new Error("Edição cancelada.");
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 30_000_000) throw new Error("Imagem muito grande ou inválida.");
    return image;
  } finally { URL.revokeObjectURL(url); }
}
