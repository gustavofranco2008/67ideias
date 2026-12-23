import { z } from "zod"
import type { ActionResult } from "@/types/action"

export function invalidInput(error: z.ZodError): ActionResult {
  return { ok: false, message: "Revise os campos destacados.", fieldErrors: z.flattenError(error).fieldErrors }
}
