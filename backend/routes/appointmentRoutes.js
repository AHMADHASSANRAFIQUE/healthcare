const express = require('express');
const router = express.Router();
const {
    getAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    getDoctorSchedule,
    getAvailableSlots
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getAppointments)
    .post(createAppointment);

router.route('/:id')
    .get(getAppointmentById)
    .put(updateAppointment)
    .delete(authorize('admin', 'doctor'), deleteAppointment);

router.put('/:id/status', authorize('doctor', 'admin'), updateAppointmentStatus);

router.get('/doctor/:id/schedule', getDoctorSchedule);
router.get('/doctor/:id/slots', getAvailableSlots);

module.exports = router;
