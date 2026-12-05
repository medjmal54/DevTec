import { useEffect, useMemo, useState } from 'react'
import { AppStateContext } from './AppStateContext.js'
import { API_URL } from '../utils/dashboard'

export function AppStateProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function restoreAuthentication() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, { credentials: 'include' })
        if (response.status === 401 || response.status === 403) {
          if (active) setStatus('unauthenticated')
          return
        }
        if (!response.ok) throw new Error(`Impossible de vérifier la session (${response.status}).`)
        const account = await response.json()
        if (active) {
          setUser(account)
          setStatus('authenticated')
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Impossible de vérifier la session.')
          setStatus('error')
        }
      }
    }
    restoreAuthentication()
    return () => { active = false }
  }, [])

  async function login(loginName, password) {
    setError('')
    setStatus('loading')
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ login: loginName, mdp: password }),
      })
      if (!response.ok) throw new Error('Identifiants invalides.')
      const result = await response.json()
      const accountResponse = await fetch(`${API_URL}/api/auth/me`, { credentials: 'include' })
      if (!accountResponse.ok) {
        throw new Error(`Connexion réussie, mais le profil n’a pas pu être chargé (${accountResponse.status}).`)
      }
      const account = await accountResponse.json()
      if (account.role !== result.role) {
        throw new Error('Le rôle reçu ne correspond pas au profil connecté.')
      }
      setUser(account)
      setStatus('authenticated')
      return account
    } catch (loginError) {
      setUser(null)
      setStatus('unauthenticated')
      throw loginError
    }
  }

  async function logout() {
    const response = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    })
    if (!response.ok) throw new Error(`La déconnexion a échoué (${response.status}).`)
    setUser(null)
    setStatus('unauthenticated')
    setError('')
  }

  async function activateCandidate(token, password) {
    const response = await fetch(`${API_URL}/api/auth/candidate/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token, password }),
    })
    if (!response.ok) {
      let message = 'Impossible d’activer le compte candidat.'
      try {
        const result = await response.json()
        if (result.message) message = result.message
      } catch {
        message = `Impossible d’activer le compte candidat (${response.status}).`
      }
      throw new Error(message)
    }
  }

  const value = useMemo(() => ({
    user,
    status,
    error,
    login,
    logout,
    activateCandidate,
  }), [user, status, error])

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}
