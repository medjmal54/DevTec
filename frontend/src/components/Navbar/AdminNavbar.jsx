import { Link, useLocation } from 'react-router-dom'
import './AdminNavbar.css'

const agentRHLinks = [
  { label: 'Projets', href: '/agent-rh/projets' },
  { label: 'Candidatures', href: '/agent-rh/candidatures' },
  { label: 'Statistiques', href: '/agent-rh/stats' },
]

const mentorLinks = [
  { label: 'Vue d\'ensemble', href: '/mentor' },
  { label: 'Candidatures', href: '/mentor/candidatures' },
  { label: 'Mes projets', href: '/mentor/projets' },
]

function AdminNavbar({ userRole }) {
  const location = useLocation()
  const links = userRole === 'MENTOR' ? mentorLinks : agentRHLinks

  return (
    <header className="admin-navbar">
      <div className="admin-navbar__container">
        <Link className="admin-navbar__brand" to="/">
          <img src="/devtec-logo.png" alt="DevTec Stages" />
        </Link>

        <nav className="admin-navbar__nav">
          <ul className="admin-navbar__links">
            {links.map(({ label, href }) => (
              <li key={href}>
                <Link 
                  to={href}
                  className={location.pathname === href ? 'is-active' : ''}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="admin-navbar__user">
          <span className="admin-navbar__role">{userRole === 'MENTOR' ? 'Mentor' : 'Agent RH'}</span>
          <Link className="admin-navbar__logout" to="/login">
            Déconnexion
          </Link>
        </div>
      </div>
    </header>
  )
}

export default AdminNavbar