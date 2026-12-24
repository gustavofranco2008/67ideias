"use client"

import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ConfirmAction } from "@/components/confirm-action"
import { FormTextarea } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { Button } from "@/components/ui/button"
import { useActionForm } from "@/hooks/use-action-form"
import { formatDateTime } from "@/lib/utils/format"
import { addCustomerNote, deleteNote } from "../actions"
import { noteSchema } from "../schemas"

export function NoteForm({ customerId }: { customerId: string }) {
  const { form, submit, pending } = useActionForm({
    schema: noteSchema, action: addCustomerNote.bind(null, customerId), defaultValues: { content: "" },
    resetOnSuccess: true, onSuccess: (message) => toast.success(message),
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="grid gap-3">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormTextarea form={form} name="content" label="Nova nota" rows={3} />
      <SubmitButton pending={pending} pendingLabel="Adicionando…" variant="secondary" className="justify-self-start">Adicionar nota</SubmitButton>
    </form>
  )
}

type Note = { id: string; content: string; createdAt: string; author: string; canDelete: boolean }

export function NoteItem({ id, content, createdAt, author, canDelete }: Note) {
  return (
    <li className="flex gap-3 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm wrap-anywhere whitespace-pre-wrap">{content}</p>
        <p className="mt-2 text-xs text-muted-foreground">{author}, <time dateTime={createdAt}>{formatDateTime(createdAt)}</time></p>
      </div>
      {canDelete && (
        <ConfirmAction
          title="Excluir esta nota?" description="Esta ação não pode ser desfeita." confirmLabel="Excluir nota"
          action={deleteNote.bind(null, id)}
          trigger={<Button variant="ghost" size="icon-sm" aria-label="Excluir nota" className="text-muted-foreground"><Trash2 aria-hidden /></Button>}
        />
      )}
    </li>
  )
}
