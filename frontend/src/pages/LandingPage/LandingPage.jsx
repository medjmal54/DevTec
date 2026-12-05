import { useEffect, useState } from 'react'
import SearchBar from '../../components/SearchBar/SearchBar.jsx'
import './LandingPage.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const currentYear = 2026

function normalizeProject(p) {
  return {
    id: p.id,
    title: p.titre || p.title || 'Projet sans titre',
    description: p.objectifs || p.description || '',
    dateDebut: p.dateDebut,
    dateFin: p.dateFin,
    period: p.dateDebut && p.dateFin ? `${p.dateDebut} – ${p.dateFin}` : '',
    mentor: p.mentorNom || (p.mentorId ? `Mentor #${p.mentorId}` : 'Mentor'),
    statut: p.statut,
    levelIds: p.niveauxEtudesIds || [],
    skillIds: (p.competencesProjet || []).map((c) => c.competenceId).filter(Boolean),
  }
}

function LandingPage() {
  const [projects, setProjects] = useState([])
  const [levels, setLevels] = useState([])
  const [skills, setSkills] = useState([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [applying, setApplying] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [pRes, lRes, sRes] = await Promise.all([
          fetch(`${API_URL}/api/projets-stage/public`, { credentials: 'include' }),
          fetch(`${API_URL}/api/niveaux-etudes`, { credentials: 'include' }),
          fetch(`${API_URL}/api/competences`, { credentials: 'include' }),
        ])
        if (!pRes.ok || !lRes.ok || !sRes.ok) throw new Error('Chargement impossible')
        const [pData, lData, sData] = await Promise.all([pRes.json(), lRes.json(), sRes.json()])
        if (!active) return
        setProjects(Array.isArray(pData) ? pData.map(normalizeProject) : [])
        setLevels(Array.isArray(lData) ? lData.map((l) => ({ id: l.id, name: l.niveau || l.name })) : [])
        setSkills(Array.isArray(sData) ? sData.map((s) => ({ id: s.id, name: s.libelle || s.name })) : [])
      } catch {
        if (active) setLoadError('Impossible de charger les projets depuis le serveur.')
      }
    }
    load()
    return () => { active = false }
  }, [])

  const namesFor = (items, ids) => items.filter((i) => (ids || []).includes(i.id)).map((i) => i.name)
  const visibleProjects = projects.filter((project) => {
    const searchable = [project.title, project.description, project.mentor, ...namesFor(skills, project.skillIds)].join(' ').toLowerCase()
    return searchable.includes(query.toLowerCase())
  })

  const closeModals = () => { setSelected(null); setApplying(null); setFeedback('') }

  const submitApplication = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload = {
      nomCandidat: form.get('nomCandidat'),
      email: form.get('email'),
      dateCandidature: new Date().toISOString().slice(0, 10),
      projetStageId: applying.id,
      niveauEtudesId: Number(form.get('niveauEtudesId')),
      competenceIds: form.getAll('competenceIds').map(Number),
    }
    try {
      const response = await fetch(`${API_URL}/api/candidatures`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      })
      setFeedback(response.ok ? 'Votre candidature a bien été envoyée.' : 'Erreur lors de l’envoi de la candidature.')
    } catch {
      setFeedback('Le serveur est indisponible pour le moment.')
    }
  }

  return (
    <main className="landing-page">
      <section className="landing-hero" id="accueil">
        <div className="landing-hero__content">
          <h1 className="landing-hero__title">Faites le premier pas vers <span>votre avenir.</span></h1>
          <p className="landing-hero__text">Des projets concrets, des mentors à vos côtés et une expérience pour faire décoller vos idées. Trouvez le stage qui vous ressemble chez DevTec.</p>
          <div className="landing-hero__search">
            <SearchBar placeholder="Un projet, une compétence..." onSearch={setQuery} />
            <a className="landing-hero__cta" href="#projets">Explorer les stages <span aria-hidden="true">→</span></a>
          </div>
          <div className="landing-hero__proof">
            <div className="landing-hero__avatars" aria-hidden="true"><span>+</span><span>+</span><span>+</span></div>
            <p><strong>{projects.length} projets</strong> pour donner vie à vos idées</p>
          </div>
        </div>
      </section>

      <section className="landing-projects" id="projets">
        <div className="landing-section-heading">
          <p className="landing-section-heading__eyebrow">Promotion {currentYear}</p>
          <h2>Des projets qui comptent</h2>
          <p>Des missions réelles pour apprendre, créer et faire la différence.</p>
        </div>
        {loadError && <p className="landing-projects__empty" role="alert">{loadError}</p>}
        <div className="landing-project-grid row g-4">
          {visibleProjects.map((project) => (
            <div className="col-12 col-md-6 col-xl-4" key={project.id}>
              <article className="landing-project-card h-100">
                <p className="landing-project-card__period">{project.period}</p>
                <h3>{project.title}</h3>
                <p className="landing-project-card__description">{project.description}</p>
                <ul className="landing-project-card__skills">{namesFor(skills, project.skillIds).map((s) => <li key={s}>{s}</li>)}</ul>
                <button className="landing-project-card__button" onClick={() => setSelected(project)} type="button">Découvrir le projet <span aria-hidden="true">→</span></button>
              </article>
            </div>
          ))}
        </div>
      </section>

      {selected && (
        <div className="landing-modal-backdrop" onClick={closeModals}>
          <div aria-labelledby="landing-project-title" aria-modal="true" className="landing-modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <button aria-label="Fermer" className="landing-modal__close" onClick={closeModals} type="button">×</button>
            <p className="landing-modal__eyebrow">{selected.period}</p>
            <h2 id="landing-project-title">{selected.title}</h2>
            <p className="landing-modal__description">{selected.description}</p>
            <h3>Profil recherché</h3>
            <div className="landing-modal__profile">
              <div className="landing-modal__profile-item"><strong>Niveaux :</strong> {namesFor(levels, selected.levelIds).join(', ') || '—'}</div>
            </div>
            <button className="landing-modal__primary" onClick={() => { setApplying(selected); setSelected(null) }} type="button">Postuler à ce projet</button>
          </div>
        </div>
      )}

      {applying && (
        <div className="landing-modal-backdrop" onClick={closeModals}>
          <div aria-labelledby="landing-application-title" aria-modal="true" className="landing-modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <button aria-label="Fermer" className="landing-modal__close" onClick={closeModals} type="button">×</button>
            <p className="landing-modal__eyebrow">Candidature · {applying.title}</p>
            <h2 id="landing-application-title">Postuler à ce projet</h2>
            <form className="landing-application-form" onSubmit={submitApplication}>
              <label>Nom et prénom<input name="nomCandidat" required type="text" /></label>
              <label>Adresse e-mail<input name="email" required type="email" /></label>
              <label>Niveau d’études
                <select defaultValue="" name="niveauEtudesId" required>
                  <option disabled value="">Choisissez votre niveau</option>
                  {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </label>
              <fieldset><legend>Compétences</legend>
                {skills.map((s) => <label key={s.id}><input name="competenceIds" type="checkbox" value={s.id} />{s.name}</label>)}
              </fieldset>
              <button className="landing-modal__primary" type="submit">Envoyer ma candidature</button>
            </form>
            {feedback && <p className="landing-modal__feedback" role="status">{feedback}</p>}
          </div>
        </div>
      )}
    </main>
  )
}

export default LandingPage
