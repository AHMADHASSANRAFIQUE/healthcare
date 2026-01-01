import React from 'react';
import './DoctorCard.css';

const DoctorCard = ({ doctor, onSelect }) => {
    const { name, specialization, feesPerConsultation, rating, availableHours } = doctor;
    return (
        <div className="doctor-card" onClick={() => onSelect(doctor)}>
            <h3 className="doctor-name">{name}</h3>
            <p className="doctor-specialization">{specialization || 'General'}</p>
            <p className="doctor-fees">Fees: ${feesPerConsultation ?? 'N/A'}</p>
            <p className="doctor-rating">Rating: {rating?.average?.toFixed(1) ?? '0'} ⭐</p>
            <p className="doctor-availability">Available: {availableHours?.start ?? '—'} - {availableHours?.end ?? '—'}</p>
        </div>
    );
};

export default DoctorCard;
