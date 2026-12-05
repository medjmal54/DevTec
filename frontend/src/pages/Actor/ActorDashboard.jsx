import GestionSection from '../AgentRH/GestionSection.jsx'
import '../Dashboard.css'

export default function ActorDashboard() {
  return (
    <main className="role-dashboard role-dashboard--palette">
      <div className="dashboard-shell"> 
        <GestionSection accountOnly />
      </div>
    </main>
  )
}
