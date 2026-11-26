import pb from '@/lib/pocketbase/client'
import type { AppUserRecord, KanbanColumnRecord, TaskRecord, TaskPriority } from '@/types'

export interface CreateTaskData {
  title: string
  description?: string
  column: string
  position: number
  priority: TaskPriority
  due_date?: string
  assignee?: string
}

export interface UpdateTaskData {
  title?: string
  description?: string
  column?: string
  position?: number
  priority?: TaskPriority
  due_date?: string
  assignee?: string
}

export const taskService = {
  /** Lista todas as colunas do Kanban, ordenadas */
  async getColumns(): Promise<KanbanColumnRecord[]> {
    return pb.collection('kanban_columns').getFullList<KanbanColumnRecord>({
      sort: 'order',
    })
  },

  /** Cria uma nova coluna do Kanban */
  async createColumn(title: string, order: number): Promise<KanbanColumnRecord> {
    return pb.collection('kanban_columns').create<KanbanColumnRecord>({
      title,
      order,
    })
  },

  /** Renomeia uma coluna */
  async renameColumn(id: string, title: string): Promise<KanbanColumnRecord> {
    return pb.collection('kanban_columns').update<KanbanColumnRecord>(id, { title })
  },

  /** Reordena colunas (envia nova posição para cada uma) */
  async reorderColumns(orderedIds: string[]): Promise<void> {
    await Promise.all(
      orderedIds.map((id, i) => pb.collection('kanban_columns').update(id, { order: i })),
    )
  },

  /** Exclui uma coluna (os cards da coluna são removidos junto - cascadeDelete) */
  async deleteColumn(id: string): Promise<boolean> {
    return pb.collection('kanban_columns').delete(id)
  },

  /** Lista todas as tarefas, com responsável e coluna expandidos */
  async getAll(): Promise<TaskRecord[]> {
    return pb.collection('tasks').getFullList<TaskRecord>({
      sort: 'position,-created',
      expand: 'assignee,column',
    })
  },

  /** Cria uma nova tarefa */
  async create(data: CreateTaskData, userId: string): Promise<TaskRecord> {
    return pb.collection('tasks').create<TaskRecord>({
      title: data.title,
      description: data.description || '',
      column: data.column,
      position: data.position,
      priority: data.priority,
      due_date: data.due_date || '',
      assignee: data.assignee || '',
      created_by: userId,
    })
  },

  /** Atualiza uma tarefa existente */
  async update(id: string, data: UpdateTaskData): Promise<TaskRecord> {
    return pb.collection('tasks').update<TaskRecord>(id, data)
  },

  /** Remove uma tarefa */
  async delete(id: string): Promise<boolean> {
    return pb.collection('tasks').delete(id)
  },
}

export type { AppUserRecord }
