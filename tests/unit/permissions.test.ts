import { describe, expect, it } from "vitest"
import { can } from "@/lib/permissions"
import { isPublicPath } from "@/lib/permissions/routes"

describe("permissões por função", () => {
  it.each([["owner", true], ["admin", true], ["manager", false], ["seller", false]] as const)(
    "%s altera a organização: %s", (role, expected) => expect(can(role, "organization:update")).toBe(expected))
  it("gestor administra registros; vendedor não", () => {
    expect(can("manager", "records:manage-all")).toBe(true)
    expect(can("seller", "records:manage-all")).toBe(false)
  })
})

it("rotas são privadas por padrão", () => {
  expect(isPublicPath("/login")).toBe(true)
  for (const path of ["/", "/dashboard", "/login/x", "/redefinir-senha", "/rota-nova"]) expect(isPublicPath(path)).toBe(false)
})
