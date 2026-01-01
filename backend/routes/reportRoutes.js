const express = require('express');
const router = express.Router();
const {
    getDashboardStats,
    getAppointmentStats,
    getRevenueReport,
    getDoctorPerformance,
    getPatientGrowth
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/appointments', authorize('admin', 'doctor'), getAppointmentStats);
router.get('/revenue', authorize('admin'), getRevenueReport);
router.get('/doctors', authorize('admin'), getDoctorPerformance);
router.get('/patients', authorize('admin'), getPatientGrowth);

module.exports = router;
