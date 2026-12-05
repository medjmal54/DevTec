import { useLocation } from 'react-router-dom'
import DashboardOverview from './DashboardOverview.jsx'
import ProjectsSection from './ProjectsSection.jsx'
import CandidaturesSection from './CandidaturesSection.jsx'
import ConventionsSection from './ConventionsSection.jsx'
import { useRoleDashboard } from '../useRoleDashboard.js'
import '../Dashboard.css'

export default function AgentRHDashboard() {
  const location = useLocation()
  const paletteRoute = location.pathname.endsWith('/projets')
    ? 'projets'
    : location.pathname.endsWith('/candidatures')
      ? 'candidatures'
      : location.pathname.endsWith('/conventions')
        ? 'conventions'
        : null
  const d = useRoleDashboard('AGENT_RH', { paletteRoute })

  if (d.loading) return <main className="role-dashboard"><p className="dashboard-message">Chargement du tableau de bord…</p></main>
  if (d.error) return <main className="role-dashboard"><p className="dashboard-message dashboard-message--error" role="alert">{d.error}</p></main>

  const isProjectPage = location.pathname.endsWith('/projets')
  const isApplicationPage = location.pathname.endsWith('/candidatures')
  const isConventionPage = location.pathname.endsWith('/conventions')

  return (
    <main className={`role-dashboard${isProjectPage || isApplicationPage || isConventionPage ? ' role-dashboard--palette' : ''}${isProjectPage || isApplicationPage || isConventionPage ? ' role-dashboard--full-palette' : ''}`}>
      <div className="dashboard-shell">
        {isProjectPage ? (
          <ProjectsSection
            competences={d.competences}
            mentors={d.mentors}
            niveauxEtudes={d.niveauxEtudes}
            onCreate={d.createProject}
            onSelect={d.setSelectedProjectId}
            onUpdate={d.updateProject}
            onValidate={d.validateProject}
            onCancelProject={d.cancelProject}
            projects={d.projects}
            selectedProjectId={d.selectedProjectId}
          />
        ) : isApplicationPage ? (
          <CandidaturesSection
            applications={d.applications}
            competences={d.competences}
            editable
            niveauxEtudes={d.niveauxEtudes}
            onSelect={d.setSelectedApplicationId}
            projects={d.projects}
            selectedApplicationId={d.selectedApplicationId}
          />
        ) : isConventionPage ? (
          <ConventionsSection
            conventions={d.conventions}
            onUpdate={d.updateConvention}
          />
        ) : (
          <>
            <div className="dashboard-heading">
              <div>
                <h1>Bonjour, {d.user?.login || 'Agent RH'}</h1>
              </div>
            </div>
            <DashboardOverview applications={d.applications} isMentor={false} maxMonthly={d.maxMonthly} monthly={d.monthly} projects={d.projects} stats={d.stats} />
          </>
        )}
      </div>
    </main>
  )
}
