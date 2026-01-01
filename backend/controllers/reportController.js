const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const User = require('../models/User');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Protected
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Get counts based on user role
        let stats = {};

        if (req.user.role === 'admin') {
            // Admin sees all statistics
            const [
                totalPatients,
                totalDoctors,
                totalAppointments,
                todayAppointments,
                pendingAppointments,
                completedAppointments,
                totalRevenue,
                recentAppointments
            ] = await Promise.all([
                Patient.countDocuments({ isActive: true }),
                User.countDocuments({ role: 'doctor', isActive: true }),
                Appointment.countDocuments(),
                Appointment.countDocuments({
                    appointmentDate: { $gte: today, $lt: tomorrow }
                }),
                Appointment.countDocuments({ status: 'pending' }),
                Appointment.countDocuments({ status: 'completed' }),
                Appointment.aggregate([
                    { $match: { 'payment.status': 'paid' } },
                    { $group: { _id: null, total: { $sum: '$payment.paidAmount' } } }
                ]),
                Appointment.find()
                    .populate('patient', 'firstName lastName')
                    .populate('doctor', 'name specialization')
                    .sort({ createdAt: -1 })
                    .limit(5)
            ]);

            stats = {
                totalPatients,
                totalDoctors,
                totalAppointments,
                todayAppointments,
                pendingAppointments,
                completedAppointments,
                totalRevenue: totalRevenue[0]?.total || 0,
                recentAppointments
            };

        } else if (req.user.role === 'doctor') {
            // Doctor sees their own statistics
            const [
                myAppointments,
                todayAppointments,
                pendingAppointments,
                completedAppointments,
                myPatients,
                recentAppointments
            ] = await Promise.all([
                Appointment.countDocuments({ doctor: req.user._id }),
                Appointment.countDocuments({
                    doctor: req.user._id,
                    appointmentDate: { $gte: today, $lt: tomorrow }
                }),
                Appointment.countDocuments({ doctor: req.user._id, status: 'pending' }),
                Appointment.countDocuments({ doctor: req.user._id, status: 'completed' }),
                Appointment.distinct('patient', { doctor: req.user._id }),
                Appointment.find({ doctor: req.user._id })
                    .populate('patient', 'firstName lastName')
                    .sort({ appointmentDate: -1 })
                    .limit(5)
            ]);

            stats = {
                totalAppointments: myAppointments,
                todayAppointments,
                pendingAppointments,
                completedAppointments,
                totalPatients: myPatients.length,
                recentAppointments
            };

        } else if (req.user.role === 'patient' && req.user.patientRecord) {
            // Patient sees their own statistics
            const [
                myAppointments,
                upcomingAppointments,
                completedAppointments,
                myPrescriptions,
                recentAppointments
            ] = await Promise.all([
                Appointment.countDocuments({ patient: req.user.patientRecord }),
                Appointment.countDocuments({
                    patient: req.user.patientRecord,
                    appointmentDate: { $gte: today },
                    status: { $in: ['pending', 'confirmed'] }
                }),
                Appointment.countDocuments({
                    patient: req.user.patientRecord,
                    status: 'completed'
                }),
                Prescription.countDocuments({ patient: req.user.patientRecord }),
                Appointment.find({ patient: req.user.patientRecord })
                    .populate('doctor', 'name specialization')
                    .sort({ appointmentDate: -1 })
                    .limit(5)
            ]);

            stats = {
                totalAppointments: myAppointments,
                upcomingAppointments,
                completedAppointments,
                totalPrescriptions: myPrescriptions,
                recentAppointments
            };
        }

        res.json(stats);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get appointment analytics
