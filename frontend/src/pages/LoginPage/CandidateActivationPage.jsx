import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAppState } from '../../state/useAppState.js'
import './LoginPage.css'

export default function CandidateActivationPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { activateCandidate } = useAppState()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const token = searchParams.get('token') || ''

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmation) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    try {
      await activateCandidate(token, password)
      setSuccess(true)
    } catch (activationError) {
      setError(activationError.message || 'Impossible d’activer le compte.')
    }
  }

  return (
    <main className="login-page">
      <div className="login-page__container">
        <Link className="login-page__brand" to="/">
          <img alt="DevTec Stages" src="/devtec-logo.png" />
        </Link>
        {success ? (
          <div className="candidate-activation__success">
            <h1 className="login-page__title">Compte activé</h1>
            <p className="login-page__subtitle">Votre espace candidat est prêt. Connectez-vous avec votre adresse e-mail et le mot de passe choisi.</p>
            <button className="login-page__submit" onClick={() => navigate('/login', { replace: true })} type="button">Aller à la connexion</button>
          </div>
        ) : (
          <form className="login-page__form" onSubmit={submit}>
            <h1 className="login-page__title">Activer mon espace candidat</h1>
            <p className="login-page__subtitle">Choisissez un mot de passe pour suivre l’avancement de votre stage.</p>
            {!token && <p className="login-page__error" role="alert">Le lien d’activation est incomplet. Demandez un nouveau lien au service RH.</p>}
            <div className="login-page__input-group">
              <input autoComplete="new-password" id="candidate-password" minLength="10" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
              <label htmlFor="candidate-password"><span className="login-page__label-text">Mot de passe (10 caractères minimum)</span></label>
            </div>
            <div className="login-page__input-group">
              <input autoComplete="new-password" id="candidate-password-confirmation" onChange={(event) => setConfirmation(event.target.value)} required type="password" value={confirmation} />
              <label htmlFor="candidate-password-confirmation"><span className="login-page__label-text">Confirmer le mot de passe</span></label>
            </div>
            {error && <p className="login-page__error" role="alert">{error}</p>}
            <div className="login-page__actions">
              <button className="login-page__submit" disabled={!token} type="submit">Activer mon compte</button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}
