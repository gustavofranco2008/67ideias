"use client"

import type { ComponentProps } from "react"
import type { FieldValues, Path, UseFormReturn } from "react-hook-form"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type Props<T extends FieldValues> = Omit<ComponentProps<typeof Input>, "name" | "form"> & {
  form: UseFormReturn<T, unknown, T>
  name: Path<T>
  label: string
  description?: string
}

export function FormField<T extends FieldValues>({ form, name, label, description, ...input }: Props<T>) {
  const { error } = form.getFieldState(name, form.formState)
  const messageId = `${name}-mensagem`
  return (
    <Field data-invalid={!!error} className="gap-2">
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name} aria-invalid={!!error} aria-describedby={error || description ? messageId : undefined}
        {...input} {...form.register(name)}
      />
      {error
        ? <FieldError id={messageId}>{error.message}</FieldError>
        : description && <FieldDescription id={messageId}>{description}</FieldDescription>}
    </Field>
  )
}
