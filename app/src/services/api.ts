// ==========================================
// SERVICIO DE API
// ==========================================
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://7ffa-2806-230-1300-c209-fc73-d8b5-798d-9d8a.ngrok-free.app';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
}); 

// Interceptor para agregar el token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ==========================================
// SERVICIOS DE AUTENTICACIÓN
// ==========================================
export const authService = {
  login: (identifier: string, password: string) =>
    api.post('/auth/login', { identifier, password }),
  
  register: (data: {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    password: string;
  }) => api.post('/auth/register', data),
};

// ==========================================
// SERVICIOS DE CITAS
// ==========================================
export const appointmentService = {
  getServices: () => api.get('/appointments/services'),
  getBarbers: () => api.get('/appointments/barbers'),
  getAvailability: (barberId: string, date: string, serviceId: number) =>
    api.get('/appointments/availability', {
      params: { barberId, date, serviceId },
    }),
  getCalendar: (month: number, year: number, barberId?: string) =>
    api.get('/appointments/calendar', {
      params: { month, year, barberId },
    }),
  bookAppointment: (data: {
    barberId: string;
    serviceId: number;
    appointmentDatetime: string;
    paymentMethod: string;
  }) => api.post('/appointments/book', data),
  getMyAppointments: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/appointments/my-appointments', { params }),
  cancelAppointment: (appointmentId: string) =>
    api.patch(`/appointments/${appointmentId}/cancel`),
};

// ==========================================
// SERVICIOS DE BARBERO
// ==========================================
export const barberService = {
  getDailySchedule: (date?: string) =>
    api.get('/barber/schedule', { params: { date } }),
  updateAppointmentStatus: (appointmentId: string, status: string) =>
    api.patch(`/barber/appointment/${appointmentId}/status`, { status }),
  getStats: (startDate?: string, endDate?: string) =>
    api.get('/barber/stats', { params: { startDate, endDate } }),
  getWorkHistory: (params?: {
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) => api.get('/barber/history', { params }),
  getDailySummary: (date?: string) =>
    api.get('/barber/daily-summary', { params: { date } }),
  getMySchedule: () => api.get('/barber/my-schedule'),
  updateSchedule: (schedules: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isWorking?: boolean;
  }[]) => api.put('/barber/my-schedule', { schedules }),
};

// ==========================================
// SERVICIOS DE ADMIN
// ==========================================
export const adminService = {
  getAllBarbers: () => api.get('/admin/barbers'),
  createBarber: (data: {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    password: string;
    phone?: string;
    specialty?: string;
    commissionRate?: number;
  }) => api.post('/admin/barbers', data),
  updateBarber: (barberId: string, data: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    specialty: string;
    commissionRate: number;
    isActive: boolean;
  }>) => api.patch(`/admin/barbers/${barberId}`, data),
  deleteBarber: (barberId: string) =>
    api.delete(`/admin/barbers/${barberId}`),
  getAllClients: () => api.get('/admin/clients'),
  getGlobalStats: (startDate?: string, endDate?: string) =>
    api.get('/admin/stats', { params: { startDate, endDate } }),
};

// ==========================================
// SERVICIOS DE PAGO
// ==========================================
export const paymentService = {
  createPreference: (appointmentId: string) =>
    api.post('/payments/create-preference', { appointmentId }),
};
