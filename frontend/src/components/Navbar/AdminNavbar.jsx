import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAppState } from '../../state/useAppState.js'
import './AdminNavbar.css'

const agentRHLinks = [
  { label: 'Tableau de bord', href: '/agent-rh' },
  { label: 'Projets', href: '/agent-rh/projets' },
  { label: 'Candidatures', href: '/agent-rh/candidatures' },
  { label: 'Conventions', href: '/agent-rh/conventions' },
]

const mentorLinks = [
  { label: 'Tableau de bord', href: '/mentor' },
  { label: 'Candidatures', href: '/mentor/candidatures' },
  { label: 'Mes projets', href: '/mentor/projets' },
  { label: 'Gestion', href: '/mentor/gestion' },
]

const actorLinks = [
  { label: 'Gestion des comptes', href: '/administrateur/comptes' },
]

function AdminNavbar({ userRole, user }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAppState()
  const [logoutError, setLogoutError] = useState('')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const links = userRole === 'MENTOR' ? mentorLinks : userRole === 'ACTOR' ? actorLinks : agentRHLinks
  const roleLabel = userRole === 'MENTOR' ? 'Mentor' : userRole === 'ACTOR' ? 'Administrateur' : 'Agent RH'

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      setProfileMenuOpen(false)
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Impossible de se déconnecter.')
    }
  }

  return (
    <header className={`admin-navbar${userRole === 'ACTOR' ? ' admin-navbar--actor' : ''}`}>
      <div className="admin-navbar__top">
        <Link aria-label="DevTec Stages, accueil" className="admin-navbar__brand" to="/">
          <img src="/devtec-logo.png" alt="DevTec Stages" />
        </Link>

        <div className="admin-navbar__user">
          <div className="admin-navbar__identity">
            <span className="admin-navbar__name">
              {user?.login || roleLabel}
            </span>
            <span className="admin-navbar__role">{roleLabel}</span>
          </div>
          <div
            className={`admin-navbar__profile${profileMenuOpen ? ' is-open' : ''}`}
            onMouseEnter={() => setProfileMenuOpen(true)}
            onMouseLeave={() => setProfileMenuOpen(false)}
          >
            <button
              aria-expanded={profileMenuOpen}
              aria-haspopup="true"
              aria-label="Ouvrir le menu du profil"
              className="admin-navbar__profile-trigger"
              onClick={() => setProfileMenuOpen((open) => !open)}
              type="button"
            >
              <img alt="" className="admin-navbar__avatar" src="/Default-image.jpg" />
              <span aria-hidden="true" className="admin-navbar__profile-chevron">⌄</span>
            </button>
            <div className="admin-navbar__profile-menu">
              <div className="admin-navbar__profile-menu-identity">
                <strong>{user?.login || roleLabel}</strong>
                <span>{roleLabel}</span>
              </div>
              {logoutError && <p className="admin-navbar__error" role="alert">{logoutError}</p>}
              <button className="admin-navbar__profile-logout" onClick={handleLogout} type="button">
                Déconnexion
              </button>
            </div>
          </div>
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