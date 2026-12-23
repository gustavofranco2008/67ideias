import type { PGlite } from "@electric-sql/pglite"
import { beforeAll, describe, expect, it } from "vitest"
import { as, createDatabase, signUp } from "./database"

let db: PGlite
let orgA: string, orgB: string
let customerA: string, customerB: string, dealB: string
const u: Record<"ownerA" | "adminA" | "managerA" | "sellerA" | "seller2A" | "ownerB", string> = {} as never

const TENANT_TABLES = [
  "organization_members", "customers", "leads", "pipelines", "pipeline_stages", "deals", "activities",
  "notes", "ai_conversations", "ai_messages", "subscriptions", "usage_records", "audit_logs",
]

async function orgOf(userId: string) {
  const { rows } = await db.query<{ organization_id: string }>(
    "select organization_id from organization_members where user_id = $1", [userId])
  return rows[0]!.organization_id
}

/** Popula todas as tabelas de uma organização, para que "0 linhas" nunca seja um falso positivo. */
async function populate(org: string, owner: string) {
  const { rows } = await db.query<{ customer: string; deal: string }>(`
    with c as (insert into customers (organization_id, name, owner_id) values ($1, 'Cliente', $2) returning id),
    l as (insert into leads (organization_id, name, owner_id) values ($1, 'Lead', $2)),
    d as (insert into deals (organization_id, pipeline_id, stage_id, title, value, owner_id)
      select $1, pipeline_id, id, 'Negócio', 1000.10, $2 from pipeline_stages
      where organization_id = $1 and position = 0 returning id),
    a as (insert into activities (organization_id, title, owner_id) values ($1, 'Ligar', $2)),
    v as (insert into ai_conversations (organization_id, user_id) values ($1, $2)),
    r as (insert into usage_records (organization_id, metric, quantity) values ($1, 'teste', 1))
    select c.id as customer, d.id as deal from c, d`, [org, owner])
  const row = rows[0]!
  await db.query("insert into notes (organization_id, content, customer_id, created_by) values ($1, 'Nota', $2, $3)",
    [org, row.customer, owner])
  await db.query(`insert into ai_messages (organization_id, conversation_id, role, content)
    select organization_id, id, 'assistant', 'Olá' from ai_conversations where organization_id = $1`, [org])
  return row
}

beforeAll(async () => {
  db = await createDatabase()
  u.ownerA = await signUp(db, "OwnerA", "Empresa A")
  u.ownerB = await signUp(db, "OwnerB", "Empresa B")
  orgA = await orgOf(u.ownerA)
  orgB = await orgOf(u.ownerB)
  for (const [key, role] of [["adminA", "admin"], ["managerA", "manager"], ["sellerA", "seller"], ["seller2A", "seller"]] as const) {
    u[key] = await signUp(db, key)
    await db.query("insert into organization_members (organization_id, user_id, role) values ($1, $2, $3)", [orgA, u[key], role])
  }
  customerA = (await populate(orgA, u.ownerA)).customer
  ;({ customer: customerB, deal: dealB } = await populate(orgB, u.ownerB))
})

describe("cadastro", () => {
  it("cria perfil, organização, owner, assinatura e funil padrão", async () => {
    const id = await signUp(db, "Nova", "  Nova Empresa  ")
    const org = await orgOf(id)
    const { rows } = await db.query(`select o.name, m.role, s.status, p.full_name,
      (select count(*)::int from pipeline_stages where organization_id = o.id) as stages
      from organizations o join organization_members m on m.organization_id = o.id
      join subscriptions s on s.organization_id = o.id join profiles p on p.id = m.user_id where o.id = $1`, [org])
    expect(rows).toEqual([{ name: "Nova Empresa", role: "owner", status: "trialing", full_name: "Nova", stages: 4 }])
  })

  it("sem empresa, cria só o perfil; create_organization funciona uma única vez", async () => {
    const id = await signUp(db, "Avulso")
    const create = () => as(db, id, (tx) => tx.query("select create_organization('Minha Empresa')"))
    await create()
    expect(await orgOf(id)).toBeTruthy()
    await expect(create()).rejects.toThrow(/já participa/)
  })

  it("anônimo não cria organização", async () => {
    await expect(as(db, null, (tx) => tx.query("select create_organization('X Ltda')"))).rejects.toThrow(/permission denied/)
  })
})

