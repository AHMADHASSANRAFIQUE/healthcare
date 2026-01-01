const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Recipient is required']
    },
    recipientEmail: {
        type: String,
        trim: true
    },
    recipientPhone: {
        type: String,
        trim: true
    },
    type: {
        type: String,
        enum: ['email', 'sms', 'in-app', 'push'],
        required: true
    },
    category: {
        type: String,
        enum: ['appointment-confirmation', 'appointment-reminder', 'appointment-cancellation',
            'prescription-ready', 'test-results', 'payment-receipt', 'general'],
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'sent', 'failed', 'read'],
        default: 'pending'
    },
    sentAt: {
        type: Date
    },
    readAt: {
        type: Date
    },
    failureReason: {
        type: String,
        trim: true
    },
    relatedAppointment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment'
    },
    relatedPrescription: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Prescription'
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Index for faster queries
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ status: 1 });
notificationSchema.index({ type: 1, category: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
