export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export async function fetchJson(path) {
  const response = await fetch(`${API_URL}${path}`, { credentials: 'include' })
  if (!response.ok) throw new Error(`Impossible de charger les données (${response.status}).`)
  return response.json()
}

export function normalizeProject(project) {
  return {
    ...project,
    title: project.title || project.titre || 'Projet sans titre',
    description: project.description || project.objectifs || '',
    dateDebut: project.dateDebut || project.startDate || null,
    dateFin: project.dateFin || project.endDate || null,
  }
}

export function getApplicationStatus(application) {
  const status = String(application.statut || application.status || '').toLocaleLowerCase('fr')
  if (status.includes('accept')) return 'Acceptée'
  if (status.includes('refus')) return 'Refusée'
  return 'En attente'
}

export function getApplicationDate(application) {
  return application.dateCandidature || application.applicationDate || null
}

export function formatDate(date) {
  if (!date) return '—'
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime())
    ? '—'
    : new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed)
}

export function isProjectActive(project, today = new Date().toISOString().slice(0, 10)) {
  return Boolean(project.dateDebut && project.dateFin && project.dateDebut <= today && project.dateFin >= today)
}

export function buildMonthlyApplications(applications) {
  const now = new Date()
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
    const count = applications.filter((a) => (getApplicationDate(a) || '').slice(0, 7) === key).length
    return { key, label: new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(month), count }
  })
}

export function getStatusClass(status) {
  if (status === 'Acceptée') return 'accepted'
  if (status === 'Refusée') return 'rejected'
  return 'pending'
}
