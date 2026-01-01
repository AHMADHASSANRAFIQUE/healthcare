const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
    recordNumber: {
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
    visitDate: {
        type: Date,
        required: [true, 'Visit date is required'],
        default: Date.now
    },
    chiefComplaint: {
        type: String,
        required: [true, 'Chief complaint is required'],
        trim: true
    },
    symptoms: [{
        type: String,
        trim: true
    }],
    vitalSigns: {
        bloodPressure: {
            systolic: Number,
            diastolic: Number
        },
        heartRate: Number,
        temperature: Number,
        respiratoryRate: Number,
        oxygenSaturation: Number,
        weight: Number,
        height: Number,
        bmi: Number
    },
    diagnosis: {
        type: String,
        required: [true, 'Diagnosis is required'],
        trim: true
    },
    differentialDiagnosis: [{
        type: String,
        trim: true
    }],
    treatmentPlan: {
        type: String,
        trim: true
    },
    medications: [{
        name: { type: String, trim: true },
        dosage: { type: String, trim: true },
        frequency: { type: String, trim: true },
        duration: { type: String, trim: true },
        instructions: { type: String, trim: true }
    }],
    labTests: [{
        testName: { type: String, trim: true },
        result: { type: String, trim: true },
        normalRange: { type: String, trim: true },
        date: Date,
        notes: { type: String, trim: true }
    }],
    imaging: [{
        type: { type: String, trim: true }, // X-Ray, CT, MRI, etc.
        bodyPart: { type: String, trim: true },
        findings: { type: String, trim: true },
        date: Date,
        imageUrl: { type: String, trim: true }
    }],
    procedures: [{
        name: { type: String, trim: true },
        description: { type: String, trim: true },
        date: Date
    }],
    followUpRequired: {
        type: Boolean,
        default: false
    },
    followUpDate: {
        type: Date
    },
    followUpInstructions: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        trim: true
    },
    attachments: [{
        fileName: { type: String, trim: true },
        fileUrl: { type: String, trim: true },
        fileType: { type: String, trim: true },
        uploadedAt: { type: Date, default: Date.now }
    }],
    isConfidential: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lastModifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Auto-generate record number before saving
medicalRecordSchema.pre('save', async function (next) {
    if (this.isNew) {
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
        const count = await mongoose.model('MedicalRecord').countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999))
            }
        });
        this.recordNumber = `MR-${dateStr}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

// Calculate BMI if height and weight are provided
medicalRecordSchema.pre('save', function (next) {
    if (this.vitalSigns && this.vitalSigns.weight && this.vitalSigns.height) {
        const heightInMeters = this.vitalSigns.height / 100;
        this.vitalSigns.bmi = (this.vitalSigns.weight / (heightInMeters * heightInMeters)).toFixed(2);
    }
    next();
});

// Index for faster queries
medicalRecordSchema.index({ patient: 1, visitDate: -1 });
medicalRecordSchema.index({ doctor: 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
