import './Footer.css'

const links = [
  { label: 'Accueil', href: '/#accueil' },
  { label: 'Domaines', href: '/#domaines' },
  { label: 'Nos stages', href: '/#projets' },
  { label: 'Comment ça marche', href: '/#candidatures' },
  { label: 'Contact', href: '/#contact' },
]

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top row g-4">
        <div className="footer__brand col-12 col-md-6 col-lg-6">
          <a className="footer__brand-link" href="/">
            <img className="footer__logo" src="/devtec-logo.png" alt="DevTec Stages" />
          </a>
          <p>
            La plateforme de gestion des stages de DevTec : projets, candidatures
            et suivi des mentors au même endroit.
          </p>
        </div>

        <nav aria-label="Liens du pied de page" className="footer__nav col-6 col-lg-3">
          <h2>Navigation</h2>
          <ul className="list-unstyled">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__contact col-6 col-lg-3">
          <h2>Contact</h2>
          <p>Service RH · DevTec</p>
          <p>123 Rue de l’Innovation</p>
          <p>3000 Sfax, Tunisie</p>
        </div>
      </div>

      <div className="footer__bottom d-flex flex-wrap justify-content-between gap-3 pt-4 mt-5 border-top">
        <p>© {new Date().getFullYear()} DevTec. Tous droits réservés.</p>
        <p>Gestion des stages · {new Date().getFullYear()}</p>
      </div>
    </footer>
  )
}

export default Footer
