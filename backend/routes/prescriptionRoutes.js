const express = require('express');
const router = express.Router();
const {
    getPrescriptions,
    getPatientPrescriptions,
    createPrescription,
    updatePrescription,
    deletePrescription
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getPrescriptions)
    .post(authorize('doctor'), createPrescription);

router.get('/patient/:id', getPatientPrescriptions);

router.route('/:id')
    .put(authorize('doctor', 'admin'), updatePrescription)
    .delete(authorize('doctor', 'admin'), deletePrescription);

module.exports = router;
