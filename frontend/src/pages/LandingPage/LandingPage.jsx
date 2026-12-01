import { useState } from 'react'
import SearchBar from '../../components/SearchBar/SearchBar.jsx'
import { currentYear, levels, projects, skills } from './projects.js'
import './LandingPage.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const categories = [
  {
    name: 'Applications mobiles',
    projectIds: [1],
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Outils RH & données',
    projectIds: [2],
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Data & ingénierie',
    projectIds: [3],
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Web & design',
    projectIds: [4],
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=85',
  },
]

const namesFor = (items, ids) => items
  .filter((item) => ids.includes(item.id))
  .map((item) => item.name)

function LandingPage() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState(null)
  const [selected, setSelected] = useState(null)
  const [applying, setApplying] = useState(null)
  const [feedback, setFeedback] = useState('')

  const visibleProjects = projects.filter((project) => {
    const searchable = [
      project.title,
      project.description,
      project.mentor,
      ...namesFor(skills, project.skillIds),
    ].join(' ').toLowerCase()

    const matchesQuery = searchable.includes(query.toLowerCase())
    const matchesCategory = !activeCategory
      || activeCategory.projectIds.includes(project.id)

    return matchesQuery && matchesCategory
  })

  const closeModals = () => {
    setSelected(null)
    setApplying(null)
    setFeedback('')
  }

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
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      setFeedback(response.ok
        ? 'Votre candidature a bien été envoyée.'
        : 'Vous devez être connecté pour postuler.')
    } catch {
      setFeedback('Le serveur est indisponible pour le moment.')
    }
  }

  return (
    <main className="landing-page">
      <section className="landing-hero" id="accueil">
        <div className="landing-hero__content">
          <h1 className="landing-hero__title">
            Faites le premier pas vers <span>votre avenir.</span>
          </h1>
          <p className="landing-hero__text">
            Des projets concrets, des mentors à vos côtés et une expérience pour
            faire décoller vos idées. Trouvez le stage qui vous ressemble chez DevTec.
          </p>
          <div className="landing-hero__search">
            <SearchBar
              placeholder="Un projet, une compétence..."
              onSearch={setQuery}
            />
            <a className="landing-hero__cta" href="#projets">
              Explorer les stages <span aria-hidden="true">→</span>
            </a>   
          </div>
          <div className="landing-hero__proof">
            <div className="landing-hero__avatars" aria-hidden="true">
              <span>+</span><span>+</span><span>+</span>
            </div>
            <p><strong>{projects.length} projets</strong> pour donner vie à vos idées</p>
          </div>
        </div>
      </section>

      <section className="landing-categories" id="domaines">
        <div className="landing-section-heading">
          <p className="landing-section-heading__eyebrow">Là où vos idées prennent forme</p>
          <h2>Explorez nos domaines</h2>
          <p>Choisissez votre terrain de jeu et trouvez le projet qui vous correspond.</p>
        </div>
        <div className="landing-category-grid">
          {categories.map((category, index) => (
            <button
              aria-pressed={activeCategory?.name === category.name}
              className={`landing-category-card${activeCategory?.name === category.name ? ' is-active' : ''}`}
              key={category.name}
              onClick={() => {
                setActiveCategory(activeCategory?.name === category.name ? null : category)
                document.getElementById('projets')?.scrollIntoView({ behavior: 'smooth' })
              }}
              type="button"
            >
              <img alt="" className="landing-category-card__image" loading="lazy" src={category.image} />
              <span className="landing-category-card__number">0{index + 1}</span>
              <span className="landing-category-card__title">{category.name}</span>
              <span aria-hidden="true" className="landing-category-card__arrow">→</span>
            </button>
          ))}
        </div>
        <button
          className="landing-categories__all"
          onClick={() => {
            setActiveCategory(null)
            setQuery('')
          }}
          type="button"
        >
          Voir tous les projets <span aria-hidden="true">→</span>
        </button>
      </section>

      <section className="landing-projects" id="projets">
        <div className="landing-section-heading">
          <p className="landing-section-heading__eyebrow">Promotion {currentYear}</p>
          <h2>Des projets qui comptent</h2>
          <p>Des missions réelles pour apprendre, créer et faire la différence.</p>
        </div>

        <div className="landing-project-grid row g-4">
          {visibleProjects.map((project) => (
            <div className="col-12 col-md-6 col-xl-4" key={project.id}>
              <div id={`project-${project.id}`}>
                <article className="landing-project-card h-100">
                  <p className="landing-project-card__period">{project.period}</p>
                  <h3>{project.title}</h3>
                  <p className="landing-project-card__description">{project.description}</p>
                  <ul className="landing-project-card__skills">
                    {namesFor(skills, project.skillIds).map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <p className="landing-project-card__meta">
                    Mentor : {project.mentor} · {project.duration}
                  </p>
                  <button
                    className="landing-project-card__button"
                    onClick={() => setSelected(project)}
                    type="button"
                  >
                    Découvrir le projet <span aria-hidden="true">→</span>
                  </button>
                </article>
              </div>
            </div>
          ))}
        </div>

        {visibleProjects.length === 0 && (
          <p className="landing-projects__empty">
            Aucun projet ne correspond à votre recherche.{' '}
            <button
              onClick={() => {
                setActiveCategory(null)
                setQuery('')
              }}
              type="button"
            >
              Afficher tous les projets
            </button>
          </p>
        )}
      </section>

      <section className="landing-process" id="candidatures">
        <div className="landing-section-heading">
          <p className="landing-section-heading__eyebrow">Simple comme bonjour</p>
          <h2>Votre aventure en 3 étapes</h2>
          <p>Tout ce qu’il faut pour passer de l’envie à l’expérience.</p>
        </div>
        <div className="landing-process__steps row g-4">
          <div className="col-12 col-md-4">
            <div className="landing-process__step h-100">
              <span aria-hidden="true" className="landing-process__icon">⌕</span>
              <strong>ÉTAPE 01</strong>
              <h3>Choisir un projet</h3>
              <p>Parcourez les missions et trouvez celle qui fait écho à vos ambitions.</p>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="landing-process__step h-100">
              <span aria-hidden="true" className="landing-process__icon">→</span>
              <strong>ÉTAPE 02</strong>
              <h3>Présentez votre profil</h3>
              <p>Partagez vos compétences et votre motivation en quelques instants.</p>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="landing-process__step h-100">
              <span aria-hidden="true" className="landing-process__icon">✳</span>
              <strong>ÉTAPE 03</strong>
              <h3>Donnez vie à vos idées</h3>
              <p>Échangez avec votre mentor et commencez une expérience qui compte.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-contact" id="contact">
        <div className="landing-contact__content">
          <p className="landing-section-heading__eyebrow">À vous de jouer</p>
          <h2>Prêt à faire le premier pas ?</h2>
          <p>Votre prochain grand projet commence peut-être par une simple candidature.</p>
          <a className="landing-contact__button" href="#projets">
            Trouver mon stage <span aria-hidden="true">→</span>
          </a>
        </div>
        <div aria-hidden="true" className="landing-contact__decoration">
          <span>DEV</span><span>TEC</span>
        </div>
      </section>

      {selected && (
        <div className="landing-modal-backdrop" onClick={closeModals}>
          <div
            aria-labelledby="landing-project-title"
            aria-modal="true"
            className="landing-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label="Fermer" 
              className="landing-modal__close"
              onClick={closeModals}
              type="button"
            >
              ×
            </button>
            <p className="landing-modal__eyebrow">{selected.period} · {selected.duration}</p>
            <h2 id="landing-project-title">{selected.title}</h2>
            <p className="landing-modal__description">{selected.description}</p>

            <h3>Objectifs du projet</h3>
            <ul>
              {selected.objectives.map((objective) => <li key={objective}>{objective}</li>)}
            </ul>

            <h3>Missions prévues</h3>
            <ul>
              {selected.tasks.map((task) => <li key={task}>{task}</li>)}
            </ul>

            <h3>Profil recherché</h3>
            <div className="landing-modal__profile">
              <div className="landing-modal__profile-item">
                <strong>Niveaux :</strong> {namesFor(levels, selected.levelIds).join(', ')}
              </div>
              <div className="landing-modal__profile-item">
                <strong>Compétences :</strong> {namesFor(skills, selected.skillIds).join(', ')}
              </div>
              <div className="landing-modal__profile-item">
                <strong>Mentor :</strong> {selected.mentor}
              </div>
            </div>

            <button
              className="landing-modal__primary"
              onClick={() => {
                setApplying(selected)
                setSelected(null)
              }}
              type="button"
            >
              Postuler à ce projet
            </button>
          </div>
        </div>
      )}

      {applying && (
        <div className="landing-modal-backdrop" onClick={closeModals}>
          <div
            aria-labelledby="landing-application-title"
            aria-modal="true"
            className="landing-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label="Fermer"
              className="landing-modal__close"
              onClick={closeModals}
              type="button"
            >
              ×
            </button>
            <p className="landing-modal__eyebrow">Candidature · {applying.title}</p>
            <h2 id="landing-application-title">Postuler à ce projet</h2>

            <form className="landing-application-form" onSubmit={submitApplication}>
              <label>
                Nom et prénom
                <input name="nomCandidat" required type="text" />
              </label>
              <label>
                Adresse e-mail
                <input name="email" required type="email" />
              </label>
              <label>
                Niveau d’études
                <select defaultValue="" name="niveauEtudesId" required>
                  <option disabled value="">Choisissez votre niveau</option>
                  {levels.map((level) => (
                    <option key={level.id} value={level.id}>{level.name}</option>
                  ))}
                </select>
              </label>
              <fieldset>
                <legend>Compétences</legend>
                {skills.map((skill) => (
                  <label key={skill.id}>
                    <input name="competenceIds" type="checkbox" value={skill.id} />
                    {skill.name}
                  </label>
                ))}
              </fieldset>
              <button className="landing-modal__primary" type="submit">
                Envoyer ma candidature
              </button>
            </form>

            {feedback && <p className="landing-modal__feedback" role="status">{feedback}</p>}
          </div>
        </div>
      )}
    </main>
  )
}

export default LandingPage
