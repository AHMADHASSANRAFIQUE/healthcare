const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');

// @desc    Get all prescriptions
// @route   GET /api/prescriptions
// @access  Protected
exports.getPrescriptions = async (req, res) => {
    try {
        const { page = 1, limit = 10, patient, doctor, status } = req.query;

        const query = {};

        if (patient) query.patient = patient;
        if (doctor) query.doctor = doctor;
        if (status) query.status = status;

        // Role-based filtering
        if (req.user.role === 'doctor') {
            query.doctor = req.user._id;
        } else if (req.user.role === 'patient' && req.user.patientRecord) {
            query.patient = req.user.patientRecord;
        }

        const prescriptions = await Prescription.find(query)
            .populate('patient', 'firstName lastName dateOfBirth')
            .populate('doctor', 'name specialization licenseNumber')
            .populate('appointment', 'appointmentNumber appointmentDate')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ issueDate: -1 });

        const count = await Prescription.countDocuments(query);

        res.json({
            prescriptions,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get patient's prescriptions
// @route   GET /api/prescriptions/patient/:id
// @access  Protected
exports.getPatientPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ patient: req.params.id })
            .populate('doctor', 'name specialization licenseNumber')
            .populate('appointment', 'appointmentNumber appointmentDate')
            .sort({ issueDate: -1 });

        res.json(prescriptions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create prescription
// @route   POST /api/prescriptions
// @access  Protected (Doctor)
exports.createPrescription = async (req, res) => {
    try {
        const {
            patient,
            appointment,
            medicalRecord,
            diagnosis,
            medications,
            generalInstructions,
            dietaryRestrictions,
            precautions,
            followUpInstructions,
            pharmacyNotes,
            validUntil
        } = req.body;

        // Validate patient exists
        const patientExists = await Patient.findById(patient);
        if (!patientExists) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // Validate medications array
        if (!medications || medications.length === 0) {
            return res.status(400).json({ message: 'At least one medication is required' });
        }

        const prescription = await Prescription.create({
            patient,
            doctor: req.user._id,
            appointment,
            medicalRecord,
            diagnosis,
            medications,
            generalInstructions,
            dietaryRestrictions,
            precautions: precautions || [],
            followUpInstructions,
            pharmacyNotes,
            validUntil,
            createdBy: req.user._id
        });

        await prescription.populate('patient doctor appointment');

        // Update appointment if linked
        if (appointment) {
            const Appointment = require('../models/Appointment');
            await Appointment.findByIdAndUpdate(appointment, {
                prescriptionGiven: true,
                prescription: prescription._id
            });
        }

        res.status(201).json(prescription);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update prescription
// @route   PUT /api/prescriptions/:id
// @access  Protected (Doctor)
exports.updatePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id);

        if (!prescription) {
            return res.status(404).json({ message: 'Prescription not found' });
        }

        // Only the doctor who created it or admin can update
        if (req.user.role !== 'admin' && prescription.doctor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this prescription' });
        }

        const updatedPrescription = await Prescription.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('patient doctor appointment');

        res.json(updatedPrescription);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete prescription
// @route   DELETE /api/prescriptions/:id
// @access  Protected (Doctor/Admin)
exports.deletePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id);

        if (!prescription) {
            return res.status(404).json({ message: 'Prescription not found' });
        }

        // Only the doctor who created it or admin can delete
        if (req.user.role !== 'admin' && prescription.doctor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this prescription' });
        }

        await prescription.deleteOne();

        res.json({ message: 'Prescription deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
