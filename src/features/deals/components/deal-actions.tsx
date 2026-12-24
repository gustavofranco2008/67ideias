"use client"

import { useState } from "react"
import { ActionButton } from "@/components/action-button"
import { ConfirmAction } from "@/components/confirm-action"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { loseDeal, moveDeal, reopenDeal, winDeal } from "../actions"

type Props = { dealId: string; status: string; stageId: string; stages: { id: string; name: string }[] }

/** Etapas e encerramento, na página do negócio. */
export function DealActions({ dealId, status, stageId, stages }: Props) {
  const [reason, setReason] = useState("")

  if (status !== "open") {
    return <ActionButton variant="outline" action={reopenDeal.bind(null, dealId)}>Reabrir negócio</ActionButton>
  }
  return (
    <div className="grid gap-6">
      <div role="group" aria-label="Etapa" className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        {stages.map((stage) => (
          <ActionButton
            key={stage.id} variant={stage.id === stageId ? "secondary" : "outline"} aria-pressed={stage.id === stageId}
            disabled={stage.id === stageId} className="h-auto min-h-9 whitespace-normal aria-pressed:opacity-100"
            action={moveDeal.bind(null, dealId, stage.id)}
          >
            {stage.name}
          </ActionButton>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <ActionButton action={winDeal.bind(null, dealId)}>Marcar como ganho</ActionButton>
        <ConfirmAction
          title="Marcar como perdido?" description="O negócio sai do funil. Você pode reabri-lo depois." confirmLabel="Marcar como perdido"
          action={() => loseDeal(dealId, reason)}
          trigger={<Button variant="outline">Marcar como perdido</Button>}
        >
          <div className="grid gap-2">
            <Label htmlFor="motivo">Motivo (opcional)</Label>
            <Textarea id="motivo" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} rows={3} />
          </div>
        </ConfirmAction>
      </div>
    </div>
  )
}
