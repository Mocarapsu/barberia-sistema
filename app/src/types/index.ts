// ==========================================
// TIPOS DEL SISTEMA DE BARBERÍA
// ==========================================

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: 'admin' | 'barbero' | 'cliente';
  isVerified: boolean;
  phone?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
  image_url?: string;
  is_active: boolean;
}

export interface Barber {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  specialty: string;
  rating: number;
  is_active: boolean;
}

export interface BarberFull {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  created_at: string;
  specialty: string;
  commission_rate: number;
  is_active: boolean;
  total_clients: number;
  total_earnings: number;
}

export interface Appointment {
  id: string;
  appointment_datetime: string;
  status: 'pendiente' | 'pagado_pendiente' | 'completado' | 'cancelado';
  payment_method: 'efectivo' | 'tarjeta' | 'transferencia';
  client_name?: string;
  client_lastname?: string;
  client_phone?: string;
  barber_name?: string;
  barber_lastname?: string;
  service_name: string;
  price: number;
  duration_minutes: number;
  created_at?: string;
}

export interface CalendarDay {
  date: string;
  dayOfWeek: number;
  totalAppointments: number;
  pending: number;
  completed: number;
  cancelled: number;
  dailyCapacity: number;
  occupancyRate: number;
  occupancyLevel: 'low' | 'medium' | 'high';
  availableSlots: number;
}

export interface BarberStats {
  period: { startDate?: string; endDate?: string };
  commissionRate: number;
  totalClients: number;
  totalEarnings: number;
  commissionAmount: number;
  netEarnings: number;
  appointmentsByDay: { day_of_week: number; count: number }[];
  topServices: { name: string; count: number; revenue: number }[];
  comparison: {
    previousPeriod: number;
    change: number;
    trend: 'up' | 'down';
  } | null;
}

export interface WorkHistory {
  period: { startDate?: string; endDate?: string };
  summary: {
    total_appointments: number;
    completed: number;
    cancelled: number;
    pending: number;
    total_revenue: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  history: Appointment[];
}

export interface DailySummary {
  date: string;
  barber: {
    first_name: string;
    last_name: string;
    commission_rate: number;
  };
  summary: {
    totalAppointments: number;
    completed: number;
    pending: number;
    cancelled: number;
    totalRevenue: number;
    commissionRate: number;
    commissionAmount: number;
    netEarnings: number;
  };
  appointments: Appointment[];
}

export interface GlobalStats {
  period: { startDate?: string; endDate?: string };
  totalAppointments: number;
  appointmentsByStatus: { status: string; count: number }[];
  totalRevenue: number;
  popularServices: { name: string; count: number; revenue: number }[];
  barberPerformance: {
    first_name: string;
    last_name: string;
    total_appointments: number;
    total_revenue: number;
    total_commission: number;
  }[];
}

export interface Client {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  created_at: string;
  is_email_verified: boolean;
  total_appointments: number;
  last_appointment: string | null;
}

export interface Schedule {
  dayOfWeek: number;
  dayName: string;
  startTime: string;
  endTime: string;
}
