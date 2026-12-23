import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { PGlite, type Transaction } from "@electric-sql/pglite"

/** Partes do Supabase das quais as migrations dependem (papéis, auth.users e auth.uid). */
const SUPABASE_STUB = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  -- Reproduz os privilégios amplos que o Supabase concede por padrão.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  create schema auth; grant usage on schema auth to anon, authenticated, service_role;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
`

export async function createDatabase() {
  const db = new PGlite()
  await db.exec(SUPABASE_STUB)
  const dir = join(process.cwd(), "supabase/migrations")
  for (const file of readdirSync(dir).sort()) {
    await db.exec(readFileSync(join(dir, file), "utf8"))
  }
  return db
}

/** Executa como a API do Supabase faria: papel do Postgres + usuário do JWT. */
export function as<T>(db: PGlite, userId: string | null, run: (tx: Transaction) => Promise<T>) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ""])
    await tx.exec(`set local role ${userId ? "authenticated" : "anon"}`)
    return run(tx)
  })
}

export async function signUp(db: PGlite, name: string, company?: string) {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id",
    [`${name.toLowerCase()}@example.com`, { full_name: name, company_name: company }],
  )
  return rows[0]!.id
}
