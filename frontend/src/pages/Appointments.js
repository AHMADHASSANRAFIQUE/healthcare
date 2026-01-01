import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
    getAppointments,
    createAppointment,
    updateAppointmentStatus,
    getPatients,
    getAllUsers,
    getAvailableSlots
} from '../api/axios';

const Appointments = () => {
    const { user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        patient: '',
        doctor: '',
        appointmentDate: '',
        timeSlot: { startTime: '', endTime: '' },
        reasonForVisit: '',
        appointmentType: 'consultation'
    });

    useEffect(() => {
        fetchAppointments();
        if (user?.role !== 'patient') {
            fetchPatients();
        }
        if (user?.role !== 'doctor') {
            fetchDoctors();
        }
    }, []);

    const fetchAppointments = async () => {
        try {
            const { data } = await getAppointments();
            setAppointments(data.appointments || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching appointments:', error);
            setLoading(false);
        }
    };

    const fetchPatients = async () => {
        try {
            const { data } = await getPatients();
            setPatients(data.patients || []);
        } catch (error) {
            console.error('Error fetching patients:', error);
        }
    };

    const fetchDoctors = async () => {
        try {
            const { data } = await getAllUsers({ role: 'doctor' });
            setDoctors(data.users || []);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Format data to match backend expectations
            const appointmentData = {
                appointmentDate: formData.appointmentDate,
                timeSlot: formData.timeSlot,
                reasonForVisit: formData.reasonForVisit,
                appointmentType: formData.appointmentType
            };

            // Auto-fill based on user role
            if (user?.role === 'patient') {
                // Patient is booking - use their patient record and selected doctor
                appointmentData.patient = user.patientRecord;
                appointmentData.doctor = formData.doctor;
            } else if (user?.role === 'doctor') {
                // Doctor is booking - use selected patient and their own ID
                appointmentData.patient = formData.patient;
                appointmentData.doctor = user._id;
            } else {
                // Admin is booking - use both selected values
                appointmentData.patient = formData.patient;
                appointmentData.doctor = formData.doctor;
            }

            await createAppointment(appointmentData);
            alert('Appointment created successfully!');
            setShowModal(false);
            fetchAppointments();
            setFormData({
                patient: '',
                doctor: '',
                appointmentDate: '',
                timeSlot: { startTime: '', endTime: '' },
                reasonForVisit: '',
                appointmentType: 'consultation'
            });
        } catch (error) {
            console.error('Error creating appointment:', error);
            alert(error.response?.data?.message || 'Error creating appointment');
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await updateAppointmentStatus(id, { status });
            alert('Status updated successfully!');
            fetchAppointments();
        } catch (error) {
            alert('Error updating status');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: '#ffc107',
            confirmed: '#17a2b8',
            'in-progress': '#007bff',
            completed: '#28a745',
            cancelled: '#dc3545',
            'no-show': '#6c757d'
        };
        return colors[status] || '#6c757d';
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ color: '#0f172a', fontWeight: '800' }}>Appointments</h1>
                <button
                    onClick={() => setShowModal(true)}
                    style={{
                        padding: '12px 24px',
                        background: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: 'bold'
                    }}
                >
                    + New Appointment
                </button>
            </div>

            {/* Appointments Table */}
            <div style={{
                background: 'white',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
                {appointments.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#7f8c8d', padding: '40px' }}>
                        No appointments found
                    </p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #cbd5e0', background: '#f8fafc' }}>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Appointment #</th>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Patient</th>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Doctor</th>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Date</th>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Time</th>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Type</th>
                                    <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Status</th>
                                    {(user?.role === 'doctor' || user?.role === 'admin') && (
                                        <th style={{ padding: '16px 12px', textAlign: 'left', color: '#0f172a', fontWeight: '700' }}>Actions</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map((apt) => (
                                    <tr key={apt._id} style={{ borderBottom: '1px solid #ecf0f1' }}>
                                        <td style={{ padding: '12px', fontWeight: 'bold' }}>{apt.appointmentNumber}</td>
                                        <td style={{ padding: '12px' }}>
                                            {apt.patient?.firstName} {apt.patient?.lastName}
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            Dr. {apt.doctor?.name}
                                            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                                                {apt.doctor?.specialization}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            {new Date(apt.appointmentDate).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            {apt.timeSlot?.startTime} - {apt.timeSlot?.endTime}
                                        </td>
                                        <td style={{ padding: '12px' }}>{apt.appointmentType}</td>
                                        <td style={{ padding: '12px' }}>
                                            <span style={{
                                                padding: '6px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                background: getStatusColor(apt.status) + '20',
                                                color: getStatusColor(apt.status)
                                            }}>
                                                {apt.status.toUpperCase()}
                                            </span>
                                            {user?.role === 'patient' && apt.payment?.status === 'pending' && apt.status !== 'cancelled' && (
                                                <Link
                                                    to={`/checkout/${apt._id}`}
                                                    style={{
                                                        marginLeft: '10px',
                                                        padding: '4px 8px',
                                                        background: '#3182ce',
                                                        color: 'white',
                                                        textDecoration: 'none',
                                                        borderRadius: '4px',
                                                        fontSize: '11px',
                                                        fontWeight: '700'
                                                    }}
                                                >
                                                    PAY NOW
                                                </Link>
                                            )}
                                        </td>
                                        {(user?.role === 'doctor' || user?.role === 'admin') && (
                                            <td style={{ padding: '12px' }}>
                                                {apt.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleStatusChange(apt._id, 'confirmed')}
                                                        style={{
                                                            padding: '6px 12px',
                                                            background: '#28a745',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            marginRight: '8px'
                                                        }}
                                                    >
                                                        Confirm
                                                    </button>
                                                )}
                                                {apt.status === 'confirmed' && (
                                                    <button
                                                        onClick={() => handleStatusChange(apt._id, 'completed')}
                                                        style={{
                                                            padding: '6px 12px',
                                                            background: '#007bff',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Complete
                                                    </button>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Appointment Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000,
                    overflow: 'auto',
                    padding: '20px'
                }}>
                    <div style={{
                        background: 'white',
                        padding: '32px',
                        borderRadius: '12px',
                        width: '90%',
                        maxWidth: '600px',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        margin: 'auto'
                    }}>
                        <h2 style={{ marginBottom: '24px', marginTop: 0 }}>Create New Appointment</h2>
                        <form onSubmit={handleSubmit}>
                            {/* Show patient field only for doctors and admins */}
                            {user?.role !== 'patient' && (
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                        Patient *
                                    </label>
                                    <select
                                        value={formData.patient}
                                        onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    >
                                        <option value="">Select Patient</option>
                                        {patients.map(p => (
                                            <option key={p._id} value={p._id}>
                                                {p.firstName} {p.lastName} - {p.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Show doctor field only for patients and admins */}
                            {user?.role !== 'doctor' && (
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                        Doctor *
                                    </label>
                                    <select
                                        value={formData.doctor}
                                        onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    >
                                        <option value="">Select Doctor</option>
                                        {doctors.map(d => (
                                            <option key={d._id} value={d._id}>
                                                Dr. {d.name} - {d.specialization}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                    Date *
                                </label>
                                <input
                                    type="date"
                                    value={formData.appointmentDate}
                                    onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                        Start Time *
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.timeSlot.startTime}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            timeSlot: { ...formData.timeSlot, startTime: e.target.value }
                                        })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                        End Time *
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.timeSlot.endTime}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            timeSlot: { ...formData.timeSlot, endTime: e.target.value }
                                        })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                    Reason for Visit *
                                </label>
                                <textarea
                                    value={formData.reasonForVisit}
                                    onChange={(e) => setFormData({ ...formData, reasonForVisit: e.target.value })}
                                    required
                                    rows="3"
                                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    style={{
                                        padding: '10px 20px',
                                        background: '#6c757d',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        padding: '10px 20px',
                                        background: '#3498db',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Create Appointment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Appointments;
