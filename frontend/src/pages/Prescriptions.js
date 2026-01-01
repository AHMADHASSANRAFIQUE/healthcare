import React, { useState, useEffect, useContext } from 'react';
import { getPrescriptions, createPrescription, getPatients } from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import './Prescriptions.css';

const Prescriptions = () => {
    const { user } = useContext(AuthContext);
    const [prescriptions, setPrescriptions] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form state
    const [rxData, setRxData] = useState({
        patient: '',
        medications: [{ name: '', dosage: '', frequency: '', duration: '' }],
        notes: ''
    });

    useEffect(() => {
        fetchPrescriptions();
        if (user.role === 'doctor') {
            fetchPatients();
        }
    }, [user.role]);

    const fetchPrescriptions = async () => {
        try {
            const { data } = await getPrescriptions();
            setPrescriptions(data || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching prescriptions:', error);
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

    const handleMedicationChange = (index, field, value) => {
        const newMeds = [...rxData.medications];
        newMeds[index][field] = value;
        setRxData({ ...rxData, medications: newMeds });
    };

    const addMedication = () => {
        setRxData({
            ...rxData,
            medications: [...rxData.medications, { name: '', dosage: '', frequency: '', duration: '' }]
        });
    };

    const removeMedication = (index) => {
        const newMeds = rxData.medications.filter((_, i) => i !== index);
        setRxData({ ...rxData, medications: newMeds });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createPrescription({ ...rxData, doctor: user._id });
            alert('Prescription created successfully!');
            setShowModal(false);
            fetchPrescriptions();
            setRxData({
                patient: '',
                medications: [{ name: '', dosage: '', frequency: '', duration: '' }],
                notes: ''
            });
        } catch (error) {
            alert(error.response?.data?.message || 'Error creating prescription');
        }
    };

    if (loading) return <div className="loader">Loading prescriptions...</div>;

    return (
        <div className="prescriptions-container">
            <div className="page-header">
                <h1 className="page-title">Prescriptions</h1>
                {user.role === 'doctor' && (
                    <button className="add-btn" onClick={() => setShowModal(true)}>
                        + New Prescription
                    </button>
                )}
            </div>

            <div className="prescriptions-list">
                {prescriptions.length > 0 ? (
                    prescriptions.map((rx) => (
                        <div key={rx._id} className="rx-card">
                            <div className="rx-header">
                                <div className="rx-meta">
                                    <span className="rx-id">#{rx.prescriptionNumber || 'RX-000'}</span>
                                    <span className="rx-date">{new Date(rx.issueDate).toLocaleDateString()}</span>
                                </div>
                                <div className="rx-status badge-active">Active</div>
                            </div>

                            <div className="rx-people">
                                {user.role === 'doctor' && (
                                    <p>Patient: <strong>{rx.patient?.firstName} {rx.patient?.lastName}</strong></p>
                                )}
                                <p>Dr: {rx.doctor?.name}</p>
                            </div>

                            <div className="medication-list">
                                {rx.medications.map((med, idx) => (
                                    <div key={idx} className="medication-item">
                                        <strong>{med.name}</strong>
                                        <div className="med-details">
                                            {med.dosage} • {med.frequency} • {med.duration}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {rx.notes && <p className="rx-notes">Note: {rx.notes}</p>}
                        </div>
                    ))
                ) : (
                    <div className="no-data">No prescriptions found.</div>
                )}
            </div>

            {/* Create Prescription Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content rx-modal">
                        <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        <h2>Create Prescription</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Patient</label>
                                <select
                                    value={rxData.patient}
                                    onChange={(e) => setRxData({ ...rxData, patient: e.target.value })}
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

                            <h4 className="section-subtitle">Medications</h4>
                            {rxData.medications.map((med, index) => (
                                <div key={index} className="medication-form-row">
                                    <input
                                        type="text"
                                        placeholder="Medicine Name"
                                        value={med.name}
                                        onChange={(e) => handleMedicationChange(index, 'name', e.target.value)}
                                        required
                                        className="med-input name"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Dosage (e.g. 500mg)"
                                        value={med.dosage}
                                        onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                                        required
                                        className="med-input"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Freq (e.g. 1-0-1)"
                                        value={med.frequency}
                                        onChange={(e) => handleMedicationChange(index, 'frequency', e.target.value)}
                                        required
                                        className="med-input"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Duration (e.g. 5 days)"
                                        value={med.duration}
                                        onChange={(e) => handleMedicationChange(index, 'duration', e.target.value)}
                                        required
                                        className="med-input"
                                    />
                                    {rxData.medications.length > 1 && (
                                        <button type="button" onClick={() => removeMedication(index)} className="remove-med-btn">
                                            &times;
                                        </button>
                                    )}
                                </div>
                            ))}

                            <button type="button" onClick={addMedication} className="add-med-btn">
                                + Add Another Medicine
                            </button>

                            <div className="form-group mt-4">
                                <label>Notes</label>
                                <textarea
                                    value={rxData.notes}
                                    onChange={(e) => setRxData({ ...rxData, notes: e.target.value })}
                                    rows="2"
                                />
                            </div>

                            <button type="submit" className="submit-btn mt-4">Create Prescription</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Prescriptions;
