/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './MentorDashboard.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

function MentorDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
      const loadData = () => {
        // Check for demo data in localStorage
        const demoProjects = localStorage.getItem('demoProjects')
        const userName = localStorage.getItem('userName') || 'Mentor'
      
        if (demoProjects) {
          const parsedProjects = JSON.parse(demoProjects)
          const demoCandidatures = parsedProjects.map((p, i) => ({
            id: i + 1,
            nomCandidat: `Candidat ${i + 1}`,
            email: `candidat${i + 1}@example.com`,
            niveauEtudes: i % 2 === 0 ? 'Licence 3' : 'Ingénieur',
            projetId: p.id,
            statut: 'En attente'
          }))
          return {
            projects: parsedProjects,
            candidatures: demoCandidatures,
            user: { login: userName, role: 'MENTOR' }
          }
        }
        return null
      }

      const demoData = loadData()
      if (demoData) {
        setProjects(demoData.projects)
        setCandidatures(demoData.candidatures)
        setUser(demoData.user)
        setLoading(false)
    } else {
      // Fallback to API if no demo data
      const fetchData = async () => {
        try {
          const [projRes, canRes] = await Promise.all([
            fetch(`${API_URL}/api/projets`),
            fetch(`${API_URL}/api/candidatures`)
          ])
            const projData = projRes.ok ? await projRes.json() : []
            const canData = canRes.ok ? await canRes.json() : []
            setProjects(projData)
            setCandidatures(canData)
        } catch {
          // Handle error
        }
          const userName = localStorage.getItem('userName') || 'Mentor'
          setUser({ login: userName, role: 'MENTOR' })
          setLoading(false)
      }
      fetchData()
    }
  }, [])

  if (loading) {
    return <div className="mentor-dashboard">Chargement...</div>
  }

  return (
    <div className="mentor-dashboard">
      <header className="mentor-dashboard__header">
        <h1>Espace Mentor</h1>
        <div className="mentor-dashboard__user">
          <span className="mentor-dashboard__username">{user?.login}</span>
          <button 
            className="mentor-dashboard__logout"
            onClick={() => {
              localStorage.removeItem('token')
              localStorage.removeItem('userRole')
              localStorage.removeItem('userName')
              localStorage.removeItem('demoProjects')
              localStorage.removeItem('demoLevels')
              localStorage.removeItem('demoSkills')
              navigate('/login')
            }}
          >
            Déconnexion
          </button>
        </div>
      </header>

      <nav className="mentor-dashboard__nav">
        <button 
          className={`mentor-dashboard__nav-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Vue d'ensemble
        </button>
        <button 
          className={`mentor-dashboard__nav-btn ${activeTab === 'candidatures' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('candidatures')}
        >
          Candidatures ({candidatures.length})
        </button>
        <button 
          className={`mentor-dashboard__nav-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Mes projets
        </button>
      </nav>

      <main className="mentor-dashboard__content">
        {activeTab === 'overview' && (
          <section className="mentor-dashboard__section">
            <h2>Vue d'ensemble</h2>
            <div className="mentor-dashboard__stats">
              <div className="mentor-dashboard__stat-card">
                <h3>{projects.length}</h3>
                <p>Projets encadrés</p>
              </div>
              <div className="mentor-dashboard__stat-card">
                <h3>{candidatures.length}</h3>
                <p>Candidatures reçues</p>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'candidatures' && (
          <section className="mentor-dashboard__section">
            <h2>Candidatures à traiter</h2>
            <div className="mentor-dashboard__candidatures">
              {candidatures.length === 0 ? (
                <p>Aucune candidature à traiter pour le moment.</p>
              ) : (
                candidatures.map((candidature) => (
                  <div key={candidature.id} className="mentor-dashboard__candidature-card">
                    <div className="mentor-dashboard__candidature-info">
                      <h3>{candidature.nomCandidat}</h3>
                      <p>{candidature.email}</p>
                      <p>Niveau: {candidature.niveauEtudes}</p>
                    </div>
                    <div className="mentor-dashboard__candidature-actions">
                      <button className="mentor-dashboard__action-btn mentor-dashboard__action-btn--accept">
                        Accepter
                      </button>
                      <button className="mentor-dashboard__action-btn mentor-dashboard__action-btn--reject">
                        Rejeter
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activeTab === 'projects' && (
          <section className="mentor-dashboard__section">
            <h2>Mes projets de stage</h2>
            <div className="mentor-dashboard__projects">
              {projects.map((project) => (
                <div key={project.id} className="mentor-dashboard__project-card">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="mentor-dashboard__project-meta">
                    <span>Durée: {project.duration}</span>
                    <span>Compétences: {project.skillIds?.length || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default MentorDashboard