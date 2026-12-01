import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

const links = [
  { label: 'Accueil', href: '/#accueil' },
  { label: 'Domaines', href: '/#domaines' },
  { label: 'Nos stages', href: '/#projets' },
  { label: 'Comment ça marche', href: '/#candidatures' },
  { label: 'Contact', href: '/#contact' },
]

function Navbar() {
  const location = useLocation()
  const isLandingPage = location.pathname === '/'

  return (
    <header className={`site-navbar${isLandingPage ? ' site-navbar--landing' : ''}`}>
      <a aria-label="DevTec Stages, accueil" className="site-navbar__brand" href="/#accueil">
        <img className="navbar-logo" src="/devtec-logo.png" alt="DevTec Stages" />
      </a>

      <nav aria-label="Navigation principale" className="site-navbar__nav">
        <ul className="navbar-links">
          {links.map(({ label, href }) => (
            <li key={href}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <Link className="navbar-login" to="/login">
        Connexion <span aria-hidden="true">→</span>
      </Link>
    </header>
  )
}

export default Navbar
