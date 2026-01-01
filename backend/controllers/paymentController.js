const Appointment = require('../models/Appointment');

// @desc    Process simulated payment
// @route   POST /api/payments/process
// @access  Protected (Patient)
exports.processPayment = async (req, res) => {
    try {
        const { appointmentId, paymentMethod, amount, transactionId } = req.body;

        // Validate user has patient record
        if (!req.user.patientRecord) {
            return res.status(403).json({
                message: 'Only patients can process payments. Please contact support if you believe this is an error.'
            });
        }

        const appointment = await Appointment.findById(appointmentId);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        // Check if appointment belongs to the user
        if (appointment.patient.toString() !== req.user.patientRecord.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to pay for this appointment' });
        }

        // Update appointment payment status
        appointment.payment.status = 'paid';
        appointment.payment.method = paymentMethod || 'card';
        appointment.payment.paidAmount = amount || appointment.payment.amount;
        appointment.payment.transactionId = transactionId || `TXN-${Date.now()}`;

        // Also update appointment status if it was pending
        if (appointment.status === 'pending') {
            appointment.status = 'confirmed';
        }

        await appointment.save();

        res.status(200).json({
            success: true,
            message: 'Payment processed successfully',
            appointment
        });
    } catch (error) {
        console.error('Payment processing error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get payment history for a patient
// @route   GET /api/payments/history
// @access  Protected (Patient)
exports.getPaymentHistory = async (req, res) => {
    try {
        // Validate user has patient record
        if (!req.user.patientRecord) {
            return res.status(403).json({
                message: 'Only patients can view payment history. Please contact support if you believe this is an error.'
            });
        }

        const appointments = await Appointment.find({
            patient: req.user.patientRecord,
            'payment.status': 'paid'
        })
            .populate('doctor', 'name specialization')
            .sort({ createdAt: -1 });

        res.status(200).json(appointments);
    } catch (error) {
        console.error('Payment history error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