describe("isolamento entre empresas", () => {
  it("RLS está ativa em todas as tabelas públicas", async () => {
    const { rows } = await db.query<{ relname: string; relrowsecurity: boolean }>(
      "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'")
    expect(rows).toHaveLength(15)
    expect(rows.filter((r) => !r.relrowsecurity)).toEqual([])
  })

  it.each(TENANT_TABLES)("%s: owner lê só a própria empresa; anônimo não lê nada", async (table) => {
    const { rows } = await as(db, u.ownerA, (tx) =>
      tx.query<{ organization_id: string }>(`select distinct organization_id from ${table}`))
    expect(rows).toEqual([{ organization_id: orgA }])
    await expect(as(db, null, (tx) => tx.query(`select 1 from ${table}`))).rejects.toThrow(/permission denied/)
  })

  it("não expõe a organização nem perfis de outra empresa", async () => {
    await as(db, u.ownerA, async (tx) => {
      expect((await tx.query("select 1 from organizations where id = $1", [orgB])).rows).toEqual([])
      expect((await tx.query("select 1 from profiles where id = $1", [u.ownerB])).rows).toEqual([])
      expect((await tx.query("select 1 from profiles where id = $1", [u.sellerA])).rows).toHaveLength(1)
    })
  })

  it("não edita nem exclui registro alheio pelo ID", async () => {
    await as(db, u.ownerA, async (tx) => {
      expect((await tx.query("update customers set name = 'x' where id = $1", [customerB])).affectedRows).toBe(0)
      expect((await tx.query("delete from deals where id = $1", [dealB])).affectedRows).toBe(0)
      expect((await tx.query("delete from organizations where id = $1", [orgB])).affectedRows).toBe(0)
    })
  })

  it("não insere em outra empresa", async () => {
    await expect(as(db, u.ownerA, (tx) =>
      tx.query("insert into customers (organization_id, name) values ($1, 'x')", [orgB]))).rejects.toThrow(/row-level security/)
  })

  it("não vincula registro próprio a dado de outra empresa", async () => {
    await expect(as(db, u.ownerA, (tx) => tx.query(
      "insert into activities (organization_id, title, customer_id) values ($1, 'x', $2)", [orgA, customerB]))).rejects.toThrow(/foreign key/)
    await expect(as(db, u.ownerA, (tx) => tx.query(
      "update customers set owner_id = $1 where id = $2", [u.ownerB, customerA]))).rejects.toThrow(/foreign key/)
  })

  it("não move registro de organização, mesmo participando das duas", async () => {
    const id = await signUp(db, "Dupla", "Empresa C")
    const orgC = await orgOf(id)
    await db.query("insert into organization_members (organization_id, user_id, role) values ($1, $2, 'admin')", [orgA, id])
    await expect(as(db, id, (tx) =>
      tx.query("update customers set organization_id = $1, owner_id = null where id = $2", [orgC, customerA]))).rejects.toThrow(/não pode ser alterada/)
  })

  it("indicadores não vazam dados de outra empresa", async () => {
    const { rows } = await as(db, u.ownerA, (tx) => tx.query("select * from dashboard_metrics($1)", [orgB]))
    expect(rows[0]).toMatchObject({ customers_count: 0, open_deals_count: 0, open_deals_value: "0" })
  })
})

