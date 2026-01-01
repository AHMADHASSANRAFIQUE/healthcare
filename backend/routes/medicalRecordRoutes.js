const express = require('express');
const router = express.Router();
const {
    getMedicalRecords,
    getPatientRecords,
    createMedicalRecord,
    updateMedicalRecord,
    deleteMedicalRecord
} = require('../controllers/medicalRecordController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
    .get(authorize('doctor', 'admin'), getMedicalRecords)
    .post(authorize('doctor'), createMedicalRecord);

router.get('/patient/:id', getPatientRecords);

router.route('/:id')
    .put(authorize('doctor', 'admin'), updateMedicalRecord)
    .delete(authorize('admin'), deleteMedicalRecord);

module.exports = router;
