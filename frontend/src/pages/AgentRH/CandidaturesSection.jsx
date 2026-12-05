import ApplicationPalette from '../../components/dashboard/ApplicationPalette.jsx'

export default function CandidaturesSection({
  applications, projects, selectedApplicationId, onSelect, competences, niveauxEtudes,
  editable,
}) {
  return (
    <section className="dashboard-page">
      <ApplicationPalette
        applications={applications}
        competences={competences}
        editable={editable}
        niveauxEtudes={niveauxEtudes}
        onSelect={onSelect}
        projects={projects}
        selectedApplicationId={selectedApplicationId}
      />
    </section>
  )
}
