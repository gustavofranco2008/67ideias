import { z } from "zod"
import { companyNameField, emailField, newPasswordField, personNameField } from "@/lib/validations/fields"

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Informe sua senha."),
})

export const signUpSchema = z.object({
  fullName: personNameField,
  companyName: companyNameField,
  email: emailField,
  password: newPasswordField,
})

export const requestResetSchema = z.object({ email: emailField })

export const newPasswordSchema = z
  .object({ password: newPasswordField, confirmation: z.string() })
  .refine((data) => data.password === data.confirmation, {
    path: ["confirmation"],
    message: "As senhas não são iguais.",
  })

export const createOrganizationSchema = z.object({ name: companyNameField })
