import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar.jsx'
import Footer from './components/Footer/Footer.jsx'
import AdminNavbar from './components/Navbar/AdminNavbar.jsx'
import LandingPage from './pages/LandingPage/LandingPage.jsx'
import LoginPage from './pages/LoginPage/LoginPage.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'
import AgentRHDashboard from './pages/AgentRH/AgentRHDashboard.jsx'
import MentorDashboard from './pages/Mentor/MentorDashboard.jsx'
import ActorDashboard from './pages/Actor/ActorDashboard.jsx'
import CandidateDashboard from './pages/Candidate/CandidateDashboard.jsx'
import CandidateActivationPage from './pages/LoginPage/CandidateActivationPage.jsx'
import { AppStateProvider } from './state/AppState.jsx'
import { useAppState } from './state/useAppState.js'
import './App.css'

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}

function DashboardLayout({ userRole }) {
  const location = useLocation()
  const { user, status, error } = useAppState()
  const isPaletteRoute = /\/(projets|candidatures|conventions|gestion|comptes|candidat)$/.test(location.pathname)
  if (status === 'loading') {
    return <main className="role-dashboard"><p className="dashboard-message">Vérification de la session…</p></main>
  }
  if (status === 'error') {
    return <main className="role-dashboard"><p className="dashboard-message dashboard-message--error" role="alert">{error}</p></main>
  }
  if (status !== 'authenticated' || !user) {
    return <Navigate replace state={{ from: location }} to="/login" />
  }
  if (user.role !== userRole) {
    const home = user.role === 'MENTOR' ? '/mentor'
      : user.role === 'ACTOR' ? '/administrateur/comptes'
        : user.role === 'CANDIDAT' ? '/candidat' : '/agent-rh'
    return <Navigate replace to={home} />
  }
  return (
    <div className={`dashboard-layout${isPaletteRoute ? ' dashboard-layout--palette' : ''}${userRole === 'ACTOR' ? ' dashboard-layout--actor' : ''}`}>
      {userRole !== 'CANDIDAT' && <AdminNavbar userRole={userRole} user={user} />}
      <Outlet />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppStateProvider>
        <Routes>
          <Route element={<LoginPage />} path="/login" />
          <Route element={<CandidateActivationPage />} path="/activate-candidate" />
          <Route element={<PublicLayout />}>
            <Route element={<LandingPage />} path="/" />
            <Route element={<NotFound />} path="*" />
          </Route>
          <Route element={<DashboardLayout userRole="AGENT_RH" />}>
            <Route element={<AgentRHDashboard />} path="/agent-rh" />
            <Route element={<AgentRHDashboard />} path="/agent-rh/projets" />
            <Route element={<AgentRHDashboard />} path="/agent-rh/candidatures" />
            <Route element={<AgentRHDashboard />} path="/agent-rh/conventions" />
          </Route>
          <Route element={<DashboardLayout userRole="MENTOR" />}>
            <Route element={<MentorDashboard />} path="/mentor" />
            <Route element={<MentorDashboard />} path="/mentor/candidatures" />
            <Route element={<MentorDashboard />} path="/mentor/projets" />
            <Route element={<MentorDashboard />} path="/mentor/gestion" />
          </Route>
          <Route element={<DashboardLayout userRole="ACTOR" />}>
            <Route element={<ActorDashboard />} path="/administrateur" />
            <Route element={<ActorDashboard />} path="/administrateur/comptes" />
          </Route>
          <Route element={<DashboardLayout userRole="CANDIDAT" />}>
            <Route element={<CandidateDashboard />} path="/candidat" />
          </Route>
        </Routes>
      </AppStateProvider>
    </BrowserRouter>
  )
}

