import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { demoWorkspace, read } from "./data";
import { imageBlob, putImage } from "./media";

const user = {
  id: "10000000-0000-4000-8000-000000000001",
  email: "demo@example.test",
  app_metadata: {},
  user_metadata: { name: "Demonstração" },
};
const session = { user, access_token: "sessao-local-de-demonstracao" };
const ok = <T,>(data: T) => ({ data, error: null });
const fail = (error: unknown) => ({ data: null, error: { message: error instanceof Error ? error.message : "Operação indisponível." } });
const urls = new Map<string, string>();

async function objectUrl(key: string) {
  const current = urls.get(key);
  if (current) return current;
  const blob = await imageBlob(key);
  if (!blob) throw new Error("Imagem de teste indisponível.");
  const url = URL.createObjectURL(blob);
  urls.set(key, url);
  return url;
}

function table(name: string) {
  const run = async (start: number, end: number) => {
    if (name !== "fornecedores") return ok([]);
    try {
      const rows = read().catalog.slice(start, end + 1);
      return ok(await Promise.all(rows.map(async row => ({
        ...row,
        logo_url: row.logo_url.startsWith("supplier-images/") ? await objectUrl(row.logo_url) : row.logo_url,
        mockup_url: row.mockup_url.startsWith("supplier-images/") ? await objectUrl(row.mockup_url) : row.mockup_url,
      }))));
    } catch (error) { return fail(error); }
  };
  return { select: () => ({ order: () => ({ range: run }) }) };
}

function storage(bucket: string) {
  const key = (path: string) => `${bucket}/${path}`;
  return {
    createSignedUrl: async (path: string) => {
      try { return ok({ signedUrl: await objectUrl(key(path)) }); } catch (error) { return fail(error); }
    },
    upload: async (path: string, blob: Blob) => {
      try {
        if (blob.type !== "image/webp" || blob.size > 12 * 1024 * 1024) throw new Error("Use uma imagem WebP de até 12 MB.");
        await putImage(key(path), blob);
        return ok({ path });
      } catch (error) { return fail(error); }
    },
    exists: async (path: string) => {
      try { return ok(Boolean(await imageBlob(key(path)))); } catch (error) { return fail(error); }
    },
    download: async (path: string) => {
      try {
        const blob = await imageBlob(key(path));
        if (!blob) throw new Error("Imagem de teste indisponível.");
        return ok(blob);
      } catch (error) { return fail(error); }
    },
  };
}

// This client has no URL, fetch implementation, credentials or production fallbacks.
export const supabase = {
  auth: {
    getSession: async () => ok({ session }),
    getUser: async () => ok({ user }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
  },
  from: table,
  rpc: async (name: string, args: { action: string; payload: unknown }) => {
    try {
      if (name !== "supplier_workspace") throw new Error("Operação indisponível na demonstração.");
      return ok(await demoWorkspace(args.action, args.payload));
    } catch (error) { return fail(error); }
  },
  storage: { from: storage },
} as unknown as SupabaseClient<Database>;
