const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
    prescriptionNumber: {
        type: String,
        unique: true,
        required: true
    },
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: [true, 'Patient is required']
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Doctor is required']
    },
    appointment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment'
    },
    medicalRecord: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MedicalRecord'
    },
    issueDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    validUntil: {
        type: Date,
        required: true
    },
    diagnosis: {
        type: String,
        required: [true, 'Diagnosis is required'],
        trim: true
    },
    medications: [{
        name: {
            type: String,
            required: [true, 'Medication name is required'],
            trim: true
        },
        genericName: {
            type: String,
            trim: true
        },
        dosage: {
            type: String,
            required: [true, 'Dosage is required'],
            trim: true
        },
        form: {
            type: String,
            enum: ['tablet', 'capsule', 'syrup', 'injection', 'cream', 'drops', 'inhaler', 'other'],
            default: 'tablet'
        },
        frequency: {
            type: String,
            required: [true, 'Frequency is required'],
            trim: true // e.g., "3 times daily", "Every 8 hours"
        },
        duration: {
            type: String,
            required: [true, 'Duration is required'],
            trim: true // e.g., "7 days", "2 weeks"
        },
        route: {
            type: String,
            enum: ['oral', 'topical', 'intravenous', 'intramuscular', 'subcutaneous', 'inhalation', 'other'],
            default: 'oral'
        },
        instructions: {
            type: String,
            trim: true // e.g., "Take after meals", "Apply to affected area"
        },
        quantity: {
            type: Number,
            required: true
        },
        refillsAllowed: {
            type: Number,
            default: 0
        }
    }],
    generalInstructions: {
        type: String,
        trim: true
    },
    dietaryRestrictions: {
        type: String,
        trim: true
    },
    precautions: [{
        type: String,
        trim: true
    }],
    followUpInstructions: {
        type: String,
        trim: true
    },
    pharmacyNotes: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'cancelled', 'expired'],
        default: 'active'
    },
    dispensedBy: {
        pharmacyName: { type: String, trim: true },
        pharmacistName: { type: String, trim: true },
        dispensedDate: Date
    },
    emailSent: {
        type: Boolean,
        default: false
    },
    emailSentAt: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Auto-generate prescription number before saving
prescriptionSchema.pre('save', async function (next) {
    if (this.isNew) {
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
        const count = await mongoose.model('Prescription').countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999))
            }
        });
        this.prescriptionNumber = `RX-${dateStr}-${String(count + 1).padStart(4, '0')}`;

        // Set validity to 30 days from issue date if not set
        if (!this.validUntil) {
            this.validUntil = new Date(this.issueDate);
            this.validUntil.setDate(this.validUntil.getDate() + 30);
        }
    }
    next();
});

// Check if prescription has expired
prescriptionSchema.methods.isExpired = function () {
    return new Date() > this.validUntil;
};

// Index for faster queries
prescriptionSchema.index({ patient: 1, issueDate: -1 });
prescriptionSchema.index({ doctor: 1 });
prescriptionSchema.index({ status: 1 });

module.exports = mongoose.model('Prescription', prescriptionSchema);
