import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

export const getDoctors = (params) => API.get('/doctors', { params });
export const getDoctorById = (id) => API.get(`/doctors/${id}`);
export const getAllUsers = (params) => API.get('/auth/users', { params });

// Appointment APIs
export const getAppointments = (params) => API.get('/appointments', { params });
export const getAppointmentById = (id) => API.get(`/appointments/${id}`);
export const createAppointment = (data) => API.post('/appointments', data);
export const updateAppointment = (id, data) => API.put(`/appointments/${id}`, data);
export const updateAppointmentStatus = (id, data) => API.put(`/appointments/${id}/status`, data);
export const deleteAppointment = (id) => API.delete(`/appointments/${id}`);
export const getDoctorSchedule = (id, params) => API.get(`/appointments/doctor/${id}/schedule`, { params });
export const getAvailableSlots = (id, params) => API.get(`/appointments/doctor/${id}/slots`, { params });

// Patient APIs
export const getPatients = (params) => API.get('/patients', { params });
export const getPatientById = (id) => API.get(`/patients/${id}`);
export const createPatient = (data) => API.post('/patients', data);
export const updatePatient = (id, data) => API.put(`/patients/${id}`, data);
export const deletePatient = (id) => API.delete(`/patients/${id}`);
export const getPatientHistory = (id) => API.get(`/patients/${id}/history`);

// Medical Record APIs
export const getMedicalRecords = (params) => API.get('/medical-records', { params });
export const getPatientRecords = (id) => API.get(`/medical-records/patient/${id}`);
export const createMedicalRecord = (data) => API.post('/medical-records', data);
export const updateMedicalRecord = (id, data) => API.put(`/medical-records/${id}`, data);
export const deleteMedicalRecord = (id) => API.delete(`/medical-records/${id}`);

// Prescription APIs
export const getPrescriptions = (params) => API.get('/prescriptions', { params });
export const getPatientPrescriptions = (id) => API.get(`/prescriptions/patient/${id}`);
export const createPrescription = (data) => API.post('/prescriptions', data);
export const updatePrescription = (id, data) => API.put(`/prescriptions/${id}`, data);
export const deletePrescription = (id) => API.delete(`/prescriptions/${id}`);

// Report APIs
export const getDashboardStats = () => API.get('/reports/dashboard');
export const getAppointmentStats = (params) => API.get('/reports/appointments', { params });
export const getRevenueReport = (params) => API.get('/reports/revenue', { params });
export const getDoctorPerformance = () => API.get('/reports/doctors');
export const getPatientGrowth = () => API.get('/reports/patients');

// Payment APIs
export const processPayment = (data) => API.post('/payments/process', data);
export const getPaymentHistory = () => API.get('/payments/history');

export default API;