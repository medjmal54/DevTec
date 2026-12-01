import ProjectPalette from '../../components/dashboard/ProjectPalette.jsx'

export default function ProjectsSection({ projects, selectedProjectId, onSelect }) {
  return (
    <section className="dashboard-page">
      <div className="dashboard-page__heading">
        <div><h2>Projets</h2><p>{projects.length} projet{projects.length > 1 ? 's' : ''} au total</p></div>
      </div>
      <ProjectPalette onSelect={onSelect} projects={projects} selectedProjectId={selectedProjectId} />
    </section>
  )
}
