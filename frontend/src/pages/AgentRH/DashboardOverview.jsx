import StatCard from '../../components/StatCard/StatCard.jsx'

const STATUSES = ['En attente', 'Acceptée', 'Refusée']

export default function DashboardOverview({ isMentor, projects, applications, stats, monthly, maxMonthly }) {
  return (
    <>
      <section aria-label="Indicateurs clés" className="dashboard-stats">
        {isMentor ? (
          <>
            <StatCard label="Projets suivis" value={projects.length} />
            <StatCard label="Candidatures reçues" value={applications.length} />
            <StatCard label="À traiter" value={stats.pending} />
            <StatCard label="Candidats acceptés" value={stats.acceptedApplications} />
          </>
        ) : (
          <>
            <StatCard label="Projets actifs" value={stats.activeProjects} />
            <StatCard label="Candidatures reçues" value={stats.totalApplications} />
            <StatCard label="À traiter" value={stats.pending} />
            <StatCard label="Taux d’acceptation" value={`${stats.acceptanceRate} %`} />
          </>
        )}
      </section>

      <div className="dashboard-overview-grid">
        <section className="dashboard-panel dashboard-panel--chart">
          <div className="dashboard-panel__heading"><div><h2>Évolution des candidatures</h2></div></div>
          <div aria-label="Nombre de candidatures par mois" className="dashboard-chart">
            {monthly.map((month) => (
              <div className="dashboard-chart__column" key={month.key}>
                <span className="dashboard-chart__value">{month.count}</span>
                <div className="dashboard-chart__track">
                  <span className="dashboard-chart__bar" style={{ height: `${Math.max((month.count / maxMonthly) * 100, month.count ? 12 : 4)}%` }} />
                </div>
                <span className="dashboard-chart__label">{month.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel__heading"><div><h2>État des candidatures</h2></div></div>
          <div className="dashboard-breakdown">
            {STATUSES.map((status) => {
              const key = status === 'En attente' ? 'pending' : status === 'Acceptée' ? 'accepted' : 'rejected'
              const count = stats.statuses[key]
              const pct = applications.length ? Math.round((count / applications.length) * 100) : 0
              return (
                <div className="dashboard-breakdown__item" key={status}>
                  <div className="dashboard-breakdown__label"><span>{status}</span><strong>{count}</strong></div>
                  <div className="dashboard-breakdown__track"><span className={`dashboard-breakdown__bar dashboard-breakdown__bar--${key}`} style={{ width: `${pct}%` }} /></div>
                </div>
              )
            })}
          </div>
          <p className="dashboard-breakdown__total">{applications.length} candidature{applications.length > 1 ? 's' : ''} au total</p>
        </section>
      </div>
    </>
  )
}
