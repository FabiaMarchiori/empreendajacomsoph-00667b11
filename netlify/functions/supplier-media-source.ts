// Only public project configuration; all reads use the caller's JWT and existing RLS.
import { projectURL, publicKey } from "../lib/supplier-media-config";
const managerEmail = "fasilva73@hotmail.com";
const limit = 12 * 1024 * 1024;
const headers = { "Cache-Control": "no-store, private", "X-Content-Type-Options": "nosniff" };
const failure = (status: number, message: string) => Response.json({ message }, { status, headers });
export function allowedMediaURL(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
    if (url.hostname === "i.imgur.com" && /^\/[a-zA-Z0-9]+\.(png|jpe?g|webp)$/i.test(url.pathname)) return url;
    if (url.origin === projectURL && url.pathname.startsWith("/storage/v1/object/public/supplier-images/") && !/%2e|%2f|%5c|\\/i.test(url.pathname)) return url;
  } catch { /* Reject malformed sources. */ }
  return null;
}
export function imageType(bytes: Uint8Array): string | null {
  if ([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)) return "image/png";
  if (bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return "image/jpeg";
  if (new TextDecoder().decode(bytes.slice(0,4))==="RIFF" && new TextDecoder().decode(bytes.slice(8,12))==="WEBP") return "image/webp";
  return null;
}
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return failure(405,"Método não permitido.");
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return failure(403,"Origem não permitida.");
  const authorization = request.headers.get("authorization") ?? "";
  if (!/^Bearer [A-Za-z0-9._-]+$/.test(authorization)) return failure(401,"Entre novamente com a conta administrativa.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return failure(415,"Formato inválido.");
  try {
    const text = await request.text();
    if (text.length > 256) return failure(400,"Solicitação inválida.");
    const { id, kind, action } = JSON.parse(text);
    const permissionOnly = action === "permission";
    if (!permissionOnly && (!Number.isSafeInteger(id) || id <= 0 || !["logo","mockup"].includes(kind))) {
      return failure(400,"Solicitação inválida.");
    }
    const authHeaders = { apikey: publicKey, Authorization: authorization, "Content-Type": "application/json" };
    const identity = await fetch(projectURL+"/auth/v1/user", { headers:authHeaders, signal:AbortSignal.timeout(10000) });
    if (identity.status === 401 || identity.status === 403) return failure(401,"Sessão inválida.");
    if (!identity.ok) return failure(503,"Não foi possível verificar a sessão.");
    const account = await identity.json();
    if (account?.email?.toLowerCase() !== managerEmail || !account.email_confirmed_at) {
      return failure(403,"Operação não autorizada.");
    }
    const permission = await fetch(projectURL+"/rest/v1/rpc/is_admin", { method:"POST", headers:authHeaders, body:"{}", signal:AbortSignal.timeout(10000) });
    if (permission.status === 401 || permission.status === 403) return failure(403,"Operação não autorizada.");
    if (!permission.ok) return failure(503,"Não foi possível verificar a permissão.");
    if (await permission.json() !== true) return failure(403,"Operação não autorizada.");
    if (permissionOnly) return new Response(null, { status:204, headers });
    const record = await fetch(projectURL+"/rest/v1/fornecedores?select=logo_url,mockup_url&id=eq."+id+"&limit=1", { headers:authHeaders, signal:AbortSignal.timeout(10000) });
    if (!record.ok) return failure(403,"Não foi possível consultar a imagem cadastrada.");
    const rows = await record.json();
    const url = allowedMediaURL(rows[0]?.[kind === "logo" ? "logo_url" : "mockup_url"]);
    if (!url) return failure(422,"Este endereço de imagem não é compatível com a edição segura.");
    // No credentials forwarded to image hosts; no redirects to arbitrary targets.
    const response = await fetch(url, { redirect:"error", signal:AbortSignal.timeout(10000), headers:{ Accept:"image/png,image/jpeg,image/webp" } });
    if (!response.ok || Number(response.headers.get("content-length")) > limit || !response.body) return failure(422,"Imagem indisponível ou acima de 12 MB.");
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.length;
      if (size > limit) { await reader.cancel(); return failure(422,"Imagem acima de 12 MB."); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk,offset); offset+=chunk.length; }
    const contentType = imageType(bytes);
    if (!contentType) return failure(422,"Use uma imagem PNG, JPG ou WebP válida.");
    return new Response(bytes, { headers:{...headers,"Content-Type":contentType} });
  } catch { return failure(422,"Não foi possível abrir a imagem. O arquivo anterior foi preservado; tente novamente ou selecione uma cópia local."); }
}
