import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './NavBar.css';

const NavBar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <Link to="/" className="navbar-brand">Healthcare System</Link>
                {user?.role === 'patient' && (
                    <>
                        <Link to="/doctors" className="nav-link">Find Doctors</Link>
                        <Link to="/appointments" className="nav-link">My Appointments</Link>
                        <Link to="/medical-records" className="nav-link">My Records</Link>
                        <Link to="/prescriptions" className="nav-link">Prescriptions</Link>
                    </>
                )}
                {user?.role === 'doctor' && (
                    <>
                        <Link to="/appointments" className="nav-link">My Schedule</Link>
                        <Link to="/patients" className="nav-link">My Patients</Link>
                        <Link to="/medical-records" className="nav-link">Patient Records</Link>
                    </>
                )}
                {user?.role === 'admin' && (
                    <>
                        <Link to="/doctors" className="nav-link">Manage Doctors</Link>
                        <Link to="/patients" className="nav-link">User Directory</Link>
                        <Link to="/appointments" className="nav-link">All Appointments</Link>
                    </>
                )}
            </div>
            <div className="navbar-right">
                {user && (
                    <>
                        <span className="nav-user">{user.name}</span>
                        <Link to="/profile" className="nav-link">Profile</Link>
                        <button className="nav-button" onClick={handleLogout}>Logout</button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default NavBar;
