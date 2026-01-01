const express = require('express');
const router = express.Router();
const {
    getPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    getPatientHistory
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getPatients)
    .post(createPatient);

router.route('/:id')
    .get(getPatientById)
    .put(updatePatient)
    .delete(authorize('admin'), deletePatient);

router.get('/:id/history', getPatientHistory);

module.exports = router;
