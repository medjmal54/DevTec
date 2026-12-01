import ApplicationPalette from '../../components/dashboard/ApplicationPalette.jsx'

export default function CandidaturesSection({ applications, projects, selectedApplicationId, onSelect }) {
  return (
    <section className="dashboard-page">
      <div className="dashboard-page__heading">
        <div><h2>Candidatures</h2><p>{applications.length} candidature{applications.length > 1 ? 's' : ''} au total</p></div>
      </div>
      <ApplicationPalette applications={applications} onSelect={onSelect} projects={projects} selectedApplicationId={selectedApplicationId} />
    </section>
  )
}
