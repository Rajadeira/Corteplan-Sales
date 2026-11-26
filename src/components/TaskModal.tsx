import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Trash2, Loader2 } from 'lucide-react'
import type { AppUserRecord, KanbanColumnRecord, TaskPriority } from '@/types'

export interface TaskModalData {
  title: string
  description: string
  column: string
  priority: TaskPriority
  due_date: string
  assignee: string
}

interface TaskModalProps {
  open: boolean
  editing: TaskRecordLike | null
  columns: KanbanColumnRecord[]
  users: AppUserRecord[]
  defaultColumnId?: string
  saving: boolean
  savingLabel?: string
  onClose: () => void
  onSave: (data: TaskModalData) => void
  onDelete?: () => void
  deleting?: boolean
}

type TaskRecordLike = {
  id: string
  title: string
  description?: string
  column: string
  priority: TaskPriority
  due_date?: string
  assignee?: string
}

export const emptyTaskForm: TaskModalData = {
  title: '',
  description: '',
  column: '',
  priority: 'Média',
  due_date: '',
  assignee: '',
}

export default function TaskModal({
  open,
  editing,
  columns,
  users,
  defaultColumnId,
  saving,
  savingLabel,
  onClose,
  onSave,
  onDelete,
  deleting,
}: TaskModalProps) {
  const [form, setForm] = useState<TaskModalData>(() => buildForm(editing, defaultColumnId))
  const [formKey, setFormKey] = useState(0)

  // Quando abre/alterna entre criar/editar, reseta o formulário
  const [lastEditId, setLastEditId] = useState<string | null>(null)
  const [lastOpen, setLastOpen] = useState(false)
  if (open !== lastOpen || (editing?.id ?? null) !== lastEditId) {
    setLastOpen(open)
    setLastEditId(editing?.id ?? null)
    setForm(buildForm(editing, defaultColumnId))
    setFormKey((k) => k + 1)
  }

  const handleSave = () => {
    if (!form.title.trim()) return
    if (!form.column) return
    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    })
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900">
            {editing ? 'Editar Tarefa' : 'Nova Tarefa'}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {editing
              ? 'Atualize os dados da tarefa e salve as alterações.'
              : 'Preencha os dados da tarefa para adicioná-la ao quadro.'}
          </DialogDescription>
        </DialogHeader>

        <div key={formKey} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Título *</Label>
            <Input
              id="task-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex: Ligar para o cliente sobre a proposta"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-description" className="text-xs font-semibold text-slate-700">
              Descrição
            </Label>
            <Textarea
              id="task-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detalhes, observações ou links relacionados (opcional)"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="task-column" className="text-xs font-semibold text-slate-700">
                Coluna *
              </Label>
              <Select value={form.column} onValueChange={(v) => setForm({ ...form, column: v })}>
                <SelectTrigger id="task-column">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-priority" className="text-xs font-semibold text-slate-700">
                Prioridade
              </Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm({ ...form, priority: v as TaskPriority })}
              >
                <SelectTrigger id="task-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Baixa">Baixa</SelectItem>
                  <SelectItem value="Média">Média</SelectItem>
                  <SelectItem value="Alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="task-assignee" className="text-xs font-semibold text-slate-700">
                Responsável
              </Label>
              <Select
                value={form.assignee || '__none__'}
                onValueChange={(v) => setForm({ ...form, assignee: v === '__none__' ? '' : v })}
              >
                <SelectTrigger id="task-assignee">
                  <SelectValue placeholder="Sem responsável" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Sem responsável</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name || u.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-due" className="text-xs font-semibold text-slate-700">
                Vencimento
              </Label>
              <Input
                id="task-due"
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-2">
          {editing && onDelete && (
            <Button
              type="button"
              variant="ghost"
              disabled={deleting}
              onClick={onDelete}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 mr-auto"
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 mr-1" />
              )}
              Excluir
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving || !form.title.trim() || !form.column}
            className="bg-[#E66812] hover:bg-[#d05c0e] text-white rounded-xl"
          >
            {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
            {savingLabel || 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function buildForm(editing: TaskRecordLike | null, defaultColumnId?: string): TaskModalData {
  if (editing) {
    return {
      title: editing.title || '',
      description: editing.description || '',
      column: editing.column || '',
      priority: editing.priority || 'Média',
      due_date: editing.due_date ? editing.due_date.slice(0, 10) : '',
      assignee: editing.assignee || '',
    }
  }
  return {
    ...emptyTaskForm,
    column: defaultColumnId || '',
  }
}
