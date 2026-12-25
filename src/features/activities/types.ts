import { ListTodo, Mail, Phone, Users, type LucideIcon } from "lucide-react"

export const ACTIVITY_TYPES = ["task", "call", "meeting", "email"] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]

export const ACTIVITY_TYPE_INFO: Record<ActivityType, { label: string; icon: LucideIcon }> = {
  task: { label: "Tarefa", icon: ListTodo },
  call: { label: "Ligação", icon: Phone },
  meeting: { label: "Reunião", icon: Users },
  email: { label: "E-mail", icon: Mail },
}

/** O banco restringe os tipos; "task" cobre um valor que esta versão ainda não conheça. */
export const activityTypeInfo = (type: string) => ACTIVITY_TYPE_INFO[type as ActivityType] ?? ACTIVITY_TYPE_INFO.task
