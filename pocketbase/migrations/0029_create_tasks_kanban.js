migrate(
  (app) => {
    // 1. Collection kanban_columns (colunas do quadro Kanban)
    const columns = new Collection({
      name: 'kanban_columns',
      type: 'base',
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != ""',
      deleteRule: '@request.auth.role = "Administrador"',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          max: 100,
        },
        {
          name: 'order',
          type: 'number',
          onlyInt: true,
        },
        {
          name: 'created',
          type: 'autodate',
          onCreate: true,
          onUpdate: false,
        },
        {
          name: 'updated',
          type: 'autodate',
          onCreate: true,
          onUpdate: true,
        },
      ],
      indexes: ['CREATE INDEX idx_kanban_columns_order ON kanban_columns (order)'],
    })
    app.save(columns)

    // 2. Collection tasks (cards do Kanban)
    const kanbanColumns = app.findCollectionByNameOrId('kanban_columns')
    const tasks = new Collection({
      name: 'tasks',
      type: 'base',
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != ""',
      deleteRule: '@request.auth.id != ""',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          max: 255,
        },
        {
          name: 'description',
          type: 'text',
          max: 2000,
        },
        {
          name: 'column',
          type: 'relation',
          required: true,
          collectionId: kanbanColumns.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'position',
          type: 'number',
          onlyInt: true,
        },
        {
          name: 'priority',
          type: 'select',
          required: true,
          values: ['Baixa', 'Média', 'Alta'],
          maxSelect: 1,
        },
        {
          name: 'due_date',
          type: 'date',
        },
        {
          name: 'assignee',
          type: 'relation',
          collectionId: '_pb_users_auth_',
          onDeleted: 'set null',
          maxSelect: 1,
        },
        {
          name: 'created_by',
          type: 'relation',
          collectionId: '_pb_users_auth_',
          onDeleted: 'set null',
          maxSelect: 1,
        },
        {
          name: 'created',
          type: 'autodate',
          onCreate: true,
          onUpdate: false,
        },
        {
          name: 'updated',
          type: 'autodate',
          onCreate: true,
          onUpdate: true,
        },
      ],
      indexes: [
        'CREATE INDEX idx_tasks_column_position ON tasks (column, position)',
        'CREATE INDEX idx_tasks_assignee ON tasks (assignee)',
        'CREATE INDEX idx_tasks_priority ON tasks (priority)',
        'CREATE INDEX idx_tasks_due_date ON tasks (due_date)',
      ],
    })
    app.save(tasks)

    // 3. Seed das colunas padrão (idempotente)
    const existing = app.findRecordsByFilter('kanban_columns', '', '', 1, 0)
    if (existing.length === 0) {
      const defaults = ['A Fazer', 'Em Andamento', 'Revisão', 'Concluído']
      defaults.forEach((title, i) => {
        const record = new Record(columns)
        record.set('title', title)
        record.set('order', i)
        app.save(record)
      })
    }
  },
  (app) => {
    try {
      const tasks = app.findCollectionByNameOrId('tasks')
      app.delete(tasks)
    } catch (_) {}
    try {
      const columns = app.findCollectionByNameOrId('kanban_columns')
      app.delete(columns)
    } catch (_) {}
  },
)
