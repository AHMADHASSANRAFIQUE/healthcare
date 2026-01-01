import React, { useState, useEffect, useContext } from 'react';
import { getMedicalRecords, createMedicalRecord, getPatients } from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import './MedicalRecords.css';

const MedicalRecords = () => {
    const { user } = useContext(AuthContext);
    const [records, setRecords] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        patient: '',
        chiefComplaint: '',
        symptoms: '',
        diagnosis: '',
        treatmentPlan: '',
        notes: ''
    });

    useEffect(() => {
        fetchRecords();
        if (user.role === 'doctor') {
            fetchPatients();
        }
    }, [user.role]);

    const fetchRecords = async () => {
        try {
            const { data } = await getMedicalRecords();
            setRecords(data.records || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching records:', error);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Format data to match backend expectations
            const recordData = {
                patient: formData.patient,
                chiefComplaint: formData.chiefComplaint,
                symptoms: formData.symptoms.split(',').map(s => s.trim()).filter(s => s),
                diagnosis: formData.diagnosis,
                treatmentPlan: formData.treatmentPlan,
                notes: formData.notes
            };

            await createMedicalRecord(recordData);
            alert('Medical record added successfully!');
            setShowModal(false);
            fetchRecords();
            setFormData({
                patient: '',
                chiefComplaint: '',
                symptoms: '',
                diagnosis: '',
                treatmentPlan: '',
                notes: ''
            });
        } catch (error) {
            console.error('Error creating record:', error);
            alert(error.response?.data?.message || 'Error creating record');
        }
    };

    if (loading) return <div className="loader">Loading records...</div>;

    return (
        <div className="medical-records-container">
            <div className="page-header">
                <h1 className="page-title">Medical Records</h1>
                {user.role === 'doctor' && (
                    <button className="add-btn" onClick={() => setShowModal(true)}>
                        + Add Record
                    </button>
                )}
            </div>

            <div className="records-grid">
                {records.length > 0 ? (
                    records.map((record) => (
                        <div key={record._id} className="record-card">
                            <div className="record-header">
                                <span className="record-date">
                                    {new Date(record.visitDate || record.createdAt).toLocaleDateString()}
                                </span>
                                <span className="record-doctor">
                                    Dr. {record.doctor?.name}
                                </span>
                            </div>
                            {user.role === 'doctor' && (
                                <div className="record-patient">
                                    Patient: <strong>{record.patient?.firstName} {record.patient?.lastName}</strong>
                                </div>
                            )}
                            <h3 className="record-diagnosis">{record.diagnosis}</h3>
                            <p className="record-symptoms"><strong>Chief Complaint:</strong> {record.chiefComplaint}</p>
                            {record.symptoms && record.symptoms.length > 0 && (
                                <p className="record-symptoms"><strong>Symptoms:</strong> {record.symptoms.join(', ')}</p>
                            )}
                            {record.treatmentPlan && <p className="record-details"><strong>Treatment:</strong> {record.treatmentPlan}</p>}
                            {record.notes && <div className="record-notes">📝 {record.notes}</div>}
                        </div>
                    ))
                ) : (
                    <div className="no-data">No medical records found.</div>
                )}
            </div>

            {/* Add Record Modal - Only for doctors */}
            {showModal && user.role === 'doctor' && (
                <div className="modal-overlay" style={{ overflow: 'auto', padding: '20px' }}>
                    <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'auto', margin: 'auto' }}>
                        <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        <h2 style={{ marginTop: 0 }}>Add Medical Record</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Patient *</label>
                                <select
                                    value={formData.patient}
                                    onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
                                    required
                                >
                                    <option value="">Select Patient</option>
                                    {patients.map(p => (
                                        <option key={p._id} value={p._id}>
                                            {p.firstName} {p.lastName} - {p.phone}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Chief Complaint *</label>
                                <input
                                    type="text"
                                    value={formData.chiefComplaint}
                                    onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                                    required
                                    placeholder="e.g. Chest pain, Headache"
                                />
                            </div>

                            <div className="form-group">
                                <label>Symptoms (comma-separated) *</label>
                                <textarea
                                    value={formData.symptoms}
                                    onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                                    required
                                    rows="2"
                                    placeholder="e.g. High fever, headache, body ache"
                                />
                            </div>

                            <div className="form-group">
                                <label>Diagnosis *</label>
                                <input
                                    type="text"
                                    value={formData.diagnosis}
                                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                    required
                                    placeholder="e.g. Viral Fever"
                                />
                            </div>

                            <div className="form-group">
                                <label>Treatment Plan *</label>
                                <textarea
                                    value={formData.treatmentPlan}
                                    onChange={(e) => setFormData({ ...formData, treatmentPlan: e.target.value })}
                                    required
                                    rows="3"
                                    placeholder="Treatment provided..."
                                />
                            </div>

                            <div className="form-group">
                                <label>Notes (Optional)</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    rows="2"
                                />
                            </div>

                            <button type="submit" className="submit-btn" style={{ marginTop: '16px' }}>Save Record</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MedicalRecords;
