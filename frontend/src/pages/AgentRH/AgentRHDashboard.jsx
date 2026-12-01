import { useLocation } from 'react-router-dom'
import DashboardOverview from './DashboardOverview.jsx'
import ProjectsSection from './ProjectsSection.jsx'
import CandidaturesSection from './CandidaturesSection.jsx'
import { useRoleDashboard } from '../useRoleDashboard.js'
import '../Dashboard.css'

export default function AgentRHDashboard() {
  const location = useLocation()
  const d = useRoleDashboard('AGENT_RH')

  if (d.loading) return <main className="role-dashboard"><p className="dashboard-message">Chargement du tableau de bord…</p></main>
  if (d.error) return <main className="role-dashboard"><p className="dashboard-message dashboard-message--error" role="alert">{d.error}</p></main>

  const isProjectPage = location.pathname.endsWith('/projets')
  const isApplicationPage = location.pathname.endsWith('/candidatures')

  return (
    <main className="role-dashboard">
      <div className="dashboard-shell">
        {isProjectPage ? (
          <ProjectsSection onSelect={d.setSelectedProjectId} projects={d.projects} selectedProjectId={d.selectedProjectId} />
        ) : isApplicationPage ? (
          <CandidaturesSection applications={d.applications} onSelect={d.setSelectedApplicationId} projects={d.projects} selectedApplicationId={d.selectedApplicationId} />
        ) : (
          <DashboardOverview applications={d.applications} isMentor={false} maxMonthly={d.maxMonthly} monthly={d.monthly} projects={d.projects} stats={d.stats} />
        )}
      </div>
    </main>
  )
}
