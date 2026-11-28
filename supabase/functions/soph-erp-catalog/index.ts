/**
 * Soph Gestão 2.0: ERP-project-local Edge API (no cross-project database password).
 * Runs in the ERP Supabase project, using the platform's server-side DB URL.
 * Every SQL operation first SET LOCAL ROLE to a least-privilege, RLS-protected role.
 * App Auth tokens are verified against the *separate* EmpreendaJá Auth instance.
 * Never ship SUPABASE_DB_URL or a service/admin secret to the browser.
 */
import { createClient } from "npm:@supabase/supabase-js@2.101.1";
import { Buffer } from "node:buffer";
import { Pool, type PoolClient } from "npm:pg@8.16.3";
import { createErpCatalogBackend } from "../../../src/features/soph-gestao/server/erp-catalog-backend.ts";
import { createErpCatalogDataAdapter, type ErpCatalogScope } from "../../../src/features/soph-gestao/server/erp-catalog-data.ts";
import type { ErpDataAdapter, ErpIdentity } from "../../../src/features/soph-gestao/server/erp-data.ts";
import { authorizeErpOperation, type VerifiedSession } from "../../../src/features/soph-gestao/server/erp-backend.ts";
import { createSalesFinanceBackend } from "../../../src/features/soph-gestao/server/erp-sales-finance.ts";
import { loadDashboard, validDashboardMonth } from "../../../src/features/soph-gestao/server/erp-dashboard.ts";
import { createInventoryBackend } from "../../../src/features/soph-gestao/server/erp-inventory.ts";

const APP_URL = "https://ospnuclymrxjoqwyolfn.supabase.co";
const ISSUER = APP_URL + "/auth/v1";
const AUDIENCE = "authenticated";
// Public legacy anon key of the EmpreendaJá Auth project; not an admin credential.
const APP_PUBLIC_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zcG51Y2x5bXJ4am9xd3lvbGZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQyMjA4MTYsImV4cCI6MjA1OTc5NjgxNn0.oKyrWC5sdoA9Cyrl5fZDz9eWGqrN3ORqNdPMQHJJjkQ";
const ERP_PROJECT = "qdfjujkfclfoojjofgpq";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const corsHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "OPTIONS, POST",
};

function reply(statusCode: number, value: unknown): Response {
  return new Response(JSON.stringify(value), { status: statusCode, headers: corsHeaders });
}
function tokenFrom(req: Request): string | null {
  const authorization = req.headers.get("authorization") ?? "";
  return /^Bearer +([^\s,]+)$/i.exec(authorization)?.[1] ?? null;
}
function claimsForVerifiedToken(token: string, userId: string): VerifiedSession | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    if (payload.iss !== ISSUER || payload.role !== "authenticated" || payload.sub !== userId
      || !(payload.aud === AUDIENCE || (Array.isArray(payload.aud) && payload.aud.includes(AUDIENCE)))
      || !Number.isSafeInteger(payload.exp) || payload.exp * 1000 <= Date.now()) return null;
    // Claims are considered only AFTER Supabase Auth has authenticated this exact token.
    return { userId, issuer: ISSUER, audience: AUDIENCE, expiresAtMs: payload.exp * 1000 };
  } catch { return null; }
}
function validateDatabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") return false;
    const direct = parsed.hostname === `db.${ERP_PROJECT}.supabase.co` && parsed.username === "postgres";
    const pooled = parsed.hostname.endsWith(".pooler.supabase.com")
      && parsed.username === `postgres.${ERP_PROJECT}`;
    return parsed.pathname === "/postgres" && (direct || pooled);
  } catch { return false; }
}

let pool: Pool | null = null;
function getPool(): Pool {
  // The managed ERP Edge runtime injects its OWN project's database connection.
  const url = Deno.env.get("SUPABASE_DB_URL");
  if (!url || !validateDatabaseUrl(url)) throw new Error("ERP platform DB connection unavailable");
  if (!pool) pool = new Pool({
    connectionString: url, max: 2, idleTimeoutMillis: 8000,
    connectionTimeoutMillis: 4000, ssl: { rejectUnauthorized: true },
    application_name: "soph-gestao-2-tenant-api",
  });
  return pool;
}

