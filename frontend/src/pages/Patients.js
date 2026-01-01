import React, { useState, useEffect } from 'react';
import { getPatients, createPatient, getPatientHistory } from '../api/axios';

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientHistory, setPatientHistory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: 'male',
        bloodGroup: '',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: ''
        }
    });

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const { data } = await getPatients();
            setPatients(data.patients || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching patients:', error);
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createPatient(formData);
            alert('Patient registered successfully!');
            setShowModal(false);
            fetchPatients();
            setFormData({
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                dateOfBirth: '',
                gender: 'male',
                bloodGroup: '',
                address: { street: '', city: '', state: '', zipCode: '' }
            });
        } catch (error) {
            alert(error.response?.data?.message || 'Error creating patient');
        }
    };

    const viewHistory = async (patient) => {
        try {
            const { data } = await getPatientHistory(patient._id);
            setPatientHistory(data);
            setSelectedPatient(patient);
            setShowHistoryModal(true);
        } catch (error) {
            alert('Error fetching patient history');
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ color: '#2c3e50' }}>Patients</h1>
                <button
                    onClick={() => setShowModal(true)}
                    style={{
                        padding: '12px 24px',
                        background: '#2ecc71',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: 'bold'
                    }}
                >
                    + Register Patient
                </button>
            </div>

            {/* Patients Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {patients.map((patient) => (
                    <div
                        key={patient._id}
                        style={{
                            background: 'white',
                            padding: '20px',
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            border: '2px solid #ecf0f1'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '50%',
                                background: '#3498db',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontSize: '24px',
                                fontWeight: 'bold',
                                marginRight: '16px'
                            }}>
                                {patient.firstName[0]}{patient.lastName[0]}
                            </div>
                            <div>
                                <h3 style={{ margin: 0, color: '#0f172a' }}>
                                    {patient.firstName} {patient.lastName}
                                </h3>
                                <p style={{ margin: '4px 0', color: '#1e293b', fontSize: '14px', fontWeight: '500' }}>
                                    {patient.age} years • {patient.gender}
                                </p>
                            </div>
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <div style={{ fontSize: '14px', color: '#1e293b', fontWeight: '700', marginBottom: '4px' }}>📧 Email</div>
                            <div style={{ fontSize: '14px', color: '#0f172a' }}>{patient.email}</div>
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>📞 Phone</div>
                            <div style={{ fontSize: '14px', color: '#2c3e50' }}>{patient.phone}</div>
                        </div>

                        {patient.bloodGroup && (
                            <div style={{ marginBottom: '12px' }}>
                                <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>🩸 Blood Group</div>
                                <div style={{ fontSize: '14px', color: '#2c3e50' }}>{patient.bloodGroup}</div>
                            </div>
                        )}

                        <button
                            onClick={() => viewHistory(patient)}
                            style={{
                                width: '100%',
                                padding: '10px',
                                background: '#3498db',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                marginTop: '12px'
                            }}
                        >
                            View History
                        </button>
                    </div>
                ))}
            </div>

            {/* Register Patient Modal */}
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
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: '32px',
                        borderRadius: '12px',
                        width: '90%',
                        maxWidth: '700px',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <h2 style={{ marginBottom: '24px' }}>Register New Patient</h2>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                        First Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                                        Last Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Email *</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Phone *</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Date of Birth *</label>
                                    <input
                                        type="date"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Gender *</label>
                                    <select
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    >
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Blood Group</label>
                                    <select
                                        value={formData.bloodGroup}
                                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    >
                                        <option value="">Select</option>
                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                    </select>
                                </div>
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
                                        background: '#2ecc71',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Register Patient
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Patient History Modal */}
            {showHistoryModal && patientHistory && (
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
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: '32px',
                        borderRadius: '12px',
                        width: '90%',
                        maxWidth: '800px',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <h2 style={{ marginBottom: '24px' }}>
                            Patient History: {selectedPatient?.firstName} {selectedPatient?.lastName}
                        </h2>

                        <h3>Appointments ({patientHistory.appointments?.length || 0})</h3>
                        {patientHistory.appointments?.slice(0, 5).map(apt => (
                            <div key={apt._id} style={{ padding: '12px', background: '#f8f9fa', marginBottom: '8px', borderRadius: '6px' }}>
                                <strong>{new Date(apt.appointmentDate).toLocaleDateString()}</strong> - Dr. {apt.doctor?.name}
                                <div style={{ fontSize: '14px', color: '#666' }}>{apt.reasonForVisit}</div>
                            </div>
                        ))}

                        <h3 style={{ marginTop: '24px' }}>Medical Records ({patientHistory.medicalRecords?.length || 0})</h3>
                        {patientHistory.medicalRecords?.slice(0, 3).map(record => (
                            <div key={record._id} style={{ padding: '12px', background: '#f8f9fa', marginBottom: '8px', borderRadius: '6px' }}>
                                <strong>{new Date(record.visitDate).toLocaleDateString()}</strong>
                                <div style={{ fontSize: '14px', color: '#666' }}>Diagnosis: {record.diagnosis}</div>
                            </div>
                        ))}

                        <h3 style={{ marginTop: '24px' }}>Prescriptions ({patientHistory.prescriptions?.length || 0})</h3>
                        {patientHistory.prescriptions?.slice(0, 3).map(rx => (
                            <div key={rx._id} style={{ padding: '12px', background: '#f8f9fa', marginBottom: '8px', borderRadius: '6px' }}>
                                <strong>{rx.prescriptionNumber}</strong> - {new Date(rx.issueDate).toLocaleDateString()}
                                <div style={{ fontSize: '14px', color: '#666' }}>{rx.medications?.length} medication(s)</div>
                            </div>
                        ))}

                        <button
                            onClick={() => setShowHistoryModal(false)}
                            style={{
                                marginTop: '24px',
                                padding: '10px 20px',
                                background: '#6c757d',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Patients;
