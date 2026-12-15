import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { demoWorkspace, privateReview, read, save } from "./data";
import { imageBlob, putImage } from "./media";

const user = {
  id: "10000000-0000-4000-8000-000000000001",
  email: "demo@example.test",
  app_metadata: {},
  user_metadata: { name: "Demonstração" },
};
const session = { user, access_token: "sessao-local-de-demonstracao" };
const ok = <T,>(data: T) => ({ data, error: null });
const fail = (error: unknown) => ({
  data: null,
  error: {
    message: error instanceof Error ? error.message : "Operação indisponível.",
    code: error instanceof Error && "code" in error && typeof error.code === "string" ? error.code : "",
  },
});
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

type MediaPatch = Partial<Record<"logo_url" | "mockup_url", string | null>>;

function table(name: string, patch?: MediaPatch) {
  const matches: ((row: Record<string, unknown>) => boolean)[] = [];
  let first = false;
  let start = 0;
  let end = Number.MAX_SAFE_INTEGER;

  async function run() {
    if (name !== "fornecedores") return ok([]);
    try {
      if (privateReview && patch) throw new Error("A cópia do catálogo é somente leitura.");
      const state = read();
      const selected = state.catalog.slice(start, end + 1);
      const result = [];
      for (const row of selected) {
        const values = {
          ...row,
          logo_url: row.logo_url.startsWith("supplier-images/") ? await objectUrl(row.logo_url) : row.logo_url,
          mockup_url: row.mockup_url.startsWith("supplier-images/") ? await objectUrl(row.mockup_url) : row.mockup_url,
        };
        if (!matches.every(match => match(values))) continue;
        if (patch) {
          for (const field of ["logo_url", "mockup_url"] as const) {
            if (!(field in patch)) continue;
            const url = patch[field];
            const path = url ? [...urls.entries()].find(([, value]) => value === url)?.[0] : "";
            if (path == null || (path && !path.startsWith("supplier-images/"))) throw new Error("Imagem fora do catálogo demonstrativo.");
            row[field] = path;
          }
        }
        result.push({ ...values, ...patch });
      }
      if (patch) save(state);
      return ok(first ? result[0] ?? null : result);
    } catch (error) { return fail(error); }
  }

  const query = {
    select: () => query,
    order: () => query,
    range: (from: number, to: number) => { start = from; end = to; return query; },
    eq: (field: string, value: unknown) => { matches.push(row => row[field] === value); return query; },
    in: (field: string, values: unknown[]) => { matches.push(row => values.includes(row[field])); return query; },
    single: () => { first = true; return query; },
    update: (values: MediaPatch) => table(name, values),
    then: <T,>(resolve: (result: Awaited<ReturnType<typeof run>>) => T) => run().then(resolve),
  };
  return query;
}

function storage(bucket: string) {
  const key = (path: string) => `${bucket}/${path}`;
  return {
    getPublicUrl: (path: string) => ({ data: { publicUrl: urls.get(key(path)) ?? "" } }),
    createSignedUrl: async (path: string) => {
      try { return ok({ signedUrl: await objectUrl(key(path)) }); } catch (error) { return fail(error); }
    },
    upload: async (path: string, blob: Blob) => {
      try {
        if (privateReview && bucket !== "supplier-draft-images") throw new Error("Somente imagens de rascunho podem ser salvas.");
        if (blob.type !== "image/webp" || blob.size > 12 * 1024 * 1024) throw new Error("Use uma imagem WebP de até 12 MB.");
        await putImage(key(path), blob);
        if (bucket === "supplier-images") await objectUrl(key(path));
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