// @route   GET /api/reports/appointments
// @access  Protected (Admin/Doctor)
exports.getAppointmentStats = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const query = {};
        if (startDate && endDate) {
            query.appointmentDate = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        if (req.user.role === 'doctor') {
            query.doctor = req.user._id;
        }

        const [statusBreakdown, typeBreakdown, dailyStats] = await Promise.all([
            Appointment.aggregate([
                { $match: query },
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),
            Appointment.aggregate([
                { $match: query },
                { $group: { _id: '$appointmentType', count: { $sum: 1 } } }
            ]),
            Appointment.aggregate([
                { $match: query },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$appointmentDate' } },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);

        res.json({
            statusBreakdown,
            typeBreakdown,
            dailyStats
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get revenue report
// @route   GET /api/reports/revenue
// @access  Protected (Admin)
exports.getRevenueReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const query = { 'payment.status': 'paid' };
        if (startDate && endDate) {
            query.appointmentDate = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const [totalRevenue, revenueByDoctor, dailyRevenue, paymentMethods] = await Promise.all([
            Appointment.aggregate([
                { $match: query },
                { $group: { _id: null, total: { $sum: '$payment.paidAmount' } } }
            ]),
            Appointment.aggregate([
                { $match: query },
                {
                    $group: {
                        _id: '$doctor',
                        totalRevenue: { $sum: '$payment.paidAmount' },
                        appointmentCount: { $sum: 1 }
                    }
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'doctorInfo'
                    }
                },
                { $unwind: '$doctorInfo' },
                {
                    $project: {
                        doctorName: '$doctorInfo.name',
                        specialization: '$doctorInfo.specialization',
                        totalRevenue: 1,
                        appointmentCount: 1
                    }
                }
            ]),
            Appointment.aggregate([
                { $match: query },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$appointmentDate' } },
                        revenue: { $sum: '$payment.paidAmount' }
                    }
                },
                { $sort: { _id: 1 } }
            ]),
            Appointment.aggregate([
                { $match: query },
                {
                    $group: {
                        _id: '$payment.method',
                        total: { $sum: '$payment.paidAmount' },
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);

        res.json({
            totalRevenue: totalRevenue[0]?.total || 0,
            revenueByDoctor,
            dailyRevenue,
            paymentMethods
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get doctor performance
// @route   GET /api/reports/doctors
// @access  Protected (Admin)
exports.getDoctorPerformance = async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor', isActive: true });

        const performance = await Promise.all(
            doctors.map(async (doctor) => {
                const [
                    totalAppointments,
                    completedAppointments,
                    cancelledAppointments,
                    totalPatients,
                    revenue
                ] = await Promise.all([
                    Appointment.countDocuments({ doctor: doctor._id }),
                    Appointment.countDocuments({ doctor: doctor._id, status: 'completed' }),
                    Appointment.countDocuments({ doctor: doctor._id, status: 'cancelled' }),
                    Appointment.distinct('patient', { doctor: doctor._id }),
                    Appointment.aggregate([
                        { $match: { doctor: doctor._id, 'payment.status': 'paid' } },
                        { $group: { _id: null, total: { $sum: '$payment.paidAmount' } } }
                    ])
                ]);

                return {
                    doctorId: doctor._id,
                    name: doctor.name,
                    specialization: doctor.specialization,
                    totalAppointments,
                    completedAppointments,
                    cancelledAppointments,
                    completionRate: totalAppointments > 0
                        ? ((completedAppointments / totalAppointments) * 100).toFixed(2)
                        : 0,
                    totalPatients: totalPatients.length,
                    totalRevenue: revenue[0]?.total || 0,
                    rating: doctor.rating?.average || 0
                };
            })
        );

        res.json(performance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get patient growth
// @route   GET /api/reports/patients
// @access  Protected (Admin)
exports.getPatientGrowth = async (req, res) => {
    try {
        const monthlyGrowth = await Patient.aggregate([
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const totalPatients = await Patient.countDocuments({ isActive: true });
        const newPatientsThisMonth = await Patient.countDocuments({
            createdAt: {
                $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
        });

        res.json({
            totalPatients,
            newPatientsThisMonth,
            monthlyGrowth
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
