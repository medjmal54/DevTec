import ProjectPalette from '../../components/dashboard/ProjectPalette.jsx'

export default function ProjectsSection({
  projects, selectedProjectId, onSelect, competences, niveauxEtudes, mentors, isMentor,
  mentorId, onCreate, onUpdate, onValidate, onCancelProject,
}) {
  return (
    <section className="dashboard-page">
      <ProjectPalette
        canValidate={!isMentor}
        competences={competences}
        editable={isMentor}
        isMentor={isMentor}
        mentorId={mentorId}
        mentors={mentors}
        niveauxEtudes={niveauxEtudes}
        onCreate={onCreate}
        onSelect={onSelect}
        onUpdate={onUpdate}
        onValidate={onValidate}
        onCancelProject={onCancelProject}
        projects={projects}
        selectedProjectId={selectedProjectId}
      />
    </section>
  )
}
