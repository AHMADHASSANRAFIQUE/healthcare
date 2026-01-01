import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAppointmentById, processPayment } from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentData, setPaymentData] = useState({
        cardNumber: '',
        expiry: '',
        cvv: '',
        nameOnCard: ''
    });

    useEffect(() => {
        const fetchAppointment = async () => {
            try {
                const { data } = await getAppointmentById(id);
                setAppointment(data);
            } catch (error) {
                console.error('Error fetching appointment:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAppointment();
    }, [id]);

    const handlePayment = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            await processPayment({
                appointmentId: id,
                paymentMethod: 'card',
                amount: appointment.payment.amount,
                transactionId: `TXN-SIM-${Date.now()}`
            });
            alert('Payment Successful!');
            navigate('/appointments');
        } catch (error) {
            console.error('Payment failed:', error);
            alert('Payment failed. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading appointment details...</div>;
    if (!appointment) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Appointment not found.</div>;

    return (
        <div style={{
            maxWidth: '600px',
            margin: '40px auto',
            padding: '30px',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            fontFamily: "'Inter', sans-serif"
        }}>
            <h2 style={{ color: '#0f172a', marginBottom: '24px', fontWeight: '800' }}>Checkout</h2>

            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '30px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#1e293b' }}>Order Summary</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#64748b' }}>Appointment Type</span>
                    <span style={{ fontWeight: '600', color: '#0f172a' }}>{appointment.appointmentType}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#64748b' }}>Doctor</span>
                    <span style={{ fontWeight: '600', color: '#0f172a' }}>Dr. {appointment.doctor?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                    <span style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Total Amount</span>
                    <span style={{ fontSize: '18px', fontWeight: '800', color: '#3182ce' }}>${appointment.payment?.amount}</span>
                </div>
            </div>

            <form onSubmit={handlePayment}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#1e293b' }}>Name on Card</label>
                    <input
                        type="text"
                        required
                        placeholder="John Doe"
                        style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e0', borderRadius: '8px' }}
                    />
                </div>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#1e293b' }}>Card Number</label>
                    <input
                        type="text"
                        required
                        placeholder="**** **** **** ****"
                        style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e0', borderRadius: '8px' }}
                    />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#1e293b' }}>Expiry Date</label>
                        <input
                            type="text"
                            required
                            placeholder="MM/YY"
                            style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e0', borderRadius: '8px' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#1e293b' }}>CVV</label>
                        <input
                            type="text"
                            required
                            placeholder="***"
                            style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e0', borderRadius: '8px' }}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    style={{
                        width: '100%',
                        padding: '16px',
                        background: '#3182ce',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '16px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}
                >
                    {processing ? 'Processing...' : `Pay $${appointment.payment?.amount}`}
                </button>
            </form>
        </div>
    );
};

export default Checkout;
