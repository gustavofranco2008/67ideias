import { z } from "zod"

export const emailField = z.string().trim().toLowerCase().pipe(z.email("Informe um e-mail válido."))

// O bcrypt, usado pelo Supabase Auth, considera no máximo 72 bytes.
export const newPasswordField = z
  .string()
  .min(10, "Use pelo menos 10 caracteres.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Use uma senha mais curta.")

export const personNameField = z
  .string()
  .trim()
  .min(2, "Informe seu nome.")
  .max(120, "Use até 120 caracteres.")

export const companyNameField = z
  .string()
  .trim()
  .min(2, "Informe o nome da empresa.")
  .max(120, "Use até 120 caracteres.")

/** Seleção opcional: texto vazio ou um UUID. */
export const optionalId = (message: string) =>
  z.string().refine((value) => value === "" || z.uuid().safeParse(value).success, message)
