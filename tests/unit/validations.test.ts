import { describe, expect, it } from "vitest"
import { newPasswordSchema, signInSchema, signUpSchema } from "@/features/auth/schemas"

const valid = { fullName: " Ana Lima ", companyName: "Empresa", email: " Ana@Example.com ", password: "senha-segura-1" }

describe("cadastro", () => {
  it("normaliza nome e e-mail", () => {
    expect(signUpSchema.parse(valid)).toMatchObject({ fullName: "Ana Lima", email: "ana@example.com" })
  })
  it.each([
    ["e-mail inválido", { email: "ana@" }], ["senha curta", { password: "123456789" }],
    ["empresa em branco", { companyName: "   " }], ["senha acima de 72 bytes", { password: "ã".repeat(37) }],
  ])("rejeita %s", (_, change) => {
    expect(signUpSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })
  it("descarta campos extras, como um papel forjado", () => {
    expect(signUpSchema.parse({ ...valid, role: "owner" })).not.toHaveProperty("role")
  })
})

it("login não altera a senha digitada", () => {
  expect(signInSchema.parse({ email: "a@example.com", password: " x " }).password).toBe(" x ")
})

it("nova senha exige confirmação igual", () => {
  const result = newPasswordSchema.safeParse({ password: "senha-segura-1", confirmation: "outra" })
  expect(result.error?.issues[0]?.path).toEqual(["confirmation"])
})
