// ==========================================
// DASHBOARD DEL BARBERO - DISEÑO PREMIUM
// ==========================================
import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { barberService } from '@/services/api';
import type { Appointment } from '@/types';
import {
  Calendar,
  Clock,
  User,
  Phone,
  DollarSign,
  Loader2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

const BarberDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const fetchSchedule = async () => {
    setIsLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const res = await barberService.getDailySchedule(dateStr);
      setAppointments(res.data.appointments || []);
    } catch (error) {
      console.error('Error fetching schedule:', error);
      toast.error('Error al cargar la agenda');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [selectedDate]);

  const handleStatusChange = async (appointmentId: string, status: string) => {
    setIsUpdating(appointmentId);
    try {
      await barberService.updateAppointmentStatus(appointmentId, status);
      toast.success(`Cita marcada como ${status}`);
      fetchSchedule();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al actualizar la cita');
    } finally {
      setIsUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pendiente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50',
      pagado_pendiente: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800/50',
      completado: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50',
      cancelado: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800/50',
    };
    const labels: Record<string, string> = {
      pendiente: 'Pendiente',
      pagado_pendiente: 'Pagado',
      completado: 'Completado',
      cancelado: 'Cancelado',
    };
    return (
      <Badge variant="outline" className={`${styles[status]} font-semibold px-2.5 py-0.5 shadow-sm`}>
        {labels[status] || status}
      </Badge>
    );
  };

  const formatTime = (dateStr: string) => {
    return format(new Date(dateStr), 'h:mm a', { locale: es });
  };

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => ['pendiente', 'pagado_pendiente'].includes(a.status)).length,
    completed: appointments.filter(a => a.status === 'completado').length,
    cancelled: appointments.filter(a => a.status === 'cancelado').length,
    revenue: appointments
      .filter(a => a.status === 'completado')
      .reduce((sum, a) => sum + parseFloat(a.price?.toString() || '0'), 0),
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Mi Agenda del Día</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Gestiona y atiende a tus clientes</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => changeDate(-1)}
            className="hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg dark:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="px-4 py-2 font-bold text-slate-800 dark:text-white min-w-[200px] text-center capitalize">
             <span className="text-amber-500 mr-2">📅</span>
            {format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => changeDate(1)}
            className="hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg dark:text-white"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors overflow-hidden">
          <CardContent className="p-5">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total Citas</p>
            <div className="flex items-end justify-between mt-1">
              <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.total}</p>
              <AlertCircle className="w-5 h-5 text-slate-300 dark:text-slate-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-amber-500">
          <CardContent className="p-5">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Pendientes</p>
            <div className="flex items-end justify-between mt-1">
              <p className="text-2xl font-black text-amber-600 dark:text-amber-500">{stats.pending}</p>
              <Clock className="w-5 h-5 text-amber-200 dark:text-amber-900/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-emerald-500">
          <CardContent className="p-5">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Atendidos</p>
            <div className="flex items-end justify-between mt-1">
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{stats.completed}</p>
              <CheckCircle2 className="w-5 h-5 text-emerald-200 dark:text-emerald-900/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-red-500">
          <CardContent className="p-5">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Canceladas</p>
            <div className="flex items-end justify-between mt-1">
              <p className="text-2xl font-black text-red-600 dark:text-red-500">{stats.cancelled}</p>
              <XCircle className="w-5 h-5 text-red-200 dark:text-red-900/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-amber-600 bg-gradient-to-br from-white to-amber-50 dark:from-[#0F172A] dark:to-amber-900/10">
          <CardContent className="p-5">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Ingresos Hoy</p>
            <div className="flex items-end justify-between mt-1">
              <p className="text-2xl font-black text-amber-700 dark:text-amber-500">${stats.revenue.toFixed(2)}</p>
              <TrendingUp className="w-5 h-5 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Appointments List */}
      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors overflow-hidden">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/60 flex flex-row items-center justify-between py-5">
          <CardTitle className="text-lg font-bold flex items-center gap-2 dark:text-white">
            <Clock className="w-5 h-5 text-amber-500" />
            Próximos Clientes
          </CardTitle>
          <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800 dark:text-slate-400">
            {appointments.length} Citas en total
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">Cargando agenda...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-24 bg-slate-50 dark:bg-slate-900/30">
              <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100 dark:border-slate-700">
                <Calendar className="w-10 h-10 text-slate-300 dark:text-slate-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">No hay citas programadas</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1">Disfruta tu tiempo libre o revisa otro día en el calendario.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all gap-6 group"
                >
                  <div className="flex items-start gap-5">
                    <div className="w-16 h-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 shadow-sm group-hover:border-amber-400/50 transition-colors">
                      <span className="text-xs font-black text-amber-600 dark:text-amber-500 uppercase tracking-tighter">HORA</span>
                      <span className="text-sm font-black text-slate-800 dark:text-white">{formatTime(appointment.appointment_datetime).split(' ')[0]}</span>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-500 transition-colors">
                          {appointment.service_name}
                        </h3>
                        {getStatusBadge(appointment.status)}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          <User className="w-3.5 h-3.5 text-blue-500" />
                          {appointment.client_name} {appointment.client_lastname}
                        </span>
                        {appointment.client_phone && (
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-500" />
                            {appointment.client_phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                          <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                          ${Number(appointment.price || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3">
                    {['pendiente', 'pagado_pendiente'].includes(appointment.status) ? (
                      <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
                        <Select
                          onValueChange={(value) => handleStatusChange(appointment.id, value)}
                          disabled={isUpdating === appointment.id}
                        >
                          <SelectTrigger className="w-[160px] bg-white dark:bg-slate-800 border-none shadow-none font-bold rounded-lg h-10">
                            <SelectValue placeholder="Gestionar Cita" />
                          </SelectTrigger>
                          <SelectContent className="dark:bg-slate-800 dark:border-slate-700 rounded-xl overflow-hidden">
                            <SelectItem value="completado" className="focus:bg-emerald-50 dark:focus:bg-emerald-950/30 text-emerald-600 font-bold">Completar Corte</SelectItem>
                            <SelectItem value="cancelado" className="focus:bg-red-50 dark:focus:bg-red-950/30 text-red-600 font-bold">Cancelar Cita</SelectItem>
                          </SelectContent>
                        </Select>
                        {isUpdating === appointment.id && (
                          <div className="pr-2">
                             <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        Cita Finalizada
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BarberDashboard;