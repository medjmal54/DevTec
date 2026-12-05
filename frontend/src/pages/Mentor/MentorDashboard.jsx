import { useLocation } from 'react-router-dom'
import MentorOverviewSection from './OverviewSection.jsx'
import ProjectsSection from './ProjectsSection.jsx'
import CandidaturesSection from './CandidaturesSection.jsx'
import GestionSection from '../AgentRH/GestionSection.jsx'
import { useRoleDashboard } from '../useRoleDashboard.js'
import '../Dashboard.css'

export default function MentorDashboard() {
  const location = useLocation()
  const paletteRoute = location.pathname.endsWith('/projets')
    ? 'projets'
    : location.pathname.endsWith('/candidatures')
      ? 'candidatures'
      : null
  const isManagementPage = location.pathname.endsWith('/gestion')
  const d = useRoleDashboard('MENTOR', { managementRoute: isManagementPage, paletteRoute })

  if (d.loading) return <main className="role-dashboard"><p className="dashboard-message">Chargement du tableau de bord…</p></main>
  if (d.error) return <main className="role-dashboard"><p className="dashboard-message dashboard-message--error" role="alert">{d.error}</p></main>

  const isProjectPage = location.pathname.endsWith('/projets')
  const isApplicationPage = location.pathname.endsWith('/candidatures')
  const isPalettePage = isProjectPage || isApplicationPage || isManagementPage

  return (
    <main className={`role-dashboard${isPalettePage ? ' role-dashboard--palette' : ''}${isPalettePage ? ' role-dashboard--full-palette' : ''}`}>
      <div className="dashboard-shell">
        {!isPalettePage && <div className="dashboard-heading">
          <div><p className="dashboard-eyebrow">ESPACE MENTOR</p><h1>Bonjour, {d.user?.login || 'Mentor'}</h1></div>
        </div>}
        {isProjectPage ? (
          <ProjectsSection
            competences={d.competences}
            mentorId={d.user?.mentorId}
            niveauxEtudes={d.niveauxEtudes}
            onCreate={d.createProject}
            onSelect={d.setSelectedProjectId}
            onUpdate={d.updateProject}
            projects={d.projects}
            selectedProjectId={d.selectedProjectId}
          />
        ) : isApplicationPage ? (
          <CandidaturesSection applications={d.applications} onSelect={d.setSelectedApplicationId} projects={d.projects} selectedApplicationId={d.selectedApplicationId} />
        ) : isManagementPage ? (
          <GestionSection />
        ) : (
          <MentorOverviewSection applications={d.applications} maxMonthly={d.maxMonthly} monthly={d.monthly} projects={d.projects} stats={d.stats} />
        )}
      </div>
    </main>
  )
}
