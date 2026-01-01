import React, { useEffect, useState } from 'react';
import { getDoctors } from '../api/axios';
import DoctorCard from '../components/DoctorCard';
import './DoctorList.css';
import { useNavigate } from 'react-router-dom';

const DoctorList = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const { data } = await getDoctors();
                setDoctors(data);
            } catch (error) {
                console.error('Failed to fetch doctors', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    const handleSelect = (doctor) => {
        navigate(`/doctors/${doctor._id}`);
    };

    if (loading) return <div className="loader">Loading doctors...</div>;

    return (
        <div className="doctor-list-container">
            <h2 className="page-title">Available Doctors</h2>
            <div className="doctor-grid">
                {doctors.map((doc) => (
                    <DoctorCard key={doc._id} doctor={doc} onSelect={handleSelect} />
                ))}
            </div>
        </div>
    );
};

export default DoctorList;
