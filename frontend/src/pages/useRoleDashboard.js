import { useEffect, useMemo, useState } from 'react'
import { buildMonthlyApplications, fetchJson, getApplicationStatus, isProjectActive, normalizeProject } from '../utils/dashboard'

export function useRoleDashboard(role) {
  const isMentor = role === 'MENTOR'
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [applications, setApplications] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [selectedApplicationId, setSelectedApplicationId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const demoProjects = localStorage.getItem('demoProjects')
        if (demoProjects) {
          const parsed = JSON.parse(demoProjects)
          if (!Array.isArray(parsed)) throw new Error('Les données de démonstration sont invalides.')
          const normalized = parsed.map(normalizeProject)
          const demoApplications = normalized.map((project, index) => ({
            id: index + 1, nomCandidat: `Candidat ${index + 1}`, email: `candidat${index + 1}@example.com`,
            projetStageId: project.id, dateCandidature: new Date().toISOString().slice(0, 10), statut: 'EnAttente',
          }))
          if (active) {
            setUser({ login: localStorage.getItem('userName') || (isMentor ? 'Mentor' : 'Agent RH') })
            setProjects(normalized); setApplications(demoApplications)
          }
          return
        }
        const account = await fetchJson('/api/auth/me')
        if (isMentor && !account.mentorId) throw new Error('Aucun compte mentor n’est associé à cet utilisateur.')
        const [projectData, applicationData] = await Promise.all([
          fetchJson(isMentor ? '/api/projets-stage/mentor' : '/api/projets-stage'),
          fetchJson(isMentor ? '/api/candidatures/mentor' : '/api/candidatures'),
        ])
        if (!Array.isArray(projectData) || !Array.isArray(applicationData)) throw new Error('Le format des données reçues est invalide.')
        if (active) { setUser(account); setProjects(projectData.map(normalizeProject)); setApplications(applicationData) }
      } catch (e) { if (active) setError(e.message || 'Une erreur est survenue pendant le chargement.') }
      finally { if (active) setLoading(false) }
    }
    load()
    return () => { active = false }
  }, [isMentor])

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const pending = applications.filter((a) => getApplicationStatus(a) === 'En attente').length
    const accepted = applications.filter((a) => getApplicationStatus(a) === 'Acceptée').length
    const rejected = applications.filter((a) => getApplicationStatus(a) === 'Refusée').length
    const decided = accepted + rejected
    return {
      activeProjects: projects.filter((p) => isProjectActive(p, today)).length,
      totalApplications: applications.length, pending, accepted,
      acceptanceRate: decided ? Math.round((accepted / decided) * 100) : 0,
      acceptedApplications: accepted, statuses: { pending, accepted, rejected },
    }
  }, [applications, projects])

  const monthly = useMemo(() => buildMonthlyApplications(applications), [applications])
  const maxMonthly = Math.max(...monthly.map((m) => m.count), 1)

  return { isMentor, user, projects, applications, selectedProjectId, setSelectedProjectId, selectedApplicationId, setSelectedApplicationId, loading, error, stats, monthly, maxMonthly }
}