describe("permissões por função", () => {
  it("ninguém se adiciona ou adiciona terceiros a uma organização pela API", async () => {
    await expect(as(db, u.ownerA, (tx) => tx.query(
      "insert into organization_members (organization_id, user_id, role) values ($1, $2, 'owner')", [orgB, u.ownerA]))).rejects.toThrow(/permission denied/)
  })

  it("seller não altera papéis; admin não cria nem rebaixa owner", async () => {
    const setRole = (actor: string, target: string, role: string) => as(db, actor, (tx) =>
      tx.query("update organization_members set role = $1 where user_id = $2 and organization_id = $3", [role, target, orgA]))
    expect((await setRole(u.sellerA, u.sellerA, "owner")).affectedRows).toBe(0)
    expect((await setRole(u.managerA, u.managerA, "admin")).affectedRows).toBe(0)
    expect((await setRole(u.adminA, u.ownerA, "seller")).affectedRows).toBe(0)
    await expect(setRole(u.adminA, u.adminA, "owner")).rejects.toThrow(/row-level security/)
    expect((await setRole(u.adminA, u.seller2A, "seller")).affectedRows).toBe(1)
  })

  it("o último owner não pode sair nem ser rebaixado", async () => {
    await expect(as(db, u.ownerA, (tx) =>
      tx.query("delete from organization_members where user_id = $1", [u.ownerA]))).rejects.toThrow(/ao menos um proprietário/)
    await expect(as(db, u.ownerA, (tx) => tx.query(
      "update organization_members set role = 'admin' where user_id = $1", [u.ownerA]))).rejects.toThrow(/ao menos um proprietário/)
  })

  it("só owner e admin renomeiam a organização", async () => {
    const rename = (id: string) => as(db, id, (tx) => tx.query("update organizations set name = 'Empresa A' where id = $1", [orgA]))
    expect((await rename(u.sellerA)).affectedRows).toBe(0)
    expect((await rename(u.managerA)).affectedRows).toBe(0)
    expect((await rename(u.adminA)).affectedRows).toBe(1)
  })

  it("seller escreve apenas nos próprios registros e não exclui clientes", async () => {
    const { rows: [mine] } = await as(db, u.sellerA, (tx) => tx.query<{ id: string }>(
      "insert into customers (organization_id, name) values ($1, 'Meu') returning id", [orgA]))
    const edit = (actor: string, id: string) => as(db, actor, (tx) => tx.query("update customers set phone = '11' where id = $1", [id]))
    expect((await edit(u.sellerA, mine!.id)).affectedRows).toBe(1)
    expect((await edit(u.seller2A, mine!.id)).affectedRows).toBe(0)
    expect((await edit(u.managerA, mine!.id)).affectedRows).toBe(1)
    const remove = (actor: string) => as(db, actor, (tx) => tx.query("delete from customers where id = $1", [mine!.id]))
    expect((await remove(u.sellerA)).affectedRows).toBe(0)
    expect((await remove(u.managerA)).affectedRows).toBe(1)
  })

  it("autoria não pode ser falsificada", async () => {
    const { rows } = await as(db, u.sellerA, (tx) => tx.query(
      "insert into customers (organization_id, name, created_by) values ($1, 'Autor', $2) returning created_by", [orgA, u.ownerA]))
    expect(rows).toEqual([{ created_by: u.sellerA }])
  })

  it("assinatura, consumo e auditoria: seller não lê e nem o owner escreve", async () => {
    for (const table of ["subscriptions", "usage_records", "audit_logs"]) {
      expect((await as(db, u.sellerA, (tx) => tx.query(`select 1 from ${table}`))).rows).toEqual([])
      await expect(as(db, u.ownerA, (tx) => tx.query(`delete from ${table}`))).rejects.toThrow(/permission denied/)
    }
    await expect(as(db, u.ownerA, (tx) => tx.query("update subscriptions set plan = 'pro'"))).rejects.toThrow(/permission denied/)
  })

  it("conversas de IA são privadas e o cliente não forja respostas do assistente", async () => {
    expect((await as(db, u.adminA, (tx) => tx.query("select 1 from ai_messages"))).rows).toEqual([])
    const say = (role: string) => as(db, u.ownerA, (tx) => tx.query(
      `insert into ai_messages (organization_id, conversation_id, role, content)
       select organization_id, id, $1, 'oi' from ai_conversations`, [role]))
    await expect(say("assistant")).rejects.toThrow(/row-level security/)
    expect((await say("user")).affectedRows).toBe(1)
  })
})

describe("regras de negócio", () => {
  it("fecha e reabre negócios mantendo datas, valores exatos e indicadores", async () => {
    await as(db, u.ownerA, (tx) => tx.query("update deals set status = 'won'"))
    const metrics = await as(db, u.ownerA, (tx) => tx.query("select * from dashboard_metrics($1)", [orgA]))
    expect(metrics.rows[0]).toMatchObject({ won_month_count: 1, won_month_value: "1000.10", open_deals_count: 0 })
    const sales = await as(db, u.ownerA, (tx) => tx.query<{ won_value: string }>("select * from dashboard_monthly_sales($1)", [orgA]))
    expect(sales.rows).toHaveLength(6)
    expect(sales.rows[5]!.won_value).toBe("1000.10")
    const { rows } = await as(db, u.ownerA, (tx) => tx.query("update deals set status = 'open' returning closed_at"))
    expect(rows).toEqual([{ closed_at: null }])
  })

  it("nenhuma coluna usa ponto flutuante", async () => {
    const { rows } = await db.query("select 1 from information_schema.columns where table_schema = 'public' and data_type in ('real', 'double precision')")
    expect(rows).toEqual([])
  })

  it("auditoria registra ator e campos, sem valores", async () => {
    await as(db, u.ownerA, (tx) => tx.query("update customers set email = 'segredo@example.com' where id = $1", [customerA]))
    const { rows } = await db.query("select actor_id, action, metadata from audit_logs where entity_id = $1 and action = 'update'", [customerA])
    expect(rows).toContainEqual({ actor_id: u.ownerA, action: "update", metadata: { changed: ["email"] } })
  })

  it("remover um membro preserva os registros, sem responsável", async () => {
    const { rows: [c] } = await as(db, u.seller2A, (tx) => tx.query<{ id: string }>(
      "insert into customers (organization_id, name) values ($1, 'Fica') returning id", [orgA]))
    await db.query("delete from auth.users where id = $1", [u.seller2A])
    expect((await db.query("select owner_id, created_by from customers where id = $1", [c!.id])).rows)
      .toEqual([{ owner_id: null, created_by: null }])
  })

  it("owner exclui a organização e todos os dados dela, sem afetar outras", async () => {
    await as(db, u.ownerB, (tx) => tx.query("delete from organizations where id = $1", [orgB]))
    for (const table of TENANT_TABLES) {
      expect((await db.query(`select 1 from ${table} where organization_id = $1`, [orgB])).rows).toEqual([])
    }
    expect((await db.query("select 1 from customers where id = $1", [customerA])).rows).toHaveLength(1)
  })
})
