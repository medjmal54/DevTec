/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './AgentRHDashboard.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

function AgentRHDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('projects')

  useEffect(() => {
      const loadData = () => {
        // Check for demo data in localStorage
        const demoProjects = localStorage.getItem('demoProjects')
        const userName = localStorage.getItem('userName') || 'Agent RH'
      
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
            user: { login: userName, role: 'AGENT_RH' }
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
          const userName = localStorage.getItem('userName') || 'Agent RH'
          setUser({ login: userName, role: 'AGENT_RH' })
          setLoading(false)
      }
      fetchData()
    }
  }, [])

  if (loading) {
    return <div className="agent-dashboard">Chargement...</div>
  }

  return (
    <div className="agent-dashboard">
      <header className="agent-dashboard__header">
        <h1>Tableau de bord Agent RH</h1>
        <div className="agent-dashboard__user">
          <span className="agent-dashboard__username">{user?.login}</span>
          <button 
            className="agent-dashboard__logout"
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

      <nav className="agent-dashboard__nav">
        <button 
          className={`agent-dashboard__nav-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Projets ({projects.length})
        </button>
        <button 
          className={`agent-dashboard__nav-btn ${activeTab === 'candidatures' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('candidatures')}
        >
          Candidatures ({candidatures.length})
        </button>
        <button 
          className={`agent-dashboard__nav-btn ${activeTab === 'stats' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Statistiques
        </button>
      </nav>

      <main className="agent-dashboard__content">
        {activeTab === 'projects' && (
          <section className="agent-dashboard__section">
            <h2>Projets de stage</h2>
            <div className="agent-dashboard__projects">
              {projects.map((project) => (
                <div key={project.id} className="agent-dashboard__project-card">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <span className="agent-dashboard__status">Actif</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'candidatures' && (
          <section className="agent-dashboard__section">
            <h2>Candidatures</h2>
            <div className="agent-dashboard__candidatures">
              {candidatures.map((candidature) => (
                <div key={candidature.id} className="agent-dashboard__candidature-card">
                  <h3>{candidature.nomCandidat}</h3>
                  <p>{candidature.email}</p>
                  <span className="agent-dashboard__status">En attente</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'stats' && (
          <section className="agent-dashboard__section">
            <h2>Statistiques</h2>
            <div className="agent-dashboard__stats">
              <div className="agent-dashboard__stat-card">
                <h3>{projects.length}</h3>
                <p>Projets actifs</p>
              </div>
              <div className="agent-dashboard__stat-card">
                <h3>{candidatures.length}</h3>
                <p>Candidatures reçues</p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default AgentRHDashboard