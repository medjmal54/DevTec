import { Link, useLocation } from 'react-router-dom'
import './AdminNavbar.css'

const agentRHLinks = [
  { label: 'Tableau de bord', href: '/agent-rh' },
  { label: 'Projets', href: '/agent-rh/projets' },
  { label: 'Candidatures', href: '/agent-rh/candidatures' },
]

const mentorLinks = [
  { label: 'Tableau de bord', href: '/mentor' },
  { label: 'Candidatures', href: '/mentor/candidatures' },
  { label: 'Mes projets', href: '/mentor/projets' },
]

function AdminNavbar({ userRole }) {
  const location = useLocation()
  const links = userRole === 'MENTOR' ? mentorLinks : agentRHLinks

  return (
    <header className="admin-navbar">
      <div className="admin-navbar__top">
        <Link aria-label="DevTec Stages, accueil" className="admin-navbar__brand" to="/">
          <img src="/devtec-logo.png" alt="DevTec Stages" />
        </Link>

        <div className="admin-navbar__user">
          <div className="admin-navbar__identity">
            <span className="admin-navbar__name">
              {userRole === 'MENTOR' ? 'Espace mentor' : 'Administration'}
            </span>
            <span className="admin-navbar__role">
              {userRole === 'MENTOR' ? 'Mentor' : 'Agent RH'}
            </span>
          </div>
          <Link aria-label="Déconnexion" className="admin-navbar__logout" to="/login">
            <img
              alt=""
              className="admin-navbar__avatar"
              src="/Default-image.jpg"
            />
            <span className="admin-navbar__logout-label">Déconnexion</span>
          </Link>
        </div>
      </div>

      <nav aria-label="Navigation administrateur" className="admin-navbar__nav">
        <ul className="admin-navbar__links">
          {links.map(({ label, href }) => {
            const isActive = location.pathname === href
              || (href !== '/mentor' && href !== '/agent-rh' && location.pathname.startsWith(`${href}/`))

            return (
              <li key={href}>
                <Link
                  aria-current={isActive ? 'page' : undefined}
                  className={isActive ? 'is-active' : ''}
                  to={href}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}

export default AdminNavbar