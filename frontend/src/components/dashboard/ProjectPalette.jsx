import { useEffect, useState } from 'react'
import { fetchJson, formatDate, isProjectActive, requestJson } from '../../utils/dashboard'

function ProjectForm({ project, competences, niveauxEtudes, mentors, mentorId, isMentor, onCancel, onSave }) {
  const [form, setForm] = useState(() => ({
    titre: project?.title || '',
    objectifs: project?.description || '',
    dateDebut: project?.dateDebut || '',
    dateFin: project?.dateFin || '',
    mentorId: project?.mentorId || mentors[0]?.id || '',
    niveauxEtudesIds: project?.niveauxEtudesIds || [],
    competencesProjet: project?.competencesProjet || [],
  }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const toggleId = (field, id) => setForm((current) => {
    const values = current[field].map(Number)
    return { ...current, [field]: values.includes(Number(id)) ? values.filter((value) => value !== Number(id)) : [...values, Number(id)] }
  })
  const toggleCompetence = (id) => setForm((current) => {
    const exists = current.competencesProjet.some((item) => Number(item.competenceId) === Number(id))
    return {
      ...current,
      competencesProjet: exists
        ? current.competencesProjet.filter((item) => Number(item.competenceId) !== Number(id))
        : [...current.competencesProjet, { competenceId: Number(id), poids: 1 }],
    }
  })

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSave({
        titre: form.titre.trim(),
        objectifs: form.objectifs.trim(),
        dateDebut: form.dateDebut || null,
        dateFin: form.dateFin || null,
        mentorId: isMentor ? mentorId : Number(form.mentorId),
        niveauxEtudesIds: form.niveauxEtudesIds.map(Number),
        competencesProjet: form.competencesProjet.map((item) => ({
          competenceId: Number(item.competenceId),
          poids: Number(item.poids) || 1,
        })),
      })
    } catch (e) {
      setError(e.message || 'Impossible d’enregistrer le projet.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dashboard-entity-form" onSubmit={submit}>
      <div className="dashboard-entity-form__heading">
        <h3>{project ? 'Modifier le projet' : 'Nouveau projet'}</h3>
        <button className="dashboard-button dashboard-button--text" onClick={onCancel} type="button">Annuler</button>
      </div>
      <label>Titre<input onChange={(event) => setField('titre', event.target.value)} required value={form.titre} /></label>
      <label>Objectifs et description<textarea onChange={(event) => setField('objectifs', event.target.value)} rows="3" value={form.objectifs} /></label>
      {!isMentor && (
        <label>Mentor
          <select onChange={(event) => setField('mentorId', event.target.value)} required value={form.mentorId}>
            <option value="">Choisir un mentor</option>
            {mentors.map((mentor) => <option key={mentor.id} value={mentor.id}>{mentor.nom}</option>)}
          </select>
        </label>
      )}
      <fieldset>
        <legend>Niveaux d’études concernés</legend>
        <div className="dashboard-entity-form__choices">
          {niveauxEtudes.map((level) => (
            <label key={level.id}>
              <input checked={form.niveauxEtudesIds.map(Number).includes(Number(level.id))} onChange={() => toggleId('niveauxEtudesIds', level.id)} type="checkbox" />
              {level.niveau}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Compétences recherchées</legend>
        <div className="dashboard-entity-form__choices">
          {competences.map((competence) => (
            <label key={competence.id}>
              <input checked={form.competencesProjet.some((item) => Number(item.competenceId) === Number(competence.id))} onChange={() => toggleCompetence(competence.id)} type="checkbox" />
              {competence.libelle}
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      <button className="dashboard-button" disabled={saving} type="submit">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  )
}

function ValidationForm({ project, onValidate, onCancelProject }) {
  const [dateDebut, setDateDebut] = useState(project?.dateDebut || '')
  const [dateFin, setDateFin] = useState(project?.dateFin || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const validated = project?.statut === 'Valide'

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onValidate(project.id, { dateDebut: dateDebut || null, dateFin: dateFin || null })
    } catch (e) {
      setError(e.message || 'Impossible de valider le projet.')
    } finally {
      setSaving(false)
    }
  }

  async function cancelProject() {
    if (!window.confirm('Refuser ce projet ? Il ne sera pas publié dans le catalogue et les candidats ne pourront pas postuler.')) return
    setError('')
    setSaving(true)
    try {
      await onCancelProject(project.id)
    } catch (e) {
      setError(e.message || 'Impossible d’annuler le projet.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dashboard-entity-form" onSubmit={submit}>
      <div className="dashboard-entity-form__heading">
        <h4>{validated ? 'Dates du projet validé' : 'Valider le projet'}</h4>
      </div>
      <div className="dashboard-entity-form__row">
        <label>Date de début<input onChange={(event) => setDateDebut(event.target.value)} required type="date" value={dateDebut} /></label>
        <label>Date de fin<input onChange={(event) => setDateFin(event.target.value)} required type="date" value={dateFin} /></label>
      </div>
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      <div className="dashboard-entity-form__actions">
        <button className="dashboard-button" disabled={saving} type="submit">
          {saving ? 'Enregistrement…' : validated ? 'Mettre à jour les dates' : 'Valider & mettre à jour les dates'}
        </button>
        {!validated && project?.statut === 'EnAttente' && onCancelProject && (
          <button className="dashboard-button dashboard-button--reject" disabled={saving} onClick={cancelProject} type="button">
            Annuler
          </button>
        )}
      </div>
    </form>
  )
}

export default function ProjectPalette({
  selectedProjectId, onSelect, competences = [], niveauxEtudes = [], mentors = [],
  editable = false, canValidate = false, isMentor = false, mentorId, onCreate, onUpdate, onValidate, onCancelProject,
}) {
  const pageSize = 5
  const [query, setQuery] = useState('')
  const [periodFilter, setPeriodFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pageResult, setPageResult] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [pageLoading, setPageLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [refreshToken, setRefreshToken] = useState(0)
  const [formMode, setFormMode] = useState(null)
  const [tasks, setTasks] = useState([])
  const [tasksProjectId, setTasksProjectId] = useState(null)
  const [taskDraft, setTaskDraft] = useState('')
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [editingTaskLabel, setEditingTaskLabel] = useState('')
  const [taskError, setTaskError] = useState('')
  const today = new Date().toISOString().slice(0, 10)
  const pageCount = Math.max(1, pageResult.totalPages)
  const currentPage = Math.min(page, pageCount)
  const pageProjects = (pageResult.content || []).map((project) => ({
    ...project,
    title: project.title || project.titre || 'Projet sans titre',
    description: project.description || project.objectifs || '',
  }))
  const selected = pageProjects.find((project) => project.id === selectedProjectId) || pageProjects[0]
  const competenceNames = new Map(competences.map((competence) => [String(competence.id), competence.libelle]))
  const levelNames = new Map(niveauxEtudes.map((level) => [String(level.id), level.niveau]))

  useEffect(() => {
    let active = true
    async function loadPage() {
      setPageLoading(true)
      setPageError('')
      try {
        const params = new URLSearchParams({
          page: String(page - 1),
          search: query,
          period: periodFilter,
        })
        const path = isMentor ? '/api/projets-stage/mentor/page' : '/api/projets-stage/page'
        const result = await fetchJson(`${path}?${params}`)
        if (active) {
          setPageResult(result)
          if (result.number >= result.totalPages && result.totalPages > 0) setPage(result.totalPages)
        }
      } catch (error) {
        if (active) setPageError(error.message || 'Impossible de charger les projets.')
      } finally {
        if (active) setPageLoading(false)
      }
    }
    loadPage()
    return () => { active = false }
  }, [isMentor, page, periodFilter, query, refreshToken])

  useEffect(() => {
    let active = true
    if (selected?.id == null) return () => { active = false }
    fetchJson(`/api/taches/projet/${selected.id}`)
      .then((items) => {
        if (active) {
          setTasks(items)
          setTasksProjectId(selected.id)
          setTaskError('')
        }
      })
      .catch((error) => {
        if (active) setTaskError(error.message || 'Impossible de charger les tâches.')
      })
    return () => { active = false }
  }, [selected?.id])
  const visibleTasks = tasksProjectId === selected?.id ? tasks : []

  async function addTask(event) {
    event.preventDefault()
    setTaskError('')
    try {
      const saved = await requestJson(`/api/taches/projet/${selected.id}`, {
        method: 'POST',
        body: { libelle: taskDraft.trim() },
      })
      setTasks((current) => [...current, saved])
      setTaskDraft('')
    } catch (error) {
      setTaskError(error.message || 'Impossible d’ajouter la tâche.')
    }
  }

  async function saveTask(id) {
    setTaskError('')
    try {
      const saved = await requestJson(`/api/taches/${id}`, {
        method: 'PUT',
        body: { libelle: editingTaskLabel.trim() },
      })
      setTasks((current) => current.map((task) => task.id === id ? saved : task))
      setEditingTaskId(null)
    } catch (error) {
      setTaskError(error.message || 'Impossible de modifier la tâche.')
    }
  }

  async function removeTask(id) {
    setTaskError('')
    try {
      await requestJson(`/api/taches/${id}`, { method: 'DELETE' })
      setTasks((current) => current.filter((task) => task.id !== id))
    } catch (error) {
      setTaskError(error.message || 'Impossible de supprimer la tâche.')
    }
  }

  async function saveProject(data) {
    const saved = formMode === 'create' ? await onCreate(data) : await onUpdate(formMode.id, data)
    if (saved?.id) {
      onSelect(saved.id)
      if (formMode === 'create') setPage(Math.floor(pageResult.totalElements / pageSize) + 1)
      setRefreshToken((current) => current + 1)
    }
    setFormMode(null)
  }

  async function saveValidation(id, dates) {
    const saved = await onValidate(id, dates)
    if (saved?.id) {
      onSelect(saved.id)
      setRefreshToken((current) => current + 1)
    }
    return saved
  }

  async function saveCancellation(id) {
    const saved = await onCancelProject(id)
    if (saved?.id) {
      onSelect(saved.id)
      setRefreshToken((current) => current + 1)
    }
    return saved
  }

  return (
    <div className="dashboard-palette-shell">
      <div className="dashboard-palette__toolbar">
        <label className="dashboard-palette__search">
          <span aria-hidden="true">⌕</span>
          <input onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Rechercher un projet..." type="search" value={query} />
        </label>
        <label className="dashboard-palette__filter">
          <span className="dashboard-visually-hidden">Filtrer les projets</span>
          <select onChange={(event) => { setPeriodFilter(event.target.value); setPage(1) }} value={periodFilter}>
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
            <span>{pageResult.totalElements} projet{pageResult.totalElements === 1 ? '' : 's'}</span>
            {editable && <button className="dashboard-button dashboard-button--compact" onClick={() => setFormMode('create')} type="button">+ Ajouter</button>}
          </div>
          <ul aria-label="Liste des projets" className="dashboard-palette__list">
            {pageProjects.map((project) => {
              const isSelected = project.id === selected?.id
              return (
                <li key={project.id}>
                  <button aria-pressed={isSelected} className={`dashboard-palette__item${isSelected ? ' is-selected' : ''}`} onClick={() => { onSelect(project.id); setFormMode(null) }} type="button">
                    <span aria-hidden="true" className="dashboard-palette__item-icon">P</span>
                    <span className="dashboard-palette__item-copy">
                      <strong>{project.title}</strong>
                      <span>{project.dateDebut && project.dateFin ? `${formatDate(project.dateDebut)} – ${formatDate(project.dateFin)}` : project.statut === 'Valide' ? project.period || 'Période non renseignée' : project.statut === 'Refusee' ? 'Projet annulé' : 'En attente de validation'}</span>
                    </span>
                    <span aria-hidden="true" className="dashboard-palette__chevron">›</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="dashboard-palette__list-footer">{pageError || (pageLoading ? 'Chargement…' : `${pageProjects.length} projet${pageProjects.length === 1 ? '' : 's'} affiché${pageProjects.length === 1 ? '' : 's'}`)}</p>
          <nav aria-label="Pagination des projets" className="dashboard-palette__pagination">
            <button aria-label="Page précédente" className="dashboard-button dashboard-button--text" disabled={currentPage === 1 || pageLoading} onClick={() => setPage(currentPage - 1)} type="button">‹ Précédent</button>
            <span>Page {currentPage} sur {pageCount}</span>
            <button aria-label="Page suivante" className="dashboard-button dashboard-button--text" disabled={currentPage === pageCount || pageLoading} onClick={() => setPage(currentPage + 1)} type="button">Suivant ›</button>
          </nav>
        </section>
        {formMode ? (
          <div className="dashboard-palette__detail dashboard-palette__detail--form">
            <ProjectForm
              competences={competences}
              isMentor={isMentor}
              mentorId={mentorId}
              mentors={mentors}
              niveauxEtudes={niveauxEtudes}
              onCancel={() => setFormMode(null)}
              onSave={saveProject}
              project={formMode === 'create' ? null : formMode}
            />
          </div>
        ) : selected ? (
          <article aria-live="polite" className="dashboard-palette__detail">
            <div className="dashboard-palette__detail-banner">
              <span className="dashboard-palette__code">PROJET DE STAGE</span>
              <span className={`dashboard-status ${selected.statut === 'Valide' ? (isProjectActive(selected, today) ? 'dashboard-status--accepted' : 'dashboard-status--neutral') : selected.statut === 'Refusee' ? 'dashboard-status--rejected' : 'dashboard-status--pending'}`}>
                {selected.statut === 'Valide' ? (isProjectActive(selected, today) ? 'En cours' : 'Hors période') : selected.statut === 'Refusee' ? 'Projet annulé' : 'En attente de validation'}
              </span>
              <h3>{selected.title}</h3>
              <p className="dashboard-palette__period">
                {selected.dateDebut && selected.dateFin ? `${formatDate(selected.dateDebut)} – ${formatDate(selected.dateFin)}` : selected.period || 'Période non renseignée'}
              </p>
              {editable && <button className="dashboard-button dashboard-button--outline" onClick={() => setFormMode(selected)} type="button">Modifier</button>}
            </div>
            <div className="dashboard-palette__detail-content">
              {canValidate && onValidate && selected.statut !== 'Refusee' && (
                <div className="dashboard-detail-section">
                  <ValidationForm key={selected.id} project={selected} onCancelProject={saveCancellation} onValidate={saveValidation} />
                </div>
              )}
              {canValidate && selected.statut === 'Refusee' && (
                <div className="dashboard-detail-section">
                  <p className="dashboard-project-rejected-message">Ce projet a été annulé par le Service RH et ne sera pas publié.</p>
                </div>
              )}
              <div className="dashboard-detail-section">
                <h4>Objectifs et description</h4>
                <p>{selected.description || 'Aucune description renseignée.'}</p>
              </div>
              {selected.niveauxEtudesIds?.length > 0 && (
                <div className="dashboard-detail-section">
                  <h4>Niveaux d’études concernés</h4>
                  <div className="dashboard-detail-tags">{selected.niveauxEtudesIds.map((id) => <span key={id}>{levelNames.get(String(id)) || 'Niveau non référencé'}</span>)}</div>
                </div>
              )}
              {selected.competencesProjet?.length > 0 && (
                <div className="dashboard-detail-section">
                  <h4>Compétences clés</h4>
                  <div className="dashboard-detail-tags">{selected.competencesProjet.map((item) => <span key={item.id}>{competenceNames.get(String(item.competenceId)) || 'Compétence non référencée'}</span>)}</div>
                </div>
              )}
              <div className="dashboard-detail-section dashboard-task-section">
                <div className="dashboard-entity-form__heading">
                  <h4>Tâches du projet</h4>
                  <span className="dashboard-task-count">{visibleTasks.length}</span>
                </div>
                {taskError && <p className="dashboard-form-error" role="alert">{taskError}</p>}
                {visibleTasks.length ? (
                  <ul className="dashboard-task-list">
                    {visibleTasks.map((task) => (
                      <li key={task.id}>
                        {editingTaskId === task.id ? (
                          <>
                            <input aria-label="Modifier la tâche" onChange={(event) => setEditingTaskLabel(event.target.value)} value={editingTaskLabel} />
                            <button className="dashboard-button dashboard-button--compact" onClick={() => saveTask(task.id)} type="button">Enregistrer</button>
                            <button className="dashboard-button dashboard-button--text" onClick={() => setEditingTaskId(null)} type="button">Annuler</button>
                          </>
                        ) : (
                          <>
                            <span>{task.libelle}</span>
                            {editable && <button className="dashboard-button dashboard-button--text" onClick={() => { setEditingTaskId(task.id); setEditingTaskLabel(task.libelle) }} type="button">Modifier</button>}
                            {editable && <button className="dashboard-button dashboard-button--text dashboard-button--danger" onClick={() => removeTask(task.id)} type="button">Supprimer</button>}
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : <p>Aucune tâche définie pour ce projet.</p>}
                {editable && (
                  <form className="dashboard-task-add" onSubmit={addTask}>
                    <input aria-label="Libellé de la nouvelle tâche" onChange={(event) => setTaskDraft(event.target.value)} placeholder="Nouvelle tâche" required value={taskDraft} />
                    <button className="dashboard-button dashboard-button--compact" type="submit">+ Ajouter</button>
                  </form>
                )}
              </div>
            </div>
          </article>
        ) : (
          <p className="dashboard-empty dashboard-palette__no-selection">{query || periodFilter !== 'all' || !editable ? 'Aucun projet ne correspond à ces filtres.' : 'Ajoutez un projet pour commencer.'}</p>
        )}
      </div>
    </div>
  )
}
