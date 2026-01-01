import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctorById } from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import AppointmentForm from '../components/AppointmentForm';
import './DoctorDetail.css';

const DoctorDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        const fetchDoctor = async () => {
            try {
                const { data } = await getDoctorById(id);
                setDoctor(data);
            } catch (error) {
                console.error('Failed to fetch doctor', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctor();
    }, [id]);

    const handleBook = () => {
        setShowBookingModal(true);
    };

    const handleBookingSuccess = () => {
        setSuccessMsg('Appointment booked successfully!');
        setTimeout(() => setSuccessMsg(''), 5000);
    };

    if (loading) return <div className="loader">Loading doctor...</div>;
    if (!doctor) return <div className="error">Doctor not found.</div>;

    const {
        name,
        specialization,
        feesPerConsultation,
        rating,
        availableHours,
        profilePhoto,
        bio,
        experience,
        qualifications
    } = doctor;

    return (
        <div className="doctor-detail-container">
            {successMsg && <div className="success-toast">{successMsg}</div>}

            <div className="doctor-profile-card">
                <div className="doctor-header">
                    <div className="profile-photo-placeholder">
                        {profilePhoto ? <img src={profilePhoto} alt={name} /> : <span>{name.charAt(0)}</span>}
                    </div>
                    <div>
                        <h2 className="doctor-name-large">{name}</h2>
                        <p className="doctor-spec-large">{specialization || 'General Physician'}</p>
                        <div className="rating-badge">
                            ⭐ {rating?.average?.toFixed(1) || 'N/A'} ({rating?.count || 0} reviews)
                        </div>
                    </div>
                </div>

                <div className="doctor-info-grid">
                    <div className="info-item">
                        <label>Experience</label>
                        <p>{experience ? `${experience} years` : 'N/A'}</p>
                    </div>
                    <div className="info-item">
                        <label>Consultation Fees</label>
                        <p>${feesPerConsultation || 'N/A'}</p>
                    </div>
                    <div className="info-item">
                        <label>Availability</label>
                        <p>{availableHours?.start || '09:00'} - {availableHours?.end || '17:00'}</p>
                    </div>
                </div>

                <div className="doctor-bio-section">
                    <h3>About Dr. {name.split(' ')[0]}</h3>
                    <p>{bio || 'No bio available.'}</p>
                </div>

                {qualifications && qualifications.length > 0 && (
                    <div className="doctor-qualifications">
                        <h3>Qualifications</h3>
                        <ul>
                            {qualifications.map((q, idx) => (
                                <li key={idx}>{q.degree} - {q.institution} ({q.year})</li>
                            ))}
                        </ul>
                    </div>
                )}

                <button className="book-appointment-btn" onClick={handleBook}>
                    Book Appointment
                </button>
            </div>

            {showBookingModal && (
                <AppointmentForm
                    doctor={doctor}
                    patientId={user?.patientRecord} // Use the Patient record ID, not User ID
                    onClose={() => setShowBookingModal(false)}
                    onSuccess={handleBookingSuccess}
                />
            )}
        </div>
    );
};

export default DoctorDetail;
