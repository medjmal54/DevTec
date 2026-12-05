import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CandidateKanban from '../../components/dashboard/CandidateKanban.jsx'
import { useAppState } from '../../state/useAppState.js'
import { fetchJson, requestJson } from '../../utils/dashboard'
import '../Dashboard.css'
import './CandidateDashboard.css'

export default function CandidateDashboard() {
  const { user, logout } = useAppState()
  const [tasks, setTasks] = useState([])
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const loading = !loaded

  useEffect(() => {
    let active = true
    fetchJson('/api/taches/candidat')
      .then((result) => {
        if (active) {
          setTasks(result)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Impossible de charger vos tâches.')
      })
      .finally(() => {
        if (active) setLoaded(true)
      })
    return () => { active = false }
  }, [])

  async function changeStatus(id, statut) {
    setError('')
    try {
      const saved = await requestJson(`/api/taches/${id}/statut`, { method: 'PATCH', body: { statut } })
      setTasks((current) => current.map((task) => task.id === id ? saved : task))
    } catch (requestError) {
      setError(requestError.message || 'Impossible de mettre à jour le statut.')
      throw requestError
    }
  }

  async function handleLogout() {
    try {
      await logout()
      window.location.assign('/login')
    } catch (logoutError) {
      setError(logoutError.message || 'Impossible de se déconnecter.')
    }
  }

  return (
    <main className="role-dashboard candidate-dashboard">
      <header className="candidate-dashboard__header">
        <Link aria-label="DevTec Stages" to="/">
          <img alt="DevTec Stages" src="/devtec-logo.png" />
        </Link>
        <div>
          <span>{user?.login}</span>
          <button className="dashboard-button dashboard-button--outline" onClick={handleLogout} type="button">Déconnexion</button>
        </div>
      </header>
      <section className="candidate-dashboard__content">
        <p className="dashboard-eyebrow">ESPACE CANDIDAT</p>
        <h1>Mon suivi de stage</h1>
        <p className="candidate-dashboard__intro">Retrouvez ici les tâches confiées par votre mentor et mettez à jour leur avancement.</p>
        <CandidateKanban error={error} loading={loading} onChangeStatus={changeStatus} tasks={tasks} />
      </section>
    </main>
  )
}
