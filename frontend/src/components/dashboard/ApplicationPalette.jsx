import { useState } from 'react'
import { formatDate, getApplicationDate, getApplicationStatus, getStatusClass } from '../../utils/dashboard'

export default function ApplicationPalette({ applications, projects, selectedApplicationId, onSelect }) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const projectNames = new Map(projects.map((p) => [String(p.id), p.title]))
  const visible = applications.filter((app) => {
    const projectName = projectNames.get(String(app.projetStageId ?? app.projetId)) || ''
    const text = `${app.nomCandidat || ''} ${app.email || ''} ${projectName}`.toLocaleLowerCase('fr')
    return text.includes(query.toLocaleLowerCase('fr')) && (statusFilter === 'all' || getApplicationStatus(app) === statusFilter)
  })
  const selected = visible.find((a) => a.id === selectedApplicationId) || visible[0]

  if (!visible.length && !query && statusFilter === 'all') {
    return <p className="dashboard-empty">Aucune candidature pour le moment.</p>
  }

  return (
    <div className="dashboard-palette-shell">
      <div className="dashboard-palette__toolbar">
        <label className="dashboard-palette__search">
          <span aria-hidden="true">⌕</span>
          <input onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un candidat ou un projet..." type="search" value={query} />
        </label>
        <label className="dashboard-palette__filter">
          <span className="dashboard-visually-hidden">Filtrer les candidatures par statut</span>
          <select onChange={(e) => setStatusFilter(e.target.value)} value={statusFilter}>
            <option value="all">Tous les statuts</option>
            <option value="En attente">En attente</option>
            <option value="Acceptée">Acceptées</option>
            <option value="Refusée">Refusées</option>
          </select>
        </label>
      </div>
      <div className="dashboard-palette">
        <section aria-label="Palette des candidatures" className="dashboard-palette__sidebar">
          <div className="dashboard-palette__sidebar-heading">
            <h3>Palette de candidatures</h3>
            <span>{visible.length} sur {applications.length}</span>
          </div>
          <ul aria-label="Liste des candidatures" className="dashboard-palette__list">
            {visible.map((app) => {
              const isSelected = app.id === selected?.id
              const status = getApplicationStatus(app)
              return (
                <li key={app.id}>
                  <button aria-pressed={isSelected} className={`dashboard-palette__item${isSelected ? ' is-selected' : ''}`} onClick={() => onSelect(app.id)} type="button">
                    <span aria-hidden="true" className="dashboard-palette__item-icon dashboard-palette__item-icon--candidate">{(app.nomCandidat || 'C').charAt(0).toLocaleUpperCase('fr')}</span>
                    <span className="dashboard-palette__item-copy">
                      <strong>{app.nomCandidat || 'Candidat'}</strong>
                      <span>{projectNames.get(String(app.projetStageId ?? app.projetId)) || 'Projet de stage'}</span>
                    </span>
                    <span className={`dashboard-status dashboard-status--${getStatusClass(status)}`}>{status}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="dashboard-palette__list-footer">{visible.length} candidature{visible.length > 1 ? 's' : ''} affichée{visible.length > 1 ? 's' : ''}</p>
        </section>
        {selected ? (
          <article aria-live="polite" className="dashboard-palette__detail">
            <div className="dashboard-palette__detail-banner">
              <span className="dashboard-palette__code">DOSSIER CANDIDAT #{selected.id}</span>
              <span className={`dashboard-status dashboard-status--${getStatusClass(getApplicationStatus(selected))}`}>{getApplicationStatus(selected)}</span>
              <h3>{selected.nomCandidat || 'Candidat'}</h3>
              <p className="dashboard-palette__period">{selected.email || 'Adresse e-mail non renseignée'}</p>
            </div>
            <div className="dashboard-palette__detail-content">
              <div className="dashboard-detail-section">
                <h4>Projet de stage</h4>
                <p>{projectNames.get(String(selected.projetStageId ?? selected.projetId)) || 'Projet de stage'}</p>
              </div>
              <div className="dashboard-detail-section">
                <h4>Date de candidature</h4>
                <p>{formatDate(getApplicationDate(selected))}</p>
              </div>
              {selected.niveauEtudesId && (
                <div className="dashboard-detail-section">
                  <h4>Niveau d’études</h4>
                  <p>{selected.niveauEtudes || `Niveau ${selected.niveauEtudesId}`}</p>
                </div>
              )}
              {selected.competenceIds?.length > 0 && (
                <div className="dashboard-detail-section">
                  <h4>Compétences déclarées</h4>
                  <div className="dashboard-detail-tags">{selected.competenceIds.map((id) => <span key={id}>Compétence {id}</span>)}</div>
                </div>
              )}
            </div>
          </article>
        ) : (
          <p className="dashboard-empty dashboard-palette__no-selection">Aucune candidature ne correspond à ces filtres.</p>
        )}
      </div>
    </div>
  )
}
