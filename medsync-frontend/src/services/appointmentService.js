import api from './api';
export const getAppointments = (params) => api.get('/appointments', { params });
export const getToday = (doctorId) => api.get('/appointments/today', { params: doctorId ? { doctorId } : {} });
export const getAppointment = (id) => api.get(`/appointments/${id}`);
export const createAppointment = (data) => api.post('/appointments', data);
export const updateAppointment = (id, data) => api.put(`/appointments/${id}`, data);
export const updateStatus = (id, status) => api.put(`/appointments/${id}/status`, { status });
export const deleteAppointment = (id) => api.delete(`/appointments/${id}`);
export const countToday = () => api.get('/appointments/count/today');
