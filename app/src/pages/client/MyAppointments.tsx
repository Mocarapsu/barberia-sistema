// ==========================================
// MIS CITAS - CLIENTE (MODO OSCURO PREMIUM)
// ==========================================
import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { appointmentService } from '@/services/api';
import type { Appointment } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Calendar,
  Clock,
  User,
  Scissors,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';

const MyAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await appointmentService.getMyAppointments({ limit: 50 });
      setAppointments(res.data.appointments || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async () => {
    if (!selectedAppointment) return;

    setIsCancelling(true);
    setError('');

    try {
      await appointmentService.cancelAppointment(selectedAppointment.id);
      setSuccess('Cita cancelada exitosamente');
      setCancelDialogOpen(false);
      fetchAppointments();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al cancelar la cita');
    } finally {
      setIsCancelling(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50',
      pagado_pendiente: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50',
      completado: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50',
      cancelado: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50',
    };
    const labels: Record<string, string> = {
      pendiente: 'Pendiente',
      pagado_pendiente: 'Pagado',
      completado: 'Completado',
      cancelado: 'Cancelado',
    };
    const icons: Record<string, React.ElementType> = {
      pendiente: AlertCircle,
      pagado_pendiente: CheckCircle,
      completado: CheckCircle,
      cancelado: XCircle,
    };
    const Icon = icons[status] || AlertCircle;

    return (
      <Badge variant="outline" className={`${styles[status]} flex items-center gap-1.5 w-fit px-2.5 py-0.5 shadow-sm`}>
        <Icon className="w-3.5 h-3.5" />
        <span className="font-semibold">{labels[status] || status}</span>
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
  };

  const formatTime = (dateStr: string) => {
    return format(new Date(dateStr), 'h:mm a', { locale: es });
  };

  const filterAppointments = (status: string) => {
    if (status === 'active') {
      return appointments.filter(a => ['pendiente', 'pagado_pendiente'].includes(a.status));
    }
    if (status === 'completed') {
      return appointments.filter(a => a.status === 'completado');
    }
    if (status === 'cancelled') {
      return appointments.filter(a => a.status === 'cancelado');
    }
    return appointments;
  };

  const AppointmentCard: React.FC<{ appointment: Appointment; showCancel?: boolean }> = ({ 
    appointment, 
    showCancel = false 
  }) => (
    <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 rounded-xl p-5 hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-md transition-all group">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            {getStatusBadge(appointment.status)}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 capitalize">
              {formatDate(appointment.appointment_datetime)}
            </span>
          </div>
          <h3 className="font-extrabold text-slate-800 dark:text-white text-lg mb-3">{appointment.service_name}</h3>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 w-fit px-4 py-2 rounded-lg">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-500" />
              {formatTime(appointment.appointment_datetime)}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-500" />
              {appointment.barber_name} {appointment.barber_lastname}
            </span>
            <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-500 font-bold">
              <Scissors className="w-4 h-4" />
              ${Number(appointment.price || 0).toFixed(2)}
            </span>
          </div>
        </div>
        {showCancel && (
          <Button
            variant="outline"
            size="sm"
            className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300 dark:hover:border-red-800 rounded-lg transition-colors mt-2 sm:mt-0"
            onClick={() => {
              setSelectedAppointment(appointment);
              setCancelDialogOpen(true);
            }}
          >
            Cancelar Cita
          </Button>
        )}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Mis Citas</h1>
          <p className="text-slate-500 dark:text-slate-400">Gestiona tu historial y próximas visitas</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="rounded-xl dark:bg-red-900/20 dark:border-red-900/50">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-900/50 rounded-xl">
          <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <AlertDescription className="text-emerald-800 dark:text-emerald-300 font-medium">{success}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full sm:w-[400px] grid-cols-3 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <TabsTrigger value="active" className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-white transition-all">Activas</TabsTrigger>
          <TabsTrigger value="completed" className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-white transition-all">Completadas</TabsTrigger>
          <TabsTrigger value="cancelled" className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-white transition-all">Canceladas</TabsTrigger>
        </TabsList>

        {/* Tab Activas */}
        <TabsContent value="active" className="mt-6">
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
            <CardContent className="p-6">
              {filterAppointments('active').length === 0 ? (
                <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">No tienes citas activas</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filterAppointments('active').map((appointment) => (
                    <AppointmentCard 
                      key={appointment.id} 
                      appointment={appointment} 
                      showCancel={true}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Completadas */}
        <TabsContent value="completed" className="mt-6">
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
            <CardContent className="p-6">
              {filterAppointments('completed').length === 0 ? (
                <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  <CheckCircle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">No tienes citas completadas</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filterAppointments('completed').map((appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Canceladas */}
        <TabsContent value="cancelled" className="mt-6">
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
            <CardContent className="p-6">
              {filterAppointments('cancelled').length === 0 ? (
                <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  <XCircle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">No tienes citas canceladas</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filterAppointments('cancelled').map((appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className="dark:bg-[#0F172A] dark:border-slate-800 sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl dark:text-white">Cancelar Cita</DialogTitle>
            <DialogDescription className="dark:text-slate-400 pt-2">
              ¿Estás seguro de que deseas cancelar esta cita? Esta acción no se puede deshacer y perderás tu espacio reservado.
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-xl p-4 my-2">
              <p className="font-bold text-slate-800 dark:text-white mb-1">{selectedAppointment.service_name}</p>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 capitalize">
                {formatDate(selectedAppointment.appointment_datetime)} a las{' '}
                <span className="text-amber-600 dark:text-amber-500 font-bold">{formatTime(selectedAppointment.appointment_datetime)}</span>
              </p>
            </div>
          )}
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)} className="rounded-xl dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors">
              No, mantener cita
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isCancelling}
              className="rounded-xl shadow-md bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 transition-colors"
            >
              {isCancelling ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Cancelando...
                </>
              ) : (
                'Sí, cancelar cita'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyAppointments;