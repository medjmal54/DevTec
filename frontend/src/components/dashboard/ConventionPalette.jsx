import { useState } from 'react'
import { formatDate } from '../../utils/dashboard'

function ConventionForm({ convention, onCancel, onSave }) {
  const [numero, setNumero] = useState(convention?.numero || '')
  const [dateCreation, setDateCreation] = useState(convention?.dateCreation || new Date().toISOString().slice(0, 10))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSave({ numero: numero.trim(), dateCreation: dateCreation || null, candidatureId: convention.candidatureId })
    } catch (e) {
      setError(e.message || 'Impossible d’enregistrer la convention.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dashboard-entity-form" onSubmit={submit}>
      <div className="dashboard-entity-form__heading">
        <h3>{convention ? 'Modifier la convention' : 'Nouvelle convention'}</h3>
        <button className="dashboard-button dashboard-button--text" onClick={onCancel} type="button">Annuler</button>
      </div>
      <label>Numéro de convention<input onChange={(event) => setNumero(event.target.value)} required value={numero} /></label>
      <label>Date de création<input onChange={(event) => setDateCreation(event.target.value)} type="date" value={dateCreation} /></label>
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      <button className="dashboard-button" disabled={saving} type="submit">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  )
}

export default function ConventionPalette({ conventions, onUpdate }) {
  const [selectedId, setSelectedId] = useState(null)
  const [formMode, setFormMode] = useState(null)
  const [query, setQuery] = useState('')
  const visible = conventions.filter((convention) => (
    `${convention.numero} ${convention.nomCandidat} ${convention.titreProjet}`.toLocaleLowerCase('fr')
      .includes(query.toLocaleLowerCase('fr'))
  ))
  const selected = visible.find((item) => item.id === selectedId) || visible[0]

  async function saveConvention(data) {
    const saved = await onUpdate(formMode.id, data)
    if (saved?.id) setSelectedId(saved.id)
    setFormMode(null)
  }

  return (
    <div className="dashboard-palette-shell">
      <div className="dashboard-palette__toolbar">
        <label className="dashboard-palette__search">
          <span aria-hidden="true">⌕</span>
          <input onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une convention..." type="search" value={query} />
        </label>
      </div>
      <div className="dashboard-palette">
        <section aria-label="Palette des conventions" className="dashboard-palette__sidebar">
          <div className="dashboard-palette__sidebar-heading">
            <h3>Conventions de stage</h3>
            <span>{visible.length} sur {conventions.length}</span>
          </div>
          <ul aria-label="Liste des conventions" className="dashboard-palette__list">
            {visible.map((convention) => {
              const isSelected = convention.id === selected?.id
              return (
                <li key={convention.id}>
                  <button aria-pressed={isSelected} className={`dashboard-palette__item${isSelected ? ' is-selected' : ''}`} onClick={() => { setSelectedId(convention.id); setFormMode(null) }} type="button">
                    <span aria-hidden="true" className="dashboard-palette__item-icon">C</span>
                    <span className="dashboard-palette__item-copy">
                      <strong>{convention.nomCandidat}</strong>
                      <span>{convention.numero} · {convention.titreProjet}</span>
                    </span>
                    <span aria-hidden="true" className="dashboard-palette__chevron">›</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="dashboard-palette__list-footer">{visible.length} convention{visible.length > 1 ? 's' : ''} affichée{visible.length > 1 ? 's' : ''}</p>
        </section>
        {formMode ? (
          <div className="dashboard-palette__detail dashboard-palette__detail--form">
            <ConventionForm
              convention={formMode}
              onCancel={() => setFormMode(null)}
              onSave={saveConvention}
            />
          </div>
        ) : selected ? (
          <article aria-live="polite" className="dashboard-palette__detail dashboard-convention-detail">
            <div className="dashboard-management-actions dashboard-convention-actions">
              <button className="dashboard-button dashboard-button--outline" onClick={() => setFormMode(selected)} type="button">Modifier</button>
              <button className="dashboard-button dashboard-button--compact dashboard-convention-print-button" onClick={() => window.print()} type="button">Imprimer</button>
            </div>
            <div className="dashboard-convention-print">
              <header className="dashboard-convention-letterhead">
                <img alt="DevTec Stages" src="/devtec-logo.png" />
                <div>
                  <span>DEVTEC STAGES</span>
                  <p>Gestion des stages</p>
                </div>
                <span className="dashboard-convention-copy">DOCUMENT OFFICIEL</span>
              </header>

              <div className="dashboard-convention-title">
                <p>CONVENTION DE STAGE</p>
                <h2>Accord de stage</h2>
                <span>Référence : {selected.numero}</span>
              </div>

              <section className="dashboard-convention-section" aria-labelledby="convention-parties-title">
                <h3 id="convention-parties-title">Parties concernées</h3>
                <div className="dashboard-convention-parties">
                  <div className="dashboard-convention-party">
                    <span>LE / LA STAGIAIRE</span>
                    <strong>{selected.nomCandidat || 'Nom non renseigné'}</strong>
                    <p>{selected.emailCandidat || 'Adresse e-mail non renseignée'}</p>
                  </div>
                  <div className="dashboard-convention-party">
                    <span>ORGANISME D’ACCUEIL</span>
                    <strong>DevTec Stages</strong>
                    <p>Service des ressources humaines</p>
                  </div>
                </div>
              </section>

              <section className="dashboard-convention-section" aria-labelledby="convention-project-title">
                <h3 id="convention-project-title">Stage concerné</h3>
                <div className="dashboard-convention-project">
                  <span>Intitulé du projet</span>
                  <strong>{selected.titreProjet || 'Projet non renseigné'}</strong>
                </div>
                <div className="dashboard-convention-reference">
                  <span>Numéro de convention</span>
                  <strong>{selected.numero}</strong>
                  <span>Date d’établissement</span>
                  <strong>{formatDate(selected.dateCreation)}</strong>
                </div>
              </section>

              <section className="dashboard-convention-purpose" aria-labelledby="convention-purpose-title">
                <h3 id="convention-purpose-title">Objet de la convention</h3>
                <p>
                  La présente convention formalise l’accueil en stage de la personne désignée ci-dessus,
                  dans le cadre du projet indiqué. Les signatures ci-dessous confirment la prise de
                  connaissance des informations présentées et l’accord des parties sur le cadre du stage.
                </p>
              </section>

              <div className="dashboard-convention-signature-date">
                <span>Fait le</span>
                <span className="dashboard-convention-blank" aria-hidden="true" />
                <span>à</span>
                <span className="dashboard-convention-blank" aria-hidden="true" />
              </div>

              <section className="dashboard-convention-signatures" aria-label="Signatures">
                <div>
                  <strong>Le / la stagiaire</strong>
                  <span>Nom et signature précédés de la mention « Lu et approuvé »</span>
                  <i aria-hidden="true" />
                </div>
                <div>
                  <strong>Pour le service des ressources humaines</strong>
                  <span>Nom, signature et cachet de l’organisme</span>
                  <i aria-hidden="true" />
                </div>
              </section>

              <footer className="dashboard-convention-footer">
                <span>Convention {selected.numero}</span>
                <span>Établie le {formatDate(selected.dateCreation)}</span>
              </footer>
            </div>
          </article>
        ) : (
          <p className="dashboard-empty dashboard-palette__no-selection">
            {query ? 'Aucune convention ne correspond à la recherche.' : 'Aucune convention pour le moment.'}
          </p>
        )}
      </div>
    </div>
  )
}
