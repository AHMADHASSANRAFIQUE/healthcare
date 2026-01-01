import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getDashboardStats } from '../api/axios';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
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
                <h1>Admin Control Panel ⚙️</h1>
                <p>System overview and management.</p>
            </header>

            <div className="stats-grid">
                <StatCard title="Total Patients" value={stats?.totalPatients || 0} icon="👥" color="#3498db" link="/patients" />
                <StatCard title="Total Doctors" value={stats?.totalDoctors || 0} icon="👨‍⚕️" color="#2ecc71" link="/doctors" />
                <StatCard title="Today's Appointments" value={stats?.todayAppointments || 0} icon="📅" color="#e74c3c" link="/appointments" />
                <StatCard title="Total Revenue" value={`$${stats?.totalRevenue || 0}`} icon="💰" color="#f39c12" link="/dashboard" />
            </div>

            <div className="dashboard-actions">
                <h2>Admin Utilities</h2>
                <div className="action-buttons">
                    <Link to="/doctors" className="btn btn-primary">Manage Doctors</Link>
                    <Link to="/patients" className="btn btn-secondary">User Directory</Link>
                    <Link to="/appointments" className="btn btn-info">System Schedule</Link>
                </div>
            </div>

            <div className="recent-activity">
                <h2>System Overview</h2>
                <div className="admin-status">
                    <div className="status-item">
                        <span>API Status:</span>
                        <span className="status-online">Online</span>
                    </div>
                    <div className="status-item">
                        <span>Database:</span>
                        <span className="status-online">Connected</span>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .dashboard-container { padding: 40px; max-width: 1200px; margin: 0 auto; }
                .dashboard-header { margin-bottom: 40px; }
                .dashboard-header h1 { font-size: 2.5rem; color: #333; }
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
                .btn-primary { background: #3498db; color: white; }
                .btn-secondary { background: #6c757d; color: white; }
                .btn-info { background: #17a2b8; color: white; }
                .admin-status { background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
                .status-item { display: flex; gap: 20px; margin-bottom: 10px; font-weight: 500; }
                .status-online { color: #28a745; }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
