/*
From Uiverse.io by shadyeljokers - https://uiverse.io/shadyeljokers/ugly-horse-50
MIT License, Copyright (c) shadyeljokers 
*/

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { projects, levels, skills } from '../../data/projects.js'
import './LoginPage.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ login: email, mdp: password }),
      })

      if (!response.ok) {
        throw new Error('Identifiants invalides')
      }

      const data = await response.json()
      localStorage.setItem('token', data.token || 'demo-token')
      localStorage.setItem('userRole', data.role || 'AGENT_RH')
      localStorage.setItem('userName', email)
      
      if (data.role === 'MENTOR') {
        navigate('/mentor')
      } else {
        navigate('/agent-rh')
      }
    } catch {
      setError('Connexion impossible. VÃ©rifiez vos identifiants.')
    }
  }

  const handleDemoLogin = (role) => {
    const demoCredentials = {
      AGENT_RH: { 
        email: 'agent.rh@devtec.com', 
        password: 'MotDePasse123', 
        role: 'AGENT_RH',
        name: 'Agent RH DevTec'
      },
      MENTOR: { 
        email: 'mentor@devtec.com', 
        password: 'MotDePasse123', 
        role: 'MENTOR',
        name: 'Mentor DevTec'
      }
    }
    
    const creds = demoCredentials[role]
    setEmail(creds.email)
    setPassword(creds.password)
    
    // Store demo user data
    localStorage.setItem('token', 'demo-token')
    localStorage.setItem('userRole', creds.role)
    localStorage.setItem('userName', creds.name)
    
    // Store demo projects data for authenticated pages
    localStorage.setItem('demoProjects', JSON.stringify(projects))
    localStorage.setItem('demoLevels', JSON.stringify(levels))
    localStorage.setItem('demoSkills', JSON.stringify(skills))
    
    if (creds.role === 'MENTOR') {
      navigate('/mentor')
    } else {
      navigate('/agent-rh')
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
            <p className="login-page__subtitle">AccÃ©dez Ã  votre espace de candidature</p>

            <div className="login-page__input-group">
              <input
                autoComplete="email"
                id="login-email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
              <label htmlFor="login-email">
                <span className="login-page__label-text">Email</span>
              </label>
            </div>

            <div className="login-page__input-group">
              <input
                autoComplete="current-password"
                id="login-password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
              <label htmlFor="login-password">
                <span className="login-page__label-text">Mot de passe</span>
              </label>
            </div>

            {error && (
              <p className="login-page__error" role="alert">
                {error}
              </p>
            )}

            <div className="login-page__actions">
              <button 
                className="login-page__submit" 
                type="submit"
              >
                Se connecter
              </button>
            </div>
          </form>

          <div className="login-page__demo">
            <p className="login-page__demo-title">Connexion dÃ©monstration</p>
            <div className="login-page__demo-buttons">
              <button 
                className="login-page__demo-btn"
                onClick={() => handleDemoLogin('AGENT_RH')}
                type="button"
              >
                Agent RH
              </button>
              <button 
                className="login-page__demo-btn"
                onClick={() => handleDemoLogin('MENTOR')}
                type="button"
              >
                Mentor
              </button>
            </div>
            <p className="login-page__demo-credentials">
              Email: <strong>agent.rh@devtec.com / mentor@devtec.com</strong><br />
              Mot de passe: <strong>MotDePasse123</strong>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default LoginPage

