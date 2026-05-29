import api from './api';
export const generateSummary = (data) => api.post('/discharge/generate', data);
export const getSummary = (id) => api.get(`/discharge/${id}`);
export const getPatientSummaries = (patientId) => api.get(`/discharge/patient/${patientId}`);
export const getAllSummaries = () => api.get('/discharge');
