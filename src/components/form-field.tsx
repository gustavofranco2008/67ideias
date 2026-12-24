"use client"

import type { ComponentProps } from "react"
import type { FieldValues, Path, UseFormReturn } from "react-hook-form"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"

type Base<T extends FieldValues> = {
  form: UseFormReturn<T, unknown, T>
  name: Path<T>
  label: string
  description?: string
}
type Props<T extends FieldValues, C extends React.ElementType> = Base<T> & Omit<ComponentProps<C>, "name" | "form">

function fieldProps<T extends FieldValues>({ form, name, description }: Omit<Base<T>, "label">) {
  const { error } = form.getFieldState(name, form.formState)
  return {
    id: name,
    "aria-invalid": !!error,
    "aria-describedby": error || description ? `${name}-mensagem` : undefined,
  }
}

function FieldShell<T extends FieldValues>({ form, name, label, description, children }: Base<T> & { children: React.ReactNode }) {
  const { error } = form.getFieldState(name, form.formState)
  const messageId = `${name}-mensagem`
  return (
    <Field data-invalid={!!error} className="gap-2">
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {children}
      {error
        ? <FieldError id={messageId}>{error.message}</FieldError>
        : description && <FieldDescription id={messageId}>{description}</FieldDescription>}
    </Field>
  )
}

export function FormField<T extends FieldValues>({ form, name, label, description, ...input }: Props<T, typeof Input>) {
  return (
    <FieldShell {...{ form, name, label, description }}>
      <Input {...fieldProps({ form, name, description })} {...input} {...form.register(name)} />
    </FieldShell>
  )
}

export function FormTextarea<T extends FieldValues>({ form, name, label, description, ...input }: Props<T, typeof Textarea>) {
  return (
    <FieldShell {...{ form, name, label, description }}>
      <Textarea {...fieldProps({ form, name, description })} {...input} {...form.register(name)} />
    </FieldShell>
  )
}

type Option = { value: string; label: string }

export function FormSelect<T extends FieldValues>(
  { form, name, label, description, options, ...select }: Props<T, typeof NativeSelect> & { options: Option[] },
) {
  return (
    <FieldShell {...{ form, name, label, description }}>
      <NativeSelect {...fieldProps({ form, name, description })} {...select} {...form.register(name)}>
        {options.map((option) => <NativeSelectOption key={option.value} value={option.value}>{option.label}</NativeSelectOption>)}
      </NativeSelect>
    </FieldShell>
  )
}
