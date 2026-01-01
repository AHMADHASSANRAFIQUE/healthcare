import React, { useState, useEffect } from 'react';
import { createAppointment, getAvailableSlots } from '../api/axios';
import './AppointmentForm.css';

const AppointmentForm = ({ doctor, patientId, onClose, onSuccess }) => {
    const [date, setDate] = useState('');
    const [reason, setReason] = useState('');
    const [selectedSlot, setSelectedSlot] = useState('');
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [error, setError] = useState('');

    // Fetch slots when date changes
    useEffect(() => {
        if (date && doctor._id) {
            const fetchSlots = async () => {
                setLoadingSlots(true);
                try {
                    // Check for slot availability logic on backend
                    // For now, we'll generate some standard slots on frontend or fetch if endpoint ready
                    // Assuming backend returns available slots
                    const { data } = await getAvailableSlots(doctor._id, { date });
                    setAvailableSlots(data);
                } catch (err) {
                    // Fallback if endpoint not fully ready or error
                    console.error("Error fetching slots", err);
                    // Fallback UI or empty
                    setAvailableSlots(['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']);
                } finally {
                    setLoadingSlots(false);
                }
            };
            fetchSlots();
        }
    }, [date, doctor._id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await createAppointment({
                doctor: doctor._id,
                patient: patientId,
                date,
                timeSlot: selectedSlot,
                reason
            });
            onSuccess();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book appointment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="close-btn" onClick={onClose}>&times;</button>
                <h3>Book Appointment with Dr. {doctor.name}</h3>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            min={new Date().toISOString().split('T')[0]}
                        />
                    </div>

                    <div className="form-group">
                        <label>Available Slots</label>
                        {loadingSlots ? (
                            <p>Loading slots...</p>
                        ) : (
                            <div className="slots-grid">
                                {availableSlots.length > 0 ? availableSlots.map((slot, index) => {
                                    const slotTime = typeof slot === 'object' ? slot.startTime : slot;
                                    const isSlotAvailable = typeof slot === 'object' ? slot.isAvailable : true;

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            className={`slot-btn ${selectedSlot === slotTime ? 'selected' : ''}`}
                                            onClick={() => isSlotAvailable && setSelectedSlot(slotTime)}
                                            disabled={!isSlotAvailable}
                                            style={{ opacity: isSlotAvailable ? 1 : 0.5, cursor: isSlotAvailable ? 'pointer' : 'not-allowed' }}
                                        >
                                            {slotTime}
                                        </button>
                                    );
                                }) : <p className="no-slots">Select a date to see slots</p>}
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Reason for Visit</label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                            rows="3"
                        />
                    </div>

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={loading || !date || !selectedSlot}
                    >
                        {loading ? 'Booking...' : 'Confirm Appointment'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AppointmentForm;
