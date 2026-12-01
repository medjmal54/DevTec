import { useState } from 'react'
import { formatDate, isProjectActive } from '../../utils/dashboard'

export default function ProjectPalette({ projects, selectedProjectId, onSelect }) {
  const [query, setQuery] = useState('')
  const [periodFilter, setPeriodFilter] = useState('all')
  const today = new Date().toISOString().slice(0, 10)
  const visible = projects.filter((project) => {
    const text = `${project.title} ${project.description}`.toLocaleLowerCase('fr')
    const matchesQuery = text.includes(query.toLocaleLowerCase('fr'))
    const active = isProjectActive(project, today)
    return matchesQuery && (periodFilter === 'all' || (periodFilter === 'active' ? active : !active))
  })
  const selected = visible.find((p) => p.id === selectedProjectId) || visible[0]

  if (!visible.length && !query && periodFilter === 'all') {
    return <p className="dashboard-empty">Aucun projet à afficher.</p>
  }

  return (
    <div className="dashboard-palette-shell">
      <div className="dashboard-palette__toolbar">
        <label className="dashboard-palette__search">
          <span aria-hidden="true">⌕</span>
          <input onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un projet..." type="search" value={query} />
        </label>
        <label className="dashboard-palette__filter">
          <span className="dashboard-visually-hidden">Filtrer les projets</span>
          <select onChange={(e) => setPeriodFilter(e.target.value)} value={periodFilter}>
            <option value="all">Tous les projets</option>
            <option value="active">En cours</option>
            <option value="finished">Terminés ou à venir</option>
          </select>
        </label>
      </div>
      <div className="dashboard-palette">
        <section aria-label="Palette des projets" className="dashboard-palette__sidebar">
          <div className="dashboard-palette__sidebar-heading">
            <h3>Liste des projets</h3>
            <span>{visible.length} sur {projects.length}</span>
          </div>
          <ul aria-label="Liste des projets" className="dashboard-palette__list">
            {visible.map((project) => {
              const isSelected = project.id === selected?.id
              return (
                <li key={project.id}>
                  <button aria-pressed={isSelected} className={`dashboard-palette__item${isSelected ? ' is-selected' : ''}`} onClick={() => onSelect(project.id)} type="button">
                    <span aria-hidden="true" className="dashboard-palette__item-icon">P</span>
                    <span className="dashboard-palette__item-copy">
                      <strong>{project.title}</strong>
                      <span>{project.dateDebut && project.dateFin ? `${formatDate(project.dateDebut)} – ${formatDate(project.dateFin)}` : project.period || 'Période non renseignée'}</span>
                    </span>
                    <span aria-hidden="true" className="dashboard-palette__chevron">›</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="dashboard-palette__list-footer">{visible.length} projet{visible.length > 1 ? 's' : ''} affiché{visible.length > 1 ? 's' : ''}</p>
        </section>
        {selected ? (
          <article aria-live="polite" className="dashboard-palette__detail">
            <div className="dashboard-palette__detail-banner">
              <span className="dashboard-palette__code">PROJET DE STAGE</span>
              <span className={`dashboard-status ${isProjectActive(selected, today) ? 'dashboard-status--accepted' : 'dashboard-status--neutral'}`}>
                {isProjectActive(selected, today) ? 'En cours' : 'Hors période'}
              </span>
              <h3>{selected.title}</h3>
              <p className="dashboard-palette__period">
                {selected.dateDebut && selected.dateFin ? `${formatDate(selected.dateDebut)} – ${formatDate(selected.dateFin)}` : selected.period || 'Période non renseignée'}
              </p>
            </div>
            <div className="dashboard-palette__detail-content">
              <div className="dashboard-detail-section">
                <h4>Objectifs et description</h4>
                <p>{selected.description || 'Aucune description renseignée.'}</p>
              </div>
              {selected.niveauxEtudesIds?.length > 0 && (
                <div className="dashboard-detail-section">
                  <h4>Niveaux d’études concernés</h4>
                  <div className="dashboard-detail-tags">{selected.niveauxEtudesIds.map((id) => <span key={id}>Niveau {id}</span>)}</div>
                </div>
              )}
              {selected.competencesProjet?.length > 0 && (
                <div className="dashboard-detail-section">
                  <h4>Compétences clés</h4>
                  <div className="dashboard-detail-tags">{selected.competencesProjet.map((c) => <span key={c.id}>Compétence {c.competenceId}</span>)}</div>
                </div>
              )}
            </div>
          </article>
        ) : (
          <p className="dashboard-empty dashboard-palette__no-selection">Aucun projet ne correspond à ces filtres.</p>
        )}
      </div>
    </div>
  )
}
