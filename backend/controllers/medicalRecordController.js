const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');

// @desc    Get all medical records
// @route   GET /api/medical-records
// @access  Protected (Doctor/Admin)
exports.getMedicalRecords = async (req, res) => {
    try {
        const { page = 1, limit = 10, patient, doctor, startDate, endDate } = req.query;

        const query = {};

        if (patient) query.patient = patient;
        if (doctor) query.doctor = doctor;

        if (startDate || endDate) {
            query.visitDate = {};
            if (startDate) query.visitDate.$gte = new Date(startDate);
            if (endDate) query.visitDate.$lte = new Date(endDate);
        }

        // Role-based filtering
        if (req.user.role === 'doctor') {
            query.doctor = req.user._id;
        }

        const records = await MedicalRecord.find(query)
            .populate('patient', 'firstName lastName dateOfBirth gender')
            .populate('doctor', 'name specialization')
            .populate('appointment', 'appointmentNumber appointmentDate')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ visitDate: -1 });

        const count = await MedicalRecord.countDocuments(query);

        res.json({
            records,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get patient's medical records
// @route   GET /api/medical-records/patient/:id
// @access  Protected
exports.getPatientRecords = async (req, res) => {
    try {
        const records = await MedicalRecord.find({ patient: req.params.id })
            .populate('doctor', 'name specialization')
            .populate('appointment', 'appointmentNumber appointmentDate')
            .sort({ visitDate: -1 });

        res.json(records);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create medical record
// @route   POST /api/medical-records
// @access  Protected (Doctor)
exports.createMedicalRecord = async (req, res) => {
    try {
        const {
            patient,
            appointment,
            chiefComplaint,
            symptoms,
            vitalSigns,
            diagnosis,
            differentialDiagnosis,
            treatmentPlan,
            medications,
            labTests,
            imaging,
            procedures,
            followUpRequired,
            followUpDate,
            followUpInstructions,
            notes,
            isConfidential
        } = req.body;

        // Validate patient exists
        const patientExists = await Patient.findById(patient);
        if (!patientExists) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        const record = await MedicalRecord.create({
            patient,
            doctor: req.user._id,
            appointment,
            chiefComplaint,
            symptoms: symptoms || [],
            vitalSigns,
            diagnosis,
            differentialDiagnosis: differentialDiagnosis || [],
            treatmentPlan,
            medications: medications || [],
            labTests: labTests || [],
            imaging: imaging || [],
            procedures: procedures || [],
            followUpRequired: followUpRequired || false,
            followUpDate,
            followUpInstructions,
            notes,
            isConfidential: isConfidential || false,
            createdBy: req.user._id
        });

        await record.populate('patient doctor appointment');

        res.status(201).json(record);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update medical record
// @route   PUT /api/medical-records/:id
// @access  Protected (Doctor)
exports.updateMedicalRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({ message: 'Medical record not found' });
        }

        // Only the doctor who created it or admin can update
        if (req.user.role !== 'admin' && record.doctor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this record' });
        }

        req.body.lastModifiedBy = req.user._id;

        const updatedRecord = await MedicalRecord.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('patient doctor appointment');

        res.json(updatedRecord);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete medical record
// @route   DELETE /api/medical-records/:id
// @access  Protected (Admin only)
exports.deleteMedicalRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({ message: 'Medical record not found' });
        }

        await record.deleteOne();

        res.json({ message: 'Medical record deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