type SqlRole = "soph_catalogo_discovery" | "soph_catalogo_backend";
async function transaction<T>(role: SqlRole, run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    // The privileged pool login is *never* used for application data SQL.
    // Both role names are static and cannot be selected by a client.
    await client.query(role === "soph_catalogo_discovery"
      ? "set local role soph_catalogo_discovery" : "set local role soph_catalogo_backend");
    const who = await client.query<{ current_user: string }>("select current_user");
    if (who.rows[0]?.current_user !== role) throw new Error("RLS role transition failed");
    await client.query("set local statement_timeout = '5000ms'");
    await client.query("set local idle_in_transaction_session_timeout = '7000ms'");
    const result = await run(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function setContext(client: PoolClient, identity: ErpIdentity, companyId: string) {
  await client.query(
    "select set_config('soph.issuer',$1,true), set_config('soph.subject',$2,true), set_config('soph.company',$3,true)",
    [identity.issuer, identity.userId, companyId],
  );
}
async function resolveCompany(identity: ErpIdentity): Promise<string | null> {
  return transaction("soph_catalogo_discovery", async (client) => {
    await setContext(client, identity, "00000000-0000-0000-0000-000000000000");
    const result = await client.query<{ empresa_id: string }>(
      "select empresa_id from soph_catalogo_privado.vinculos where issuer=$1 and subject=$2::uuid limit 2",
      [identity.issuer, identity.userId],
    );
    return result.rows.length === 1 ? result.rows[0].empresa_id : null;
  });
}
function dataAdapter(): ErpDataAdapter<ErpCatalogScope> {
  return {
    async withCompanyScope<T>(identity: ErpIdentity, companyId: string, operation: (reader: ErpCatalogScope) => Promise<T>): Promise<T> {
      return transaction("soph_catalogo_backend", async (client) => {
        await setContext(client, identity, companyId);
        const reader: ErpCatalogScope = {
          async findOwnership() {
            const data = await client.query<{ companyId: string; ownerUserId: string }>(
              `select empresa_id as "companyId", subject::text as "ownerUserId"
                 from soph_catalogo_privado.vinculos where empresa_id=$1::uuid limit 1`, [companyId]);
            const link = data.rows[0];
            return link ? { ...link, active: true } : null;
          },
          async readCompany() {
            const data = await client.query<{ id: string; name: string }>(
              `select id, nome as name from public.empresas where id=$1::uuid`, [companyId]);
            return data.rows[0] ?? null;
          },
          async query<Row>(sql: string, parameters: readonly (string | null)[]) {
            const result = await client.query(sql, [...parameters]);
            return { rows: result.rows as Row[] };
          },
        };
        return operation(reader);
      });
    },
  };
}
export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, {status:204,headers:corsHeaders});
  if (req.method !== "POST") return reply(405, {error:"METHOD_NOT_ALLOWED"});
  const token = tokenFrom(req);
  if (!token) return reply(401, { error: "UNAUTHORIZED" });
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 32768) return reply(413, {error:"BODY_TOO_LARGE"});
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply(400,{error:"INVALID_BODY"});
    body = parsed;
  } catch { return reply(400,{error:"INVALID_BODY"}); }
  const resource = body.resource;
  const action = body.action;
  if (resource !== "scope" && resource !== "contacts" && resource !== "products" && resource !== "sales" && resource !== "finance" && resource !== "dashboard" && resource !== "purchases" && resource !== "stock") return reply(400,{error:"INVALID_RESOURCE"});
  if (!["GET","POST","PATCH"].includes(String(action))) return reply(400,{error:"INVALID_ACTION"});
  if ((resource === "scope" || resource === "dashboard") && action !== "GET") return reply(405,{error:"METHOD_NOT_ALLOWED"});

  if (!Deno.env.get("SUPABASE_DB_URL")) return reply(503, { error: "ERP_DB_NOT_AVAILABLE" });
  try {
    const app = createClient(APP_URL, APP_PUBLIC_KEY, { auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } } });
    // Never authorize from browser session claims alone: validate with the issuer.
    const { data: { user }, error: userError } = await app.auth.getUser(token);
    if (userError || !user?.id || !user.email_confirmed_at) return reply(401, { error: "UNAUTHORIZED" });
    const verified = claimsForVerifiedToken(token, user.id);
    if (!verified || !uuid.test(verified.userId)) return reply(401, { error: "UNAUTHORIZED" });
    // The canonical, server-side ERP entitlement is checked afresh on every request.
    const { data: hasAccess, error: benefitError } = await app.rpc("has_erp_access", { check_user_id: verified.userId });
    if (benefitError) return reply(503, { error: "BENEFIT_UNAVAILABLE" });
    if (hasAccess !== true) return reply(403, { error: "ERP_ACCESS_DENIED" });

    const identity = { issuer: verified.issuer, userId: verified.userId };
    const companyId = await resolveCompany(identity);
    if (!companyId) return reply(409, { error: "COMPANY_LINK_PENDING_OR_AMBIGUOUS" });
    if (resource === "scope") {
      if (action !== "GET") return reply(405, { error: "METHOD_NOT_ALLOWED" });
      const company = await dataAdapter().withCompanyScope(identity, companyId, (reader) => reader.readCompany());
      return company ? reply(200, { company }) : reply(403, { error: "COMPANY_ACCESS_DENIED" });
    }

    const dependencies = {
      issuer: ISSUER, audience: AUDIENCE, nowMs: Date.now,
      verifySession: async (candidate: string) => candidate === token ? verified : null,
      findBenefit: async (candidate: ErpIdentity) => candidate.userId === verified.userId
        ? { userId: verified.userId, product: "soph-gestao-2", startsAtMs: 0,
            expiresAtMs: Math.min(verified.expiresAtMs, Date.now() + 5000), revokedAtMs: null }
        : null,
      data: createErpCatalogDataAdapter(dataAdapter()),
    };
    if (resource === "purchases" || resource === "stock") {
      const operations = createInventoryBackend();
      const run = authorizeErpOperation({ ...dependencies, data: dataAdapter() });
      const request = { authorization: `Bearer ${token}`, companyId };
      if (action === "GET") {
        if (resource === "purchases") {
          const result = await run(request, "read", reader =>
            operations.purchasesList(reader, companyId, typeof body.after === "string" ? body.after : undefined));
          return reply(result.status, result);
        }
        const result = await run(request, "read", reader =>
          operations.movementsList(reader, companyId, typeof body.after === "string" ? body.after : undefined));
        return reply(result.status, result);
      }
      if (action !== "POST") return reply(405, {error:"METHOD_NOT_ALLOWED"});
      if (!body.input || typeof body.input !== "object" || Array.isArray(body.input)) {
        return reply(400, {error:"INVALID_INPUT"});
      }
      if (resource === "purchases") {
        const result = await run(request, "write", reader =>
          operations.purchase(reader, companyId, body.input));
        return reply(result.status, result);
      }
      const result = await run(request, "write", reader =>
        operations.adjust(reader, companyId, body.input));
      return reply(result.status, result);
    }
    if (resource === "dashboard") {
      const period = body.period;
      if (!validDashboardMonth(period)) {
        return reply(400, {error:"INVALID_PERIOD"});
      }
      const run = authorizeErpOperation({ ...dependencies, data: dataAdapter() });
      const result = await run(
        {authorization: `Bearer ${token}`, companyId},
        "read",
        async reader => loadDashboard(reader, companyId, period),
      );
      return reply(result.status, result);
    }
    if (resource === "sales" || resource === "finance") {
      const operations = createSalesFinanceBackend();
      const run = authorizeErpOperation({ ...dependencies, data: dataAdapter() });
      const request = { authorization: `Bearer ${token}`, companyId };
      if (action === "GET") {
        const result = await run(request, "read", async reader =>
          resource === "sales"
            ? operations.salesList(reader, companyId, typeof body.after === "string" ? body.after : undefined)
            : operations.financeList(reader, companyId, typeof body.after === "string" ? body.after : undefined));
        return reply(result.status, result);
      }
      if (action === "POST") {
        if (!body.input || typeof body.input !== "object" || Array.isArray(body.input)) return reply(400, {error:"INVALID_INPUT"});
        const result = await run(request, "write", async reader =>
          resource === "sales"
            ? operations.salesCreate(reader, companyId, body.input)
            : operations.financeCreate(reader, companyId, body.input));
        return reply(result.status, result);
      }
      if (resource !== "finance") return reply(405, {error:"METHOD_NOT_ALLOWED"});
      const result = await run(request, "write", async reader =>
        operations.financeSettle(reader, companyId, body.id));
      return reply(result.status, result);
    }
    const catalog = createErpCatalogBackend(dependencies);
    const endpoint = resource === "contacts" ? catalog.contacts : catalog.products;
    const request = { authorization: `Bearer ${token}`, companyId };
    let result;
    if (action === "GET") {
      result = await endpoint.list({ ...request, after: typeof body.after === "string" ? body.after : undefined });
    } else {
      const input = body.input;
      if (!input || typeof input !== "object" || Array.isArray(input)) return reply(400, { error: "INVALID_INPUT" });
      if (action === "POST") {
        result = await endpoint.create({ ...request, input });
      } else {
        const id = body.id;
        if (typeof id !== "string" || !uuid.test(id)) return reply(400, { error: "INVALID_ID" });
        result = await endpoint.update({ ...request, id: id as string, input });
      }
    }
    return reply(result.status, result);
  } catch {
    // Do not leak SQL, credentials, or other tenants' metadata.
    return reply(503, { error: "CATALOG_UNAVAILABLE" });
  }
}

Deno.serve(handler);
