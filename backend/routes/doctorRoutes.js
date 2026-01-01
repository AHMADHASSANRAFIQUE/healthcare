const express = require('express');
const { getAllDoctors, getDoctorById } = require('../controllers/doctorController');
const router = express.Router();

// Get all doctors (optional filter by specialization)
router.get('/', getAllDoctors);

// Get doctor by ID
router.get('/:id', getDoctorById);

module.exports = router;
