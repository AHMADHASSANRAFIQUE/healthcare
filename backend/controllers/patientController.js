const Patient = require('../models/Patient');

// @desc    Get all patients
// @route   GET /api/patients
// @access  Protected
exports.getPatients = async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;

        const query = { isActive: true };

        // Search functionality
        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        const patients = await Patient.find(query)
            .populate('user', 'email isActive')
            .populate('registeredBy', 'name')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Patient.countDocuments(query);

        res.json({
            patients,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Protected
exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id)
            .populate('user', 'email phone isActive lastLogin')
            .populate('registeredBy', 'name email');

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        res.json(patient);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create patient
// @route   POST /api/patients
// @access  Protected
exports.createPatient = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            dateOfBirth,
            gender,
            bloodGroup,
            phone,
            email,
            address,
            emergencyContact,
            allergies,
            chronicConditions,
            currentMedications,
            insuranceInfo
        } = req.body;

        // Check if patient with email already exists
        const existingPatient = await Patient.findOne({ email });
        if (existingPatient) {
            return res.status(400).json({ message: 'Patient with this email already exists' });
        }

        const patient = await Patient.create({
            firstName,
            lastName,
            dateOfBirth,
            gender,
            bloodGroup,
            phone,
            email,
            address,
            emergencyContact,
            allergies: allergies || [],
            chronicConditions: chronicConditions || [],
            currentMedications: currentMedications || [],
            insuranceInfo,
            registeredBy: req.user._id
        });

        res.status(201).json(patient);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Protected
exports.updatePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        const updatedPatient = await Patient.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json(updatedPatient);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Protected (Admin only)
exports.deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // Soft delete - mark as inactive
        patient.isActive = false;
        await patient.save();

        res.json({ message: 'Patient deactivated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get patient's medical history
// @route   GET /api/patients/:id/history
// @access  Protected
exports.getPatientHistory = async (req, res) => {
    try {
        const MedicalRecord = require('../models/MedicalRecord');
        const Appointment = require('../models/Appointment');
        const Prescription = require('../models/Prescription');

        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        const [medicalRecords, appointments, prescriptions] = await Promise.all([
            MedicalRecord.find({ patient: req.params.id })
                .populate('doctor', 'name specialization')
                .sort({ visitDate: -1 })
                .limit(10),
            Appointment.find({ patient: req.params.id })
                .populate('doctor', 'name specialization')
                .sort({ appointmentDate: -1 })
                .limit(10),
            Prescription.find({ patient: req.params.id })
                .populate('doctor', 'name specialization')
                .sort({ issueDate: -1 })
                .limit(10)
        ]);

        res.json({
            patient,
            medicalRecords,
            appointments,
            prescriptions
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
