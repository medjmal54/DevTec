import { useEffect, useMemo, useState } from 'react'
import { buildMonthlyApplications, fetchJson, getApplicationStatus, isProjectActive, normalizeProject, requestJson } from '../utils/dashboard'
import { useAppState } from '../state/useAppState.js'

export function useRoleDashboard(role, { paletteRoute = null, managementRoute = false } = {}) {
  const { user: account, status: authStatus } = useAppState()
  const isMentor = role === 'MENTOR'
  const isProjectPalette = paletteRoute === 'projets'
  const isApplicationPalette = paletteRoute === 'candidatures'
  const isConventionPalette = paletteRoute === 'conventions'
  const isPaletteRoute = isProjectPalette || isApplicationPalette || isConventionPalette
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [applications, setApplications] = useState([])
  const [conventions, setConventions] = useState([])
  const [competences, setCompetences] = useState([])
  const [niveauxEtudes, setNiveauxEtudes] = useState([])
  const [mentors, setMentors] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [selectedApplicationId, setSelectedApplicationId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (authStatus === 'loading') {
      return () => { active = false }
    }

    async function load() {
      try {
        if (authStatus !== 'authenticated' || !account) {
          throw new Error('Votre session a expiré. Veuillez vous reconnecter.')
        }
        if (isMentor && !account.mentorId) throw new Error('Aucun compte mentor n’est associé à cet utilisateur.')
        if (account.role !== role) throw new Error('Ce compte ne possède pas le rôle requis pour cet espace.')
        if (managementRoute) {
          if (active) setUser(account)
          return
        }
        const [projectData, applicationData, competenceData, niveauData, conventionData, mentorData] = await Promise.all([
          isProjectPalette || isConventionPalette
            ? Promise.resolve([])
            : fetchJson(isMentor ? '/api/projets-stage/mentor' : '/api/projets-stage'),
          isPaletteRoute
            ? Promise.resolve([])
            : fetchJson(isMentor ? '/api/candidatures/mentor' : isConventionPalette ? '/api/candidatures/statut/Acceptee' : '/api/candidatures'),
          fetchJson('/api/competences'),
          fetchJson('/api/niveaux-etudes'),
          isMentor || isProjectPalette || isApplicationPalette ? Promise.resolve([]) : fetchJson('/api/conventions'),
          isMentor || !isProjectPalette ? Promise.resolve([]) : fetchJson('/api/mentors'),
        ])
        if (![projectData, applicationData, competenceData, niveauData, conventionData, mentorData].every(Array.isArray)) {
          throw new Error('Le format des données reçues est invalide.')
        }
        if (active) {
          setUser(account)
          setProjects(projectData.map(normalizeProject))
          setApplications(applicationData)
          setCompetences(competenceData)
          setNiveauxEtudes(niveauData)
          setConventions(conventionData)
          setMentors(mentorData)
        }
      } catch (e) {
        if (active) setError(e.message || 'Une erreur est survenue pendant le chargement.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [account, authStatus, isApplicationPalette, isConventionPalette, isMentor, isPaletteRoute, isProjectPalette, managementRoute, role])

  async function refresh() {
    const [projectData, applicationData, conventionData] = await Promise.all([
      isProjectPalette || isConventionPalette
        ? Promise.resolve(null)
        : fetchJson(isMentor ? '/api/projets-stage/mentor' : '/api/projets-stage'),
      isPaletteRoute
        ? Promise.resolve(null)
        : fetchJson(isMentor ? '/api/candidatures/mentor' : isConventionPalette ? '/api/candidatures/statut/Acceptee' : '/api/candidatures'),
      isMentor || isProjectPalette || isApplicationPalette ? Promise.resolve(null) : fetchJson('/api/conventions'),
    ])
    if (projectData) setProjects(projectData.map(normalizeProject))
    if (applicationData) setApplications(applicationData)
    if (conventionData) setConventions(conventionData)
  }

  async function createProject(project) {
    const saved = await requestJson('/api/projets-stage', { method: 'POST', body: project })
    await refresh()
    return saved
  }

  async function updateProject(id, project) {
    const saved = await requestJson(`/api/projets-stage/${id}`, { method: 'PUT', body: project })
    await refresh()
    return saved
  }

  async function validateProject(id, dates) {
    const saved = await requestJson(`/api/projets-stage/${id}/validate`, { method: 'PATCH', body: dates })
    await refresh()
    return saved
  }

  async function cancelProject(id) {
    const saved = await requestJson(`/api/projets-stage/${id}/annuler`, { method: 'PATCH' })
    await refresh()
    return saved
  }

  async function updateConvention(id, convention) {
    const saved = await requestJson(`/api/conventions/${id}`, { method: 'PUT', body: convention })
    await refresh()
    return saved
  }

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

  return {
    isMentor, user, projects, applications, conventions, competences, niveauxEtudes, mentors,
    selectedProjectId, setSelectedProjectId, selectedApplicationId, setSelectedApplicationId,
    loading, error, stats, monthly, maxMonthly,
    createProject, updateProject, validateProject, cancelProject, updateConvention,
  }
}
