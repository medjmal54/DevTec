import { Fragment, useEffect, useState } from 'react'
import { fetchJson, formatDate, getApplicationDate, getApplicationStatus, getStatusClass, requestJson } from '../../utils/dashboard'
import MentorCandidateKanban from './MentorCandidateKanban.jsx'

export default function ApplicationPalette({
  projects, selectedApplicationId, onSelect, competences = [], niveauxEtudes = [],
  editable = false,
}) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [projectFilter, setProjectFilter] = useState('all')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [invitationLoading, setInvitationLoading] = useState(false)
  const [invitationMessage, setInvitationMessage] = useState('')
  const [invitationError, setInvitationError] = useState('')
  const [detailTabSelection, setDetailTabSelection] = useState({ applicationId: null, tab: 'dossier' })
  const projectNames = new Map(projects.map((project) => [String(project.id), project.title || project.titre]))
  const competenceNames = new Map(competences.map((competence) => [String(competence.id), competence.libelle]))
  const levelNames = new Map(niveauxEtudes.map((level) => [String(level.id), level.niveau]))
  const projectNameFor = (application) => projectNames.get(String(application.projetStageId ?? application.projetId))
    || application.titreProjet
    || 'Projet de stage'
  const projectKeyFor = (application) => String(application.projetStageId ?? application.projetId ?? application.titreProjet ?? 'none')
  const normalizedQuery = query.trim().toLocaleLowerCase('fr')
  const filteredApplications = items.filter((application) => {
    const status = getApplicationStatus(application)
    if (statusFilter !== 'all' && status !== statusFilter) return false
    if (projectFilter !== 'all' && projectKeyFor(application) !== String(projectFilter)) return false
    if (normalizedQuery) {
      const text = `${application.nomCandidat || ''} ${application.email || ''} ${projectNameFor(application)} ${status}`
        .toLocaleLowerCase('fr')
      if (!text.includes(normalizedQuery)) return false
    }
    return true
  })
  const sortedApplications = [...filteredApplications].sort((a, b) => (
    Number(b.score || 0) - Number(a.score || 0)
      || String(a.nomCandidat || '').localeCompare(String(b.nomCandidat || ''), 'fr')
  ))
  const groups = []
  sortedApplications.forEach((application) => {
    const key = projectKeyFor(application)
    let group = groups.find((entry) => entry.key === key)
    if (!group) {
      group = { key, title: projectNameFor(application), applications: [] }
      groups.push(group)
    }
    group.applications.push(application)
  })
  groups.sort((a, b) => a.title.localeCompare(b.title, 'fr'))
  const selected = sortedApplications.find((application) => application.id === selectedApplicationId) || sortedApplications[0]
  const isAccepted = selected && getApplicationStatus(selected) === 'Acceptée'
  const activeDetailTab = detailTabSelection.applicationId === selected?.id ? detailTabSelection.tab : 'dossier'

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const path = editable ? '/api/candidatures' : '/api/candidatures/mentor'
        const result = await fetchJson(path)
        if (!Array.isArray(result)) {
          throw new Error('Le format des données reçues est invalide.')
        }
        if (active) setItems(result)
      } catch (requestError) {
        if (active) setError(requestError.message || 'Impossible de charger les candidatures.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [editable])

  async function resendInvitation() {
    setInvitationLoading(true)
    setInvitationMessage('')
    setInvitationError('')
    try {
      const result = await requestJson(`/api/candidatures/${selected.id}/invitation`, { method: 'POST' })
      setInvitationMessage(result.message)
    } catch (error) {
      setInvitationError(error.message || 'Impossible d’envoyer le lien d’activation.')
    } finally {
      setInvitationLoading(false)
    }
  }

  return (
    <div className="dashboard-palette-shell">
      <div className="dashboard-palette__toolbar">
        <label className="dashboard-palette__search">
          <span aria-hidden="true">⌕</span>
          <input onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un candidat ou un projet..." type="search" value={query} />
        </label>
        <label className="dashboard-palette__filter">
          <span className="dashboard-visually-hidden">Filtrer les candidatures par projet</span>
          <select onChange={(event) => setProjectFilter(event.target.value)} value={projectFilter}>
            <option value="all">Tous les projets</option>
            {projects.map((project) => (
              <option key={project.id} value={String(project.id)}>{project.title || project.titre || 'Projet de stage'}</option>
            ))}
          </select>
        </label>
        <label className="dashboard-palette__filter">
          <span className="dashboard-visually-hidden">Filtrer les candidatures par statut</span>
          <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
            <option value="all">Tous les statuts</option>
            <option value="Acceptée">Acceptées</option>
            <option value="Refusée">Refusées</option>
          </select>
        </label>
      </div>
      <div className="dashboard-palette">
        <section aria-label="Palette des candidatures" className="dashboard-palette__sidebar">
          <div className="dashboard-palette__sidebar-heading">
            <h3>Palette de candidatures</h3>
            <span>{filteredApplications.length} candidature{filteredApplications.length === 1 ? '' : 's'}</span>
          </div>
          <ul aria-label="Liste des candidatures" className="dashboard-palette__list">
            {groups.map((group) => (
              <Fragment key={group.key}>
                <li className="dashboard-palette__group-heading">
                  <span>{group.title}</span>
                  <span>{group.applications.length}</span>
                </li>
                {group.applications.map((app) => {
                  const isSelected = app.id === selected?.id
                  const status = getApplicationStatus(app)
                  return (
                    <li key={app.id}>
                      <button aria-pressed={isSelected} className={`dashboard-palette__item${isSelected ? ' is-selected' : ''}`} onClick={() => onSelect(app.id)} type="button">
                        <span aria-hidden="true" className="dashboard-palette__item-icon dashboard-palette__item-icon--candidate">{(app.nomCandidat || 'C').charAt(0).toLocaleUpperCase('fr')}</span>
                        <span className="dashboard-palette__item-copy">
                          <strong>{app.nomCandidat || 'Candidat'}</strong>
                          <span>{Number(app.score || 0).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}% de correspondance</span>
                        </span>
                        <span className={`dashboard-status dashboard-status--${getStatusClass(status)}`}>{status}</span>
                      </button>
                    </li>
                  )
                })}
              </Fragment>
            ))}
          </ul>
          {error && <p className="dashboard-form-error" role="alert">{error}</p>}
          <p className="dashboard-palette__list-footer">
            {loading ? 'Chargement…' : `${filteredApplications.length} candidature${filteredApplications.length === 1 ? '' : 's'} affichée${filteredApplications.length === 1 ? '' : 's'}`}
          </p>
        </section>
        {selected ? (
          <article aria-live="polite" className="dashboard-palette__detail">
            <div className="dashboard-palette__detail-banner">
              <span className="dashboard-palette__code">DOSSIER CANDIDAT #{selected.id}</span>
              <span className={`dashboard-status dashboard-status--${getStatusClass(getApplicationStatus(selected))}`}>{getApplicationStatus(selected)}</span>
              <h3>{selected.nomCandidat || 'Candidat'}</h3>
              <p className="dashboard-palette__period">{selected.email || 'Adresse e-mail non renseignée'}</p>
              <div className="dashboard-application-score">
                <strong>{Number(selected.score || 0).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}%</strong>
                <span>Correspondance pondérée</span>
              </div>
              {editable && isAccepted && (
                <div className="dashboard-application-decisions">
                  <button className="dashboard-button dashboard-button--outline" disabled={invitationLoading} onClick={resendInvitation} type="button">
                    {invitationLoading ? 'Envoi…' : 'Renvoyer le lien d’activation'}
                  </button>
                </div>
              )}
              {invitationError && <p className="dashboard-form-error" role="alert">{invitationError}</p>}
              {invitationMessage && <p className="dashboard-decision-message" role="status">{invitationMessage}</p>}
            </div>
            {!editable && (
              <div aria-label={`Détails de ${selected.nomCandidat}`} className="candidate-detail-tabs" role="tablist">
                <button
                  aria-selected={activeDetailTab === 'dossier'}
                  className={activeDetailTab === 'dossier' ? 'is-active' : ''}
                  onClick={() => setDetailTabSelection({ applicationId: selected.id, tab: 'dossier' })}
                  role="tab"
                  type="button"
                >
                  Dossier candidat
                </button>
                <button
                  aria-selected={activeDetailTab === 'kanban'}
                  className={activeDetailTab === 'kanban' ? 'is-active' : ''}
                  disabled={!isAccepted}
                  onClick={() => setDetailTabSelection({ applicationId: selected.id, tab: 'kanban' })}
                  role="tab"
                  title={isAccepted ? undefined : 'Le tableau est disponible après acceptation de la candidature.'}
                  type="button"
                >
                  Suivi du stage
                </button>
              </div>
            )}
            {activeDetailTab === 'kanban' && isAccepted && !editable ? (
              <MentorCandidateKanban
                application={{
                  ...selected,
                  titreProjet: projectNames.get(String(selected.projetStageId ?? selected.projetId)) || selected.titreProjet || 'Projet de stage',
                }}
                key={selected.id}
              />
            ) : <div className="dashboard-palette__detail-content">
              <div className="dashboard-detail-section">
                <h4>Projet de stage</h4>
                <p>{projectNames.get(String(selected.projetStageId ?? selected.projetId)) || selected.titreProjet || 'Projet de stage'}</p>
              </div>
              <div className="dashboard-detail-section">
                <h4>Date de candidature</h4>
                <p>{formatDate(getApplicationDate(selected))}</p>
              </div>
              {selected.niveauEtudesId && (
                <div className="dashboard-detail-section">
                  <h4>Niveau d’études</h4>
                  <p>{levelNames.get(String(selected.niveauEtudesId)) || 'Niveau non référencé'}</p>
                </div>
              )}
              {selected.competenceIds?.length > 0 && (
                <div className="dashboard-detail-section">
                  <h4>Compétences déclarées par le candidat</h4>
                  <div className="dashboard-detail-tags">{selected.competenceIds.map((id) => <span key={id}>{competenceNames.get(String(id)) || 'Compétence non référencée'}</span>)}</div>
                </div>
              )}
              <div className="dashboard-detail-section">
                <h4>Compétences requises et poids</h4>
                {selected.competencesComparees?.length ? (
                  <>
                    <p className="dashboard-application-weight-total">
                      Poids obtenu : {Number(selected.poidsCorrespondance || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}
                      {' / '}
                      {Number(selected.poidsTotal || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}
                    </p>
                    <ul className="dashboard-application-skills">
                      {selected.competencesComparees.map((skill) => (
                        <li key={skill.competenceId}>
                          <span>{skill.libelle}</span>
                          <span>Poids : {Number(skill.poids || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}</span>
                          <span className={skill.possedee ? 'is-matched' : 'is-missing'}>{skill.possedee ? 'Possédée' : 'Manquante'}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : <p>Aucune compétence pondérée n’est définie pour ce projet.</p>}
              </div>
            </div>}
          </article>
        ) : (
          <p className="dashboard-empty dashboard-palette__no-selection">Aucune candidature ne correspond à ces filtres.</p>
        )}
      </div>
    </div>
  )
}
