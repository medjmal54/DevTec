import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAppState } from '../../state/useAppState.js'
import './LoginPage.css'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAppState()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const account = await login(email, password)
      const home = account.role === 'MENTOR' ? '/mentor'
        : account.role === 'ACTOR' ? '/administrateur/comptes'
          : account.role === 'CANDIDAT' ? '/candidat' : '/agent-rh'
      const returnTo = location.state?.from?.pathname
      navigate(returnTo?.startsWith(home) ? returnTo : home, { replace: true })
    } catch (loginError) {
      setError(loginError.message || 'Connexion impossible. Vérifiez vos identifiants.')
    }
  }

  return (
    <main className="login-page">
      <div className="login-page__background" aria-hidden="true" />
      <div className="login-page__container">
        <a className="login-page__brand" href="/#accueil">
          <img src="/devtec-logo.png" alt="DevTec Stages" />
        </a>
        <div className="login-page__form-wrapper">
          <form className="login-page__form" onSubmit={handleSubmit}>
            <h2 className="login-page__title">Connexion</h2>
            <p className="login-page__subtitle">Accédez à votre espace de candidature</p>

            <div className="login-page__input-group">
              <input autoComplete="username" id="login-email" onChange={(e) => setEmail(e.target.value)} required type="text" value={email} />
              <label htmlFor="login-email"><span className="login-page__label-text">Identifiant</span></label>
            </div>

            <div className="login-page__input-group">
              <input autoComplete="current-password" id="login-password" onChange={(e) => setPassword(e.target.value)} required type="password" value={password} />
              <label htmlFor="login-password"><span className="login-page__label-text">Mot de passe</span></label>
            </div>

            {error && <p className="login-page__error" role="alert">{error}</p>}

            <div className="login-page__actions">
              <button className="login-page__submit" type="submit">Se connecter</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}

export default LoginPage
