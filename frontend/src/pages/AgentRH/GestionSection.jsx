import { useEffect, useState } from 'react'
import { fetchJson, requestJson } from '../../utils/dashboard'

const RESOURCES = {
  comptes: { label: 'Comptes', path: '/api/comptes', plural: 'comptes' },
  mentors: { label: 'Mentors', path: '/api/mentors', plural: 'mentors' },
  competences: { label: 'Compétences', path: '/api/competences', plural: 'compétences' },
  niveaux: { label: 'Niveaux d’études', path: '/api/niveaux-etudes', plural: 'niveaux' },
}

function getName(item, resource) {
  if (resource === 'comptes') return item.nom || item.login
  return item.nom || item.libelle || item.niveau
}

function ResourceForm({ resource, item, onCancel, onSave }) {
  const [values, setValues] = useState(() => ({
    login: item?.login || '',
    mdp: '',
    role: item?.role || 'MENTOR',
    nom: item?.nom || '',
    specialite: item?.specialite || '',
    libelle: item?.libelle || '',
    niveau: item?.niveau || '',
  }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const isEditing = Boolean(item)

  function setField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      let payload
      if (resource === 'comptes') {
        payload = {
          login: values.login.trim(),
          mdp: values.mdp || null,
          role: values.role,
          nom: values.nom.trim(),
          specialite: values.role === 'MENTOR' ? values.specialite.trim() : null,
        }
      } else if (resource === 'mentors') {
        payload = { nom: values.nom.trim(), specialite: values.specialite.trim() || null }
      } else if (resource === 'competences') {
        payload = { libelle: values.libelle.trim() }
      } else {
        payload = { niveau: values.niveau.trim() }
      }
      await onSave(payload)
    } catch (e) {
      setError(e.message || 'Impossible d’enregistrer les modifications.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dashboard-entity-form" onSubmit={submit}>
      <div className="dashboard-entity-form__heading">
        <h3>{isEditing ? 'Modifier' : 'Ajouter'} {RESOURCES[resource].label.toLocaleLowerCase('fr')}</h3>
        <button className="dashboard-button dashboard-button--text" onClick={onCancel} type="button">Annuler</button>
      </div>
      {resource === 'comptes' && (
        <>
          <label>Rôle
            <select disabled={isEditing} onChange={(event) => setField('role', event.target.value)} value={values.role}>
              <option value="MENTOR">Mentor</option>
              <option value="AGENT_RH">Agent RH</option>
            </select>
          </label>
          <label>Nom complet<input onChange={(event) => setField('nom', event.target.value)} required value={values.nom} /></label>
          {values.role === 'MENTOR' && <label>Spécialité<input onChange={(event) => setField('specialite', event.target.value)} value={values.specialite} /></label>}
          <label>Adresse e-mail<input autoComplete="email" onChange={(event) => setField('login', event.target.value)} required type="email" value={values.login} /></label>
          <label>{isEditing ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe temporaire'}
            <input autoComplete="new-password" minLength="8" onChange={(event) => setField('mdp', event.target.value)} required={!isEditing} type="password" value={values.mdp} />
          </label>
        </>
      )}
      {resource === 'mentors' && (
        <>
          <label>Nom complet<input onChange={(event) => setField('nom', event.target.value)} required value={values.nom} /></label>
          <label>Spécialité<input onChange={(event) => setField('specialite', event.target.value)} value={values.specialite} /></label>
        </>
      )}
      {resource === 'competences' && <label>Nom de la compétence<input onChange={(event) => setField('libelle', event.target.value)} required value={values.libelle} /></label>}
      {resource === 'niveaux' && <label>Intitulé du niveau<input onChange={(event) => setField('niveau', event.target.value)} required value={values.niveau} /></label>}
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      <button className="dashboard-button" disabled={saving} type="submit">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  )
}

export default function GestionSection({ accountOnly = false }) {
  const resourceKeys = accountOnly ? ['comptes'] : ['mentors', 'competences', 'niveaux']
  const [resource, setResource] = useState(accountOnly ? 'comptes' : 'mentors')
  const [pageResult, setPageResult] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [selectedId, setSelectedId] = useState(null)
  const [formMode, setFormMode] = useState(null)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [refreshToken, setRefreshToken] = useState(0)
  const [error, setError] = useState('')
  const [loadedKey, setLoadedKey] = useState(null)
  const requestKey = `${resource}|${page}|${query}|${refreshToken}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    const params = new URLSearchParams({ page: String(page - 1), search: query })
    fetchJson(`${RESOURCES[resource].path}/page?${params}`)
      .then((result) => {
        if (!Array.isArray(result.content) || typeof result.totalElements !== 'number' || typeof result.totalPages !== 'number') {
          throw new Error('Le format des données reçues est invalide.')
        }
        if (active) {
          setPageResult(result)
          setError('')
          setLoadedKey(requestKey)
          const lastPage = Math.max(1, result.totalPages)
          if (page > lastPage) setPage(lastPage)
        }
      })
      .catch((e) => {
        if (active) {
          setError(e.message || 'Impossible de charger les données.')
          setLoadedKey(requestKey)
        }
      })
    return () => { active = false }
  }, [page, query, refreshToken, requestKey, resource])

  const pageItems = pageResult.content
  const pageCount = Math.max(1, pageResult.totalPages)
  const currentPage = Math.min(page, pageCount)
  const selected = pageItems.find((item) => item.id === selectedId) || pageItems[0]

  async function save(payload) {
    setError('')
    let saved
    if (resource === 'comptes') {
      if (formMode === 'create') {
        saved = await requestJson('/api/comptes/gestion', { method: 'POST', body: payload })
      } else {
        saved = await requestJson(`/api/comptes/${formMode.id}/gestion`, { method: 'PUT', body: payload })
      }
    } else {
      const base = RESOURCES[resource].path
      saved = await requestJson(formMode === 'create' ? base : `${base}/${formMode.id}`, {
        method: formMode === 'create' ? 'POST' : 'PUT',
        body: payload,
      })
    }
    setSelectedId(saved?.id ?? (formMode === 'create' ? null : formMode.id))
    setFormMode(null)
    if (formMode === 'create') {
      setQuery('')
      setPage(1)
    }
    setRefreshToken((current) => current + 1)
  }

  async function remove(item) {
    if (!window.confirm(`Supprimer « ${getName(item, resource)} » ?`)) return
    setError('')
    try {
      await requestJson(`${RESOURCES[resource].path}/${item.id}`, { method: 'DELETE' })
      setSelectedId(null)
      setRefreshToken((current) => current + 1)
    } catch (e) {
      setError(e.message || 'Impossible de supprimer cet élément.')
    }
  }

  function changeResource(next) {
    setResource(next)
    setSelectedId(null)
    setFormMode(null)
    setQuery('')
    setPage(1)
    setError('')
  }

  function handleTabKeyDown(event) {
    const currentIndex = resourceKeys.indexOf(resource)
    let nextResource
    if (event.key === 'ArrowRight') nextResource = resourceKeys[(currentIndex + 1) % resourceKeys.length]
    else if (event.key === 'ArrowLeft') nextResource = resourceKeys[(currentIndex - 1 + resourceKeys.length) % resourceKeys.length]
    else if (event.key === 'Home') nextResource = resourceKeys[0]
    else if (event.key === 'End') nextResource = resourceKeys[resourceKeys.length - 1]
    else return

    event.preventDefault()
    event.currentTarget.querySelector(`#gestion-tab-${nextResource}`)?.focus()
    changeResource(nextResource)
  }

  if (loading) return <p className="dashboard-message">Chargement des éléments…</p>

  return (
    <section className="dashboard-page dashboard-page--management">
      {!accountOnly && <div aria-label="Catégories à gérer" className="dashboard-management-tabs" onKeyDown={handleTabKeyDown} role="tablist">
        {resourceKeys.map((key) => [key, RESOURCES[key]]).map(([key, config]) => (
          <button
            aria-controls="gestion-tabpanel"
            aria-selected={resource === key}
            className={resource === key ? 'is-active' : ''}
            id={`gestion-tab-${key}`}
            key={key}
            onClick={() => changeResource(key)}
            role="tab"
            tabIndex={resource === key ? 0 : -1}
            type="button"
          >
            {config.label}
          </button>
        ))}
      </div>}
      {error && <p className="dashboard-form-error dashboard-management-error" role="alert">{error}</p>}
      <div
        aria-labelledby={!accountOnly ? `gestion-tab-${resource}` : undefined}
        className="dashboard-palette-shell"
        id={!accountOnly ? 'gestion-tabpanel' : undefined}
        role={!accountOnly ? 'tabpanel' : undefined}
        tabIndex={!accountOnly ? 0 : undefined}
      >
        <div className="dashboard-palette__toolbar">
          <label className="dashboard-palette__search">
            <span aria-hidden="true">⌕</span>
            <input onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder={`Rechercher ${RESOURCES[resource].plural}...`} type="search" value={query} />
          </label>
        </div>
        <div className="dashboard-palette">
          <section aria-label={`Liste des ${RESOURCES[resource].plural}`} className="dashboard-palette__sidebar">
            <div className="dashboard-palette__sidebar-heading">
              <h3>{RESOURCES[resource].label}</h3>
              <span>{pageResult.totalElements} élément{pageResult.totalElements === 1 ? '' : 's'}</span>
              <button className="dashboard-button dashboard-button--compact" onClick={() => setFormMode('create')} type="button">+ Ajouter</button>
            </div>
            <ul className="dashboard-palette__list">
              {pageItems.map((item) => {
                const isSelected = item.id === selected?.id
                return (
                  <li key={item.id}>
                    <button aria-pressed={isSelected} className={`dashboard-palette__item${isSelected ? ' is-selected' : ''}`} onClick={() => setSelectedId(item.id)} type="button">
                      <span className="dashboard-palette__item-icon" aria-hidden="true">{getName(item, resource).charAt(0).toLocaleUpperCase('fr')}</span>
                      <span className="dashboard-palette__item-copy">
                        <strong>{getName(item, resource)}</strong>
                        <span>{resource === 'comptes' ? `${item.login} · ${item.role === 'AGENT_RH' ? 'Agent RH' : 'Mentor'}` : item.specialite || RESOURCES[resource].label}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="dashboard-palette__list-footer">{loading ? 'Chargement…' : `${pageItems.length} élément${pageItems.length === 1 ? '' : 's'} affiché${pageItems.length === 1 ? '' : 's'}`}</p>
            <nav aria-label={`Pagination des ${RESOURCES[resource].plural}`} className="dashboard-palette__pagination">
              <button aria-label="Page précédente" className="dashboard-button dashboard-button--text" disabled={currentPage === 1 || loading} onClick={() => setPage(currentPage - 1)} type="button">‹ Précédent</button>
              <span>Page {currentPage} sur {pageCount}</span>
              <button aria-label="Page suivante" className="dashboard-button dashboard-button--text" disabled={currentPage === pageCount || loading} onClick={() => setPage(currentPage + 1)} type="button">Suivant ›</button>
            </nav>
          </section>
          {formMode ? (
            <div className="dashboard-palette__detail dashboard-palette__detail--form">
              <ResourceForm item={formMode === 'create' ? null : formMode} onCancel={() => setFormMode(null)} onSave={save} resource={resource} />
            </div>
          ) : selected ? (
            <article aria-live="polite" className="dashboard-palette__detail">
              <div className="dashboard-palette__detail-banner">
                <span className="dashboard-palette__code">{RESOURCES[resource].label.toLocaleUpperCase('fr')}</span>
                <h3>{getName(selected, resource)}</h3>
                {resource === 'comptes' && <p className="dashboard-palette__period">{selected.login} · {selected.role === 'AGENT_RH' ? 'Agent RH' : 'Mentor'}</p>}
                {resource === 'mentors' && <p className="dashboard-palette__period">{selected.specialite || 'Spécialité non renseignée'}</p>}
                <div className="dashboard-management-actions">
                  <button className="dashboard-button dashboard-button--outline" onClick={() => setFormMode(selected)} type="button">Modifier</button>
                  <button className="dashboard-button dashboard-button--outline dashboard-button--danger" onClick={() => remove(selected)} type="button">Supprimer</button>
                </div>
              </div>
              <div className="dashboard-palette__detail-content">
                {resource === 'comptes' && selected.role === 'MENTOR' && (
                  <div className="dashboard-detail-section"><h4>Spécialité</h4><p>{selected.specialite || 'Non renseignée'}</p></div>
                )}
                {resource === 'comptes' && (
                  <div className="dashboard-detail-section"><h4>Profil lié</h4><p>{selected.role === 'MENTOR' ? `Mentor #${selected.mentorId}` : `Agent RH #${selected.agentRhId}`}</p></div>
                )}
              </div>
            </article>
          ) : (
            <p className="dashboard-empty dashboard-palette__no-selection">Aucun élément. Utilisez « Ajouter » pour commencer.</p>
          )}
        </div>
      </div>
    </section>
  )
}
