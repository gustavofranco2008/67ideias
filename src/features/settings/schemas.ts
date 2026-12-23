import { z } from "zod"
import { companyNameField, personNameField } from "@/lib/validations/fields"

export const profileSchema = z.object({ fullName: personNameField })
export const organizationSchema = z.object({ name: companyNameField })
