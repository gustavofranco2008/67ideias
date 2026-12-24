"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { unstable_rethrow } from "next/navigation"
import { useTransition } from "react"
import { useForm, type DefaultValues, type FieldValues, type Path } from "react-hook-form"
import type { z } from "zod"
import type { ActionResult } from "@/types/action"

type Options<T extends FieldValues> = {
  schema: z.ZodType<T, T>
  action: (values: T) => Promise<ActionResult>
  defaultValues: DefaultValues<T>
  onSuccess?: (message?: string) => void
  resetOnSuccess?: boolean
}

/** Liga React Hook Form + Zod a uma Server Action, refletindo os erros do servidor nos campos. */
export function useActionForm<T extends FieldValues>({ schema, action, defaultValues, onSuccess, resetOnSuccess }: Options<T>) {
  const [pending, startTransition] = useTransition()
  const form = useForm<T, unknown, T>({ resolver: zodResolver(schema), defaultValues })

  const submit = form.handleSubmit((values) => {
    startTransition(async () => {
      try {
        const result = await action(values)
        if (!result) return // A action redirecionou.
        if (result.ok) {
          if (resetOnSuccess) form.reset()
          return onSuccess?.(result.message)
        }
        form.setError("root", { message: result.message })
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          if (messages?.[0]) form.setError(field as Path<T>, { message: messages[0] })
        }
      } catch (error) {
        unstable_rethrow(error)
        form.setError("root", { message: "Sem conexão com o servidor. Verifique sua internet e tente de novo." })
      }
    })
  })

  return { form, submit, pending }
}
