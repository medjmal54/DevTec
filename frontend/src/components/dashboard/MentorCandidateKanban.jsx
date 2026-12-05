import { useEffect, useState } from 'react'
import CandidateKanban from './CandidateKanban.jsx'
import { fetchJson, requestJson } from '../../utils/dashboard'

export default function MentorCandidateKanban({ application }) {
  const [tasks, setTasks] = useState([])
  const [loadedForId, setLoadedForId] = useState(null)
  const [error, setError] = useState('')
  const loading = loadedForId !== application.id

  useEffect(() => {
    let active = true
    fetchJson(`/api/taches/candidature/${application.id}`)
      .then((result) => {
        if (active) {
          setTasks(result)
          setError('')
          setLoadedForId(application.id)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || 'Impossible de charger le tableau des tâches.')
          setLoadedForId(application.id)
        }
      })
    return () => { active = false }
  }, [application.id])

  async function createTask(data) {
    setError('')
    try {
      const saved = await requestJson(`/api/taches/candidature/${application.id}`, { method: 'POST', body: data })
      setTasks((current) => [...current, saved])
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’ajouter la tâche.')
      throw requestError
    }
  }

  async function updateTask(id, data) {
    setError('')
    try {
      const saved = await requestJson(`/api/taches/${id}`, { method: 'PUT', body: data })
      setTasks((current) => current.map((task) => task.id === id ? saved : task))
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier la tâche.')
      throw requestError
    }
  }

  async function changeStatus(id, statut) {
    setError('')
    try {
      const saved = await requestJson(`/api/taches/${id}/statut`, { method: 'PATCH', body: { statut } })
      setTasks((current) => current.map((task) => task.id === id ? saved : task))
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier le statut.')
      throw requestError
    }
  }

  async function deleteTask(id) {
    setError('')
    try {
      await requestJson(`/api/taches/${id}`, { method: 'DELETE' })
      setTasks((current) => current.filter((task) => task.id !== id && task.parentTacheId !== id))
    } catch (requestError) {
      setError(requestError.message || 'Impossible de supprimer la tâche.')
      throw requestError
    }
  }

  return (
    <div className="mentor-candidate-kanban">
      <div className="mentor-candidate-kanban__heading">
        <div>
          <span className="dashboard-palette__code">SUIVI INDIVIDUEL</span>
          <h3>{application.nomCandidat}</h3>
          <p>{application.titreProjet || 'Projet de stage'}</p>
        </div>
      </div>
      <CandidateKanban
        error={error}
        loading={loading}
        mentorMode
        onChangeStatus={changeStatus}
        onCreate={createTask}
        onDelete={deleteTask}
        onUpdate={updateTask}
        tasks={tasks}
      />
    </div>
  )
}
