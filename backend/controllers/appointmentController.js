const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const User = require('../models/User');

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Protected
exports.getAppointments = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, doctor, patient, startDate, endDate } = req.query;

        // Build query
        const query = {};

        if (status) query.status = status;
        if (doctor) query.doctor = doctor;
        if (patient) query.patient = patient;

        // Date range filter
        if (startDate || endDate) {
            query.appointmentDate = {};
            if (startDate) query.appointmentDate.$gte = new Date(startDate);
            if (endDate) query.appointmentDate.$lte = new Date(endDate);
        }

        // Role-based filtering
        if (req.user.role === 'doctor') {
            query.doctor = req.user._id;
        } else if (req.user.role === 'patient' && req.user.patientRecord) {
            query.patient = req.user.patientRecord;
        }

        const appointments = await Appointment.find(query)
            .populate('patient', 'firstName lastName phone email')
            .populate('doctor', 'name specialization feesPerConsultation')
            .populate('createdBy', 'name')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ appointmentDate: -1 });

        const count = await Appointment.countDocuments(query);

        res.json({
            appointments,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Protected
exports.getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('patient')
            .populate('doctor', 'name specialization feesPerConsultation phone email')
            .populate('prescription')
            .populate('createdBy', 'name');

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        res.json(appointment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Protected
exports.createAppointment = async (req, res) => {
    try {
        const {
            patient,
            doctor,
            appointmentDate,
            timeSlot,
            reasonForVisit,
            symptoms,
            appointmentType
        } = req.body;

        // Validate patient exists
        const patientExists = await Patient.findById(patient);
        if (!patientExists) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // Validate doctor exists and is a doctor
        const doctorExists = await User.findById(doctor);
        if (!doctorExists || doctorExists.role !== 'doctor') {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        // Check for conflicting appointments
        const conflictingAppointment = await Appointment.findOne({
            doctor,
            appointmentDate: new Date(appointmentDate),
            'timeSlot.startTime': timeSlot.startTime,
            status: { $nin: ['cancelled', 'no-show'] }
        });

        if (conflictingAppointment) {
            return res.status(400).json({
                message: 'This time slot is already booked. Please choose another time.'
            });
        }

        // Create appointment
        const appointment = await Appointment.create({
            patient,
            doctor,
            appointmentDate: new Date(appointmentDate),
            timeSlot,
            reasonForVisit,
            symptoms: symptoms || [],
            appointmentType: appointmentType || 'consultation',
            payment: {
                amount: doctorExists.feesPerConsultation || 50, // Use doctor's fee or default
                status: 'pending',
                method: 'cash'
            },
            createdBy: req.user._id
        });

        await appointment.populate('patient doctor');

        res.status(201).json(appointment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Protected
exports.updateAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        // Only allow updates by admin, the doctor, or the patient
        const isAuthorized =
            req.user.role === 'admin' ||
            appointment.doctor.toString() === req.user._id.toString() ||
            (req.user.patientRecord && appointment.patient.toString() === req.user.patientRecord.toString());

        if (!isAuthorized) {
            return res.status(403).json({ message: 'Not authorized to update this appointment' });
        }

        const updatedAppointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('patient doctor');

        res.json(updatedAppointment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Protected (Doctor/Admin)
exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { status, diagnosis, notes } = req.body;

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        appointment.status = status;
        if (diagnosis) appointment.diagnosis = diagnosis;
        if (notes) appointment.notes = notes;

        if (status === 'completed') {
            appointment.completedAt = new Date();
        } else if (status === 'cancelled') {
            appointment.cancelledBy = req.user._id;
            appointment.cancelledAt = new Date();
            if (req.body.cancellationReason) {
                appointment.cancellationReason = req.body.cancellationReason;
            }
        }

        await appointment.save();
        await appointment.populate('patient doctor');

        res.json(appointment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Protected (Admin/Doctor)
exports.deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        await appointment.deleteOne();

        res.json({ message: 'Appointment deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get doctor's schedule
// @route   GET /api/appointments/doctor/:id/schedule
// @access  Protected
exports.getDoctorSchedule = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const query = {
            doctor: req.params.id,
            status: { $nin: ['cancelled', 'no-show'] }
        };

        if (startDate && endDate) {
            query.appointmentDate = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const appointments = await Appointment.find(query)
            .populate('patient', 'firstName lastName phone')
            .sort({ appointmentDate: 1, 'timeSlot.startTime': 1 });

        res.json(appointments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get available time slots for a doctor on a specific date
// @route   GET /api/appointments/doctor/:id/slots
// @access  Protected
exports.getAvailableSlots = async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({ message: 'Date is required' });
        }

        const doctor = await User.findById(req.params.id);
        if (!doctor || doctor.role !== 'doctor') {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        // Get booked appointments for this doctor on this date
        const bookedAppointments = await Appointment.find({
            doctor: req.params.id,
            appointmentDate: new Date(date),
            status: { $nin: ['cancelled', 'no-show'] }
        });

        // Generate time slots based on doctor's availability
        const startTime = doctor.availableHours?.start || '09:00';
        const endTime = doctor.availableHours?.end || '17:00';
        const duration = doctor.consultationDuration || 30;

        const slots = [];
        let currentTime = startTime;

        while (currentTime < endTime) {
            const [hours, minutes] = currentTime.split(':').map(Number);
            const endMinutes = minutes + duration;
            const endHours = hours + Math.floor(endMinutes / 60);
            const endMins = endMinutes % 60;
            const slotEnd = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;

            // Check if slot is booked
            const isBooked = bookedAppointments.some(apt =>
                apt.timeSlot.startTime === currentTime
            );

            slots.push({
                startTime: currentTime,
                endTime: slotEnd,
                isAvailable: !isBooked
            });

            currentTime = slotEnd;
        }

        res.json(slots);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
