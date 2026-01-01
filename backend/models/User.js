const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin', 'staff'],
    default: 'patient'
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, default: 'USA', trim: true }
  },
  profilePhoto: {
    type: String,
    default: ''
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },

  // Doctor-specific fields
  specialization: {
    type: String,
    trim: true
  },
  qualifications: [{
    degree: { type: String, trim: true },
    institution: { type: String, trim: true },
    year: Number
  }],
  experience: {
    type: Number
  },
  feesPerConsultation: {
    type: Number,
    min: 0
  },
  licenseNumber: {
    type: String,
    trim: true
  },
  availableHours: {
    start: { type: String },
    end: { type: String }
  },
  consultationDuration: {
    type: Number,
    default: 30
  },
  bio: {
    type: String,
    trim: true
  },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },

  // Patient-specific fields
  patientRecord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient'
  },

  // Status fields
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isAvailable: {
    type: Boolean,
    default: true
  },

  // Notification preferences
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true }
  },

  lastLogin: {
    type: Date
  },

  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Virtual for full profile completion percentage
userSchema.virtual('profileCompletion').get(function () {
  let completed = 0;
  let total = 10;

  if (this.name) completed++;
  if (this.email) completed++;
  if (this.phone) completed++;
  if (this.address && this.address.city) completed++;
  if (this.dateOfBirth) completed++;
  if (this.gender) completed++;
  if (this.profilePhoto) completed++;

  if (this.role === 'doctor') {
    if (this.specialization) completed++;
    if (this.experience) completed++;
    if (this.feesPerConsultation) completed++;
  } else {
    completed += 3;
  }

  return Math.round((completed / total) * 100);
});

// Ensure virtuals are included in JSON
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);