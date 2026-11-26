import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Plus, KanbanSquare, CalendarDays, AlertTriangle, Loader2, Pencil } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { userService } from '@/services/users'
import { taskService, type CreateTaskData, type UpdateTaskData } from '@/services/tasks'
import TaskModal, { type TaskModalData } from '@/components/TaskModal'
import type { AppUserRecord, KanbanColumnRecord, TaskPriority, TaskRecord } from '@/types'
import { cn } from '@/lib/utils'

const PRIORITY_STYLES: Record<TaskPriority, { badge: string; label: string }> = {
  Baixa: { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'Baixa' },
  Média: { badge: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Média' },
  Alta: { badge: 'bg-red-100 text-red-700 border-red-200', label: 'Alta' },
}

function getInitials(name?: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] || ''
  const second = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + second).toUpperCase() || '?'
}

function formatDueDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function isOverdue(dueDate: string | undefined): boolean {
  if (!dueDate) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return due < today
}

export default function Tasks() {
  const { user } = useAuth()
  const [columns, setColumns] = useState<KanbanColumnRecord[]>([])
  const [tasks, setTasks] = useState<TaskRecord[]>([])
  const [users, setUsers] = useState<AppUserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [filterAssignee, setFilterAssignee] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null)
  const [defaultColumnId, setDefaultColumnId] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [dragTaskId, setDragTaskId] = useState<string | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null)
  const [renamingColumnId, setRenamingColumnId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [addingColumn, setAddingColumn] = useState(false)
  const [newColumnTitle, setNewColumnTitle] = useState('')
  const dragTaskRef = useRef<TaskRecord | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [cols, allTasks, allUsers] = await Promise.all([
        taskService.getColumns(),
        taskService.getAll(),
        userService.getAll(),
      ])
      setColumns(cols)
      setTasks(allTasks)
      setUsers(allUsers)
    } catch (err) {
      console.error('Erro ao carregar quadro de tarefas:', err)
      toast.error('Erro ao carregar o quadro de tarefas.')
    } finally {
      setLoading(false)
    }
  }

  const filteredTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (filterAssignee === 'all' || t.assignee === filterAssignee) &&
          (filterPriority === 'all' || t.priority === filterPriority),
      ),
    [tasks, filterAssignee, filterPriority],
  )

  const tasksByColumn = useMemo(() => {
    const map = new Map<string, TaskRecord[]>()
    columns.forEach((c) => map.set(c.id, []))
    filteredTasks.forEach((t) => {
      const list = map.get(t.column)
      if (list) list.push(t)
      else map.set(t.column, [t])
    })
    map.forEach((list) => list.sort((a, b) => a.position - b.position))
    return map
  }, [columns, filteredTasks])

  const openNewModal = (columnId?: string) => {
    setEditingTask(null)
    setDefaultColumnId(columnId || columns[0]?.id)
    setModalOpen(true)
  }

  const openEditModal = (task: TaskRecord) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingTask(null)
    setConfirmDeleteId(null)
  }

  const persistColumnChange = async (taskId: string, newColumnId: string, newPosition: number) => {
    const data: UpdateTaskData = { column: newColumnId, position: newPosition }
    await taskService.update(taskId, data)
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, column: newColumnId, position: newPosition } : t)),
    )
  }

  const handleDropOnColumn = async (columnId: string) => {
    const task = dragTaskRef.current
    setDragOverColumn(null)
    setDragTaskId(null)
    dragTaskRef.current = null
    if (!task) return
    if (task.column === columnId) return
    try {
      const maxPos = (tasksByColumn.get(columnId) || []).length
      await persistColumnChange(task.id, columnId, maxPos)
      toast.success('Tarefa movida com sucesso!')
    } catch (err) {
      console.error('Erro ao mover tarefa:', err)
      toast.error('Erro ao mover a tarefa. Tente novamente.')
    }
  }

  const handleSave = async (data: TaskModalData) => {
    setSaving(true)
    try {
      if (editingTask) {
        await taskService.update(editingTask.id, data)
        setTasks((prev) =>
          prev.map((t) =>
            t.id === editingTask.id
              ? {
                  ...t,
                  ...data,
                  expand: {
                    ...t.expand,
                    column: columns.find((c) => c.id === data.column),
                    assignee: users.find((u) => u.id === data.assignee),
                  },
                }
              : t,
          ),
        )
        toast.success('Tarefa atualizada com sucesso!')
      } else {
        const maxPos = Math.max(
          -1,
          ...(tasksByColumn.get(data.column) || []).map((t) => t.position),
        )
        const payload: CreateTaskData = {
          title: data.title,
          description: data.description,
          column: data.column,
          position: maxPos + 1,
          priority: data.priority,
          due_date: data.due_date || undefined,
          assignee: data.assignee || undefined,
        }
        const created = await taskService.create(payload, user?.id || '')
        setTasks((prev) => [
          ...prev,
          {
            ...created,
            expand: {
              column: columns.find((c) => c.id === created.column),
              assignee: users.find((u) => u.id === created.assignee),
            },
          },
        ])
        toast.success('Tarefa criada com sucesso!')
      }
      closeModal()
    } catch (err) {
      console.error('Erro ao salvar tarefa:', err)
      toast.error('Erro ao salvar a tarefa. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return
    setDeleting(true)
    try {
      await taskService.delete(confirmDeleteId)
      setTasks((prev) => prev.filter((t) => t.id !== confirmDeleteId))
      toast.success('Tarefa excluída com sucesso!')
      setConfirmDeleteId(null)
      closeModal()
    } catch (err) {
      console.error('Erro ao excluir tarefa:', err)
      toast.error('Erro ao excluir a tarefa. Tente novamente.')
    } finally {
      setDeleting(false)
    }
  }

  const startRenameColumn = (col: KanbanColumnRecord) => {
    setRenamingColumnId(col.id)
    setRenameValue(col.title)
  }

  const commitRenameColumn = async () => {
    const col = columns.find((c) => c.id === renamingColumnId)
    if (!col) return
    const title = renameValue.trim()
    if (!title || title === col.title) {
      setRenamingColumnId(null)
      return
    }
    try {
      await taskService.renameColumn(col.id, title)
      setColumns((prev) => prev.map((c) => (c.id === col.id ? { ...c, title } : c)))
      toast.success('Coluna renomeada!')
    } catch (err) {
      console.error('Erro ao renomear coluna:', err)
      toast.error('Erro ao renomear a coluna.')
    } finally {
      setRenamingColumnId(null)
    }
  }

  const handleAddColumn = async () => {
    const title = newColumnTitle.trim()
    if (!title) return
    try {
      const maxOrder = Math.max(-1, ...columns.map((c) => c.order))
      const created = await taskService.createColumn(title, maxOrder + 1)
      setColumns((prev) => [...prev, created])
      setNewColumnTitle('')
      setAddingColumn(false)
      toast.success('Coluna adicionada!')
    } catch (err) {
      console.error('Erro ao criar coluna:', err)
      toast.error('Erro ao criar a coluna.')
    }
  }

  const deletingColumnTask = editingTask ? tasks.find((t) => t.id === confirmDeleteId) : null

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <KanbanSquare className="h-6 w-6 text-[#F08A24]" />
            Tarefas
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize o trabalho da equipe em um quadro Kanban.
          </p>
        </div>
        <Button
          onClick={() => openNewModal()}
          className="bg-[#E66812] hover:bg-[#d05c0e] text-white rounded-xl"
        >
          <Plus className="h-4 w-4 mr-1" />
          Nova Tarefa
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-56">
          <Select value={filterAssignee} onValueChange={setFilterAssignee}>
            <SelectTrigger aria-label="Filtrar por responsável">
              <SelectValue placeholder="Filtrar por responsável" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os responsáveis</SelectItem>
              {users.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name || u.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-44">
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger aria-label="Filtrar por prioridade">
              <SelectValue placeholder="Filtrar por prioridade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as prioridades</SelectItem>
              <SelectItem value="Baixa">Baixa</SelectItem>
              <SelectItem value="Média">Média</SelectItem>
              <SelectItem value="Alta">Alta</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Quadro Kanban */}
      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          Carregando quadro...
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 items-start min-w-max">
            {columns.map((col) => {
              const list = tasksByColumn.get(col.id) || []
              return (
                <div
                  key={col.id}
                  className={cn(
                    'flex flex-col w-[300px] shrink-0 rounded-2xl bg-slate-100 border border-slate-200 transition-colors',
                    dragOverColumn === col.id &&
                      'bg-amber-50 border-amber-300 ring-2 ring-amber-200',
                  )}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragOverColumn(col.id)
                  }}
                  onDragLeave={() => setDragOverColumn((prev) => (prev === col.id ? null : prev))}
                  onDrop={() => handleDropOnColumn(col.id)}
                >
                  {/* Cabeçalho da coluna */}
                  <div className="flex items-center justify-between px-3 py-3">
                    {renamingColumnId === col.id ? (
                      <Input
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={commitRenameColumn}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRenameColumn()
                          if (e.key === 'Escape') setRenamingColumnId(null)
                        }}
                        autoFocus
                        className="h-8 text-sm"
                        aria-label="Renomear coluna"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => startRenameColumn(col)}
                        className="text-sm font-semibold text-slate-700 hover:text-[#E66812] transition-colors text-left"
                        title="Clique para renomear a coluna"
                      >
                        {col.title}
                      </button>
                    )}
                    <span className="text-[11px] font-semibold bg-white border border-slate-200 text-slate-500 rounded-full px-2 py-0.5 min-w-[22px] text-center">
                      {list.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="flex flex-col gap-2 px-2 min-h-[80px]">
                    {list.map((task) => {
                      const assignee = task.expand?.assignee
                      const overdue = isOverdue(task.due_date)
                      return (
                        <div
                          key={task.id}
                          role="button"
                          tabIndex={0}
                          draggable
                          onDragStart={() => {
                            dragTaskRef.current = task
                            setDragTaskId(task.id)
                          }}
                          onDragEnd={() => {
                            setDragTaskId(null)
                            setDragOverColumn(null)
                          }}
                          onClick={() => openEditModal(task)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              openEditModal(task)
                            }
                          }}
                          aria-label={`Tarefa: ${task.title}`}
                          className={cn(
                            'group bg-white rounded-xl border border-slate-200 p-3 shadow-sm hover:shadow-md hover:border-[#F08A24]/50 cursor-pointer transition-all text-left',
                            dragTaskId === task.id && 'opacity-50',
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-800 leading-snug flex-1">
                              {task.title}
                            </p>
                            <Pencil className="h-3.5 w-3.5 text-slate-300 opacity-0 group-hover:opacity-100 shrink-0 mt-0.5" />
                          </div>

                          {task.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-2.5 flex-wrap gap-1.5">
                            <span
                              className={cn(
                                'text-[10px] font-semibold px-2 py-0.5 rounded-full border',
                                PRIORITY_STYLES[task.priority].badge,
                              )}
                            >
                              {task.priority}
                            </span>
                            {task.due_date && (
                              <span
                                className={cn(
                                  'text-[10px] font-medium flex items-center gap-1',
                                  overdue ? 'text-red-600 font-bold' : 'text-slate-400',
                                )}
                              >
                                {overdue && <AlertTriangle className="h-3 w-3" />}
                                <CalendarDays className="h-3 w-3" />
                                {formatDueDate(task.due_date)}
                              </span>
                            )}
                          </div>

                          {assignee && (
                            <div className="flex items-center gap-2 mt-2.5">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-[9px] font-bold bg-[#FFF3E6] text-[#E66812]">
                                  {getInitials(assignee.name || assignee.email)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-[11px] text-slate-500 truncate">
                                {assignee.name || assignee.email}
                              </span>
                            </div>
                          )}
                        </div>
                      )
                    })}

                    {list.length === 0 && (
                      <div className="text-center py-6 text-xs text-slate-400">Nenhuma tarefa</div>
                    )}
                  </div>

                  {/* Rodapé: adicionar tarefa na coluna */}
                  <div className="px-2 pb-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openNewModal(col.id)}
                      className="w-full flex items-center gap-1.5 px-2 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-white hover:text-[#E66812] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Adicionar tarefa
                    </button>
                  </div>
                </div>
              )
            })}

            {/* Adicionar coluna */}
            <div className="w-[280px] shrink-0">
              {addingColumn ? (
                <div className="rounded-2xl bg-slate-100 border border-slate-200 p-3 space-y-2">
                  <Input
                    value={newColumnTitle}
                    onChange={(e) => setNewColumnTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddColumn()
                      if (e.key === 'Escape') {
                        setAddingColumn(false)
                        setNewColumnTitle('')
                      }
                    }}
                    placeholder="Nome da coluna"
                    autoFocus
                    aria-label="Nome da nova coluna"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleAddColumn}
                      disabled={!newColumnTitle.trim()}
                      className="bg-[#E66812] hover:bg-[#d05c0e] text-white rounded-lg flex-1"
                    >
                      Adicionar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setAddingColumn(false)
                        setNewColumnTitle('')
                      }}
                      className="rounded-lg"
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingColumn(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-slate-300 text-sm font-medium text-slate-500 hover:border-[#F08A24] hover:text-[#E66812] transition-colors bg-white/60"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar coluna
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal criar/editar tarefa */}
      <TaskModal
        open={modalOpen}
        editing={editingTask}
        columns={columns}
        users={users}
        defaultColumnId={defaultColumnId}
        saving={saving}
        onClose={closeModal}
        onSave={handleSave}
        onDelete={() => editingTask && setConfirmDeleteId(editingTask.id)}
        deleting={deleting}
      />

      {/* Confirmação de exclusão */}
      <AlertDialog open={!!confirmDeleteId} onOpenChange={(o) => !o && setConfirmDeleteId(null)}>
        <AlertDialogContent className="max-w-md rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a tarefa{' '}
              <strong>"{(deletingColumnTask || editingTask)?.title}"</strong>? Essa ação não pode
              ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
            >
              {deleting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
