import ConventionPalette from '../../components/dashboard/ConventionPalette.jsx'

export default function ConventionsSection({ conventions, onUpdate }) {
  return (
    <section className="dashboard-page">
      <ConventionPalette conventions={conventions} onUpdate={onUpdate} />
    </section>
  )
}
