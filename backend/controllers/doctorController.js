const User = require('../models/User');

// Get all doctors (optional filter by specialization)
exports.getAllDoctors = async (req, res) => {
  try {
    const { specialization } = req.query;
    const filter = { role: 'doctor' };
    if (specialization) filter.specialization = specialization;
    const doctors = await User.find(filter).select('-password -__v');
    res.status(200).json(doctors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Get a single doctor by ID
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id).select('-password -__v');
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.status(200).json(doctor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};