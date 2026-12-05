import { useState } from 'react'

const COLUMNS = [
  { status: 'A_FAIRE', label: 'À faire', tone: 'todo' },
  { status: 'EN_COURS', label: 'En cours', tone: 'progress' },
  { status: 'TERMINEE', label: 'Terminées', tone: 'done' },
]

function TaskStatusAction({ task, onChange, mentorMode }) {
  const [error, setError] = useState('')
  async function changeStatus(status) {
    setError('')
    try {
      await onChange(task.id, status)
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier le statut.')
    }
  }

  if (mentorMode) {
    return (
      <>
        <label className="candidate-kanban__status-select">
          <span className="dashboard-visually-hidden">Statut de la tâche {task.libelle}</span>
          <select onChange={(event) => changeStatus(event.target.value)} value={task.statut}>
            {COLUMNS.map(({ status, label }) => <option key={status} value={status}>{label}</option>)}
          </select>
        </label>
        {error && <span className="dashboard-visually-hidden" role="alert">{error}</span>}
      </>
    )
  }

  const nextStatus = task.statut === 'A_FAIRE' ? 'EN_COURS'
    : task.statut === 'EN_COURS' ? 'TERMINEE' : 'EN_COURS'
  const actionLabel = task.statut === 'A_FAIRE' ? 'Commencer'
    : task.statut === 'EN_COURS' ? 'Terminer' : 'Rouvrir'
  return (
    <>
      <button className="candidate-kanban__task-action" onClick={() => changeStatus(nextStatus)} type="button">
        {actionLabel}
      </button>
      {error && <span className="dashboard-visually-hidden" role="alert">{error}</span>}
    </>
  )
}

function TaskCard({ task, subtasks, mentorMode, onChangeStatus, onCreate, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.libelle)
  const [subtaskDraft, setSubtaskDraft] = useState('')
  const [actionError, setActionError] = useState('')

  async function saveEdit(event) {
    event.preventDefault()
    setActionError('')
    try {
      await onUpdate(task.id, { libelle: draft.trim(), parentTacheId: task.parentTacheId || null })
      setEditing(false)
    } catch (error) {
      setActionError(error.message || 'Impossible de modifier la tâche.')
    }
  }

  async function addSubtask(event) {
    event.preventDefault()
    setActionError('')
    try {
      await onCreate({ libelle: subtaskDraft.trim(), parentTacheId: task.id })
      setSubtaskDraft('')
    } catch (error) {
      setActionError(error.message || 'Impossible d’ajouter le sous-tâche.')
    }
  }

  return (
    <article className="candidate-kanban__card">
      {task.titreProjet && <span className="candidate-kanban__project">{task.titreProjet}</span>}
      {editing ? (
        <form className="candidate-kanban__edit" onSubmit={saveEdit}>
          <input aria-label="Modifier la tâche" onChange={(event) => setDraft(event.target.value)} required value={draft} />
          <button type="submit">Enregistrer</button>
          <button onClick={() => { setDraft(task.libelle); setEditing(false) }} type="button">Annuler</button>
        </form>
      ) : (
        <>
          <div className="candidate-kanban__card-heading">
            <strong>{task.libelle}</strong>
            <TaskStatusAction task={task} onChange={onChangeStatus} mentorMode={mentorMode} />
          </div>
          {mentorMode && (
            <div className="candidate-kanban__mentor-actions">
              <button onClick={() => setEditing(true)} type="button">Modifier</button>
              <button onClick={async () => {
                setActionError('')
                try {
                  await onDelete(task.id)
                } catch (error) {
                  setActionError(error.message || 'Impossible de supprimer la tâche.')
                }
              }} type="button">Supprimer</button>
            </div>
          )}
        </>
      )}
      {subtasks.length > 0 && (
        <ul className="candidate-kanban__subtasks">
          {subtasks.map((subtask) => (
            <li key={subtask.id}>
              <span>{subtask.libelle}</span>
              <TaskStatusAction task={subtask} onChange={onChangeStatus} mentorMode={mentorMode} />
              {mentorMode && (
                <button aria-label={`Supprimer le sous-tâche ${subtask.libelle}`} onClick={async () => {
                  setActionError('')
                  try {
                    await onDelete(subtask.id)
                  } catch (error) {
                    setActionError(error.message || 'Impossible de supprimer le sous-tâche.')
                  }
                }} type="button">×</button>
              )}
            </li>
          ))}
        </ul>
      )}
      {mentorMode && (
        <form className="candidate-kanban__add-subtask" onSubmit={addSubtask}>
          <input aria-label={`Nouveau sous-tâche pour ${task.libelle}`} onChange={(event) => setSubtaskDraft(event.target.value)} placeholder="+ Ajouter un sous-tâche" required value={subtaskDraft} />
          <button aria-label="Ajouter le sous-tâche" type="submit">+</button>
        </form>
      )}
      {actionError && <p className="dashboard-form-error" role="alert">{actionError}</p>}
    </article>
  )
}

export default function CandidateKanban({
  tasks, loading = false, error = '', mentorMode = false, onChangeStatus, onCreate, onUpdate, onDelete,
}) {
  const [newTask, setNewTask] = useState('')
  const [actionError, setActionError] = useState('')
  const roots = tasks.filter((task) => task.parentTacheId == null)
  const childrenByParent = new Map()
  tasks.filter((task) => task.parentTacheId != null).forEach((task) => {
    const children = childrenByParent.get(task.parentTacheId) || []
    children.push(task)
    childrenByParent.set(task.parentTacheId, children)
  })

  async function addTask(event) {
    event.preventDefault()
    setActionError('')
    try {
      await onCreate({ libelle: newTask.trim(), parentTacheId: null })
      setNewTask('')
    } catch (error) {
      setActionError(error.message || 'Impossible d’ajouter la tâche.')
    }
  }

  return (
    <section aria-label="Tableau Kanban des tâches" className={`candidate-kanban${mentorMode ? ' candidate-kanban--mentor' : ''}`}>
      {mentorMode && (
        <form className="candidate-kanban__new-task" onSubmit={addTask}>
          <input aria-label="Nouvelle tâche" onChange={(event) => setNewTask(event.target.value)} placeholder="Planifier une tâche..." required value={newTask} />
          <button className="dashboard-button" type="submit">+ Ajouter une tâche</button>
        </form>
      )}
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      {actionError && <p className="dashboard-form-error" role="alert">{actionError}</p>}
      {loading ? <p className="dashboard-message">Chargement des tâches…</p> : (
        <div className="candidate-kanban__columns">
          {COLUMNS.map(({ status, label, tone }) => {
            const columnTasks = roots.filter((task) => task.statut === status)
            const count = columnTasks.length
            return (
              <section className={`candidate-kanban__column candidate-kanban__column--${tone}`} key={status}>
                <header>
                  <h3>{label}</h3>
                  <span>{count}</span>
                </header>
                <div className="candidate-kanban__column-content">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      mentorMode={mentorMode}
                      onChangeStatus={onChangeStatus}
                      onCreate={async (...args) => { setActionError(''); return onCreate(...args) }}
                      onDelete={async (id) => {
                        setActionError('')
                        try {
                          await onDelete(id)
                        } catch (error) {
                          setActionError(error.message || 'Impossible de supprimer la tâche.')
                          throw error
                        }
                      }}
                      onUpdate={async (...args) => { setActionError(''); return onUpdate(...args) }}
                      subtasks={childrenByParent.get(task.id) || []}
                      task={task}
                    />
                  ))}
                  {columnTasks.length === 0 && <p className="candidate-kanban__empty">Aucune tâche</p>}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </section>
  )
}
