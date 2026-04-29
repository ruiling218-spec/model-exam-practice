/**
 * Runtime State Store — placeholder
 * TODO: implement filesystem-persisted run state store
 */

export type RunStatus = 'created' | 'running' | 'waiting' | 'failed' | 'completed'

export interface RunEvent {
  type: string
  timestamp: string
  data?: Record<string, unknown>
}

export interface Run {
  runId: string
  workflowId: string
  status: RunStatus
  currentStepId: string | null
  state: Record<string, unknown>
  events: RunEvent[]
  createdAt: string
  updatedAt: string
}
