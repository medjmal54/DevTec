import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar.jsx'
import Footer from './components/Footer/Footer.jsx'
import AdminNavbar from './components/Navbar/AdminNavbar.jsx'
import LandingPage from './pages/LandingPage/LandingPage.jsx'
import LoginPage from './pages/LoginPage/LoginPage.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'
import AgentRHDashboard from './pages/AgentRH/AgentRHDashboard.jsx'
import MentorDashboard from './pages/Mentor/MentorDashboard.jsx'
import './App.css'

function Layout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}

function AdminLayout({ userRole }) {
  return (
    <>
      <AdminNavbar userRole={userRole} />
      <Outlet />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LoginPage />} path="/login" />
        <Route element={<Layout />}>
          <Route element={<LandingPage />} path="/" />
          <Route element={<NotFound />} path="*" />
        </Route>
        <Route element={<AdminLayout userRole="AGENT_RH" />}>
          <Route element={<AgentRHDashboard />} path="/agent-rh" />
          <Route element={<AgentRHDashboard />} path="/agent-rh/projets" />
          <Route element={<AgentRHDashboard />} path="/agent-rh/candidatures" />
          <Route element={<AgentRHDashboard />} path="/agent-rh/stats" />
        </Route>
        <Route element={<AdminLayout userRole="MENTOR" />}>
          <Route element={<MentorDashboard />} path="/mentor" />
          <Route element={<MentorDashboard />} path="/mentor/candidatures" />
          <Route element={<MentorDashboard />} path="/mentor/projets" />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
