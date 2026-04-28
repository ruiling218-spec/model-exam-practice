/**
 * Workflow Parser — placeholder
 * TODO: implement JSON workflow parsing and validation
 */

export interface WorkflowStep {
  id: string
  type: 'set_state' | 'branch' | 'call_tool' | 'wait_for_input' | 'emit_event' | 'complete'
  next?: string
  then?: string
  else?: string
  [key: string]: unknown
}

export interface Workflow {
  id: string
  version: string
  steps: WorkflowStep[]
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
}
