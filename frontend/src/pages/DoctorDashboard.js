import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getDashboardStats } from '../api/axios';
import { Link } from 'react-router-dom';

const DoctorDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const { data } = await getDashboardStats();
            setStats(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard:', error);
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-container">Loading...</div>;

    const StatCard = ({ title, value, icon, color, link }) => (
        <Link to={link} className="stat-card-link">
            <div className="stat-card" style={{ borderLeft: `5px solid ${color}` }}>
                <div className="stat-info">
                    <span className="stat-title">{title}</span>
                    <span className="stat-value">{value}</span>
                </div>
                <div className="stat-icon" style={{ color: color }}>{icon}</div>
            </div>
        </Link>
    );

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Doctor Dashboard - <span className="user-name">Dr. {user?.name}</span> 👨‍⚕️</h1>
                <p>Manage your patients and upcoming slots.</p>
            </header>

            <div className="stats-grid">
                <StatCard title="Total Patients" value={stats?.totalPatients || 0} icon="👥" color="#3498db" link="/patients" />
                <StatCard title="Today's Appointments" value={stats?.todayAppointments || 0} icon="📅" color="#e74c3c" link="/appointments" />
                <StatCard title="Pending" value={stats?.pendingAppointments || 0} icon="⏳" color="#f39c12" link="/appointments" />
                <StatCard title="Completed" value={stats?.completedAppointments || 0} icon="✅" color="#2ecc71" link="/appointments" />
            </div>

            <div className="dashboard-actions">
                <h2>Doctor Tools</h2>
                <div className="action-buttons">
                    <Link to="/appointments" className="btn btn-primary">Manage Schedule</Link>
                    <Link to="/patients" className="btn btn-secondary">Patient Records</Link>
                </div>
            </div>

            <div className="recent-activity">
                <h2>Upcoming Appointments</h2>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats?.recentAppointments?.map(apt => (
                                <tr key={apt._id}>
                                    <td>{apt.patient?.firstName} {apt.patient?.lastName}</td>
                                    <td>{new Date(apt.appointmentDate).toLocaleDateString()}</td>
                                    <td>{apt.timeSlot?.startTime}</td>
                                    <td><span className={`status-badge ${apt.status}`}>{apt.status}</span></td>
                                </tr>
                            )) || <tr><td colSpan="4">No upcoming appointments</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            <style jsx>{`
                .dashboard-container { padding: 40px; max-width: 1200px; margin: 0 auto; }
                .dashboard-header { margin-bottom: 40px; }
                .dashboard-header h1 { font-size: 2.5rem; color: #333; }
                .user-name { color: #2ecc71; }
                .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 40px; }
                .stat-card-link { text-decoration: none; color: inherit; }
                .stat-card { background: white; padding: 25px; border-radius: 15px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 15px rgba(0,0,0,0.05); transition: transform 0.3s; }
                .stat-card:hover { transform: translateY(-5px); }
                .stat-info { display: flex; flex-direction: column; }
                .stat-title { font-size: 0.95rem; color: #1e293b; font-weight: 600; }
                .stat-value { font-size: 2rem; font-weight: 800; margin-top: 5px; color: #0f172a; }
                .stat-icon { font-size: 2.5rem; }
                .dashboard-actions { margin-bottom: 40px; }
                .action-buttons { display: flex; gap: 15px; margin-top: 15px; }
                .btn { padding: 12px 25px; border-radius: 8px; font-weight: 600; text-decoration: none; }
                .btn-primary { background: #2ecc71; color: white; }
                .btn-secondary { background: #6c757d; color: white; }
                .data-table { width: 100%; border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
                .data-table th { background: #f1f5f9; color: #0f172a; font-weight: 700; }
                .data-table th, .data-table td { padding: 15px; text-align: left; border-bottom: 1px solid #e2e8f0; color: #1e293b; }
                .status-badge { padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; }
                .status-badge.completed { background: #d4edda; color: #155724; }
                .status-badge.confirmed { background: #d1ecf1; color: #0c5460; }
                .status-badge.pending { background: #fff3cd; color: #856404; }
            `}</style>
        </div>
    );
};

export default DoctorDashboard;
