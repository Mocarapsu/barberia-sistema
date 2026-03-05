// ==========================================
// DASHBOARD DEL CLIENTE (MODO OSCURO PREMIUM)
// ==========================================
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { appointmentService } from '@/services/api';
import type { Appointment, Service } from '@/types';
import {
  Calendar,
  Clock,
  Scissors,
  ChevronRight,
  Star,
  MapPin,
  Phone,
} from 'lucide-react';

const ClientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appointmentsRes, servicesRes] = await Promise.all([
          appointmentService.getMyAppointments({ limit: 3 }),
          appointmentService.getServices(),
        ]);
        setUpcomingAppointments(appointmentsRes.data.appointments || []);
        setServices(servicesRes.data.slice(0, 4) || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50',
      pagado_pendiente: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50',
      completado: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50',
      cancelado: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50',
    };
    const labels: Record<string, string> = {
      pendiente: 'Pendiente',
      pagado_pendiente: 'Pagado',
      completado: 'Completado',
      cancelado: 'Cancelado',
    };
    return (
      <Badge variant="outline" className={styles[status] || 'bg-slate-100 dark:bg-slate-800 dark:text-slate-300'}>
        {labels[status] || status}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-MX', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-3xl p-6 lg:p-8 text-white shadow-lg shadow-amber-500/20 transition-all">
        <h1 className="text-2xl lg:text-3xl font-extrabold mb-2 tracking-tight">
          ¡Hola, {user?.firstName}! 👋
        </h1>
        <p className="text-amber-50 font-medium">
          Bienvenido a BarberShop. ¿Listo para tu próximo corte?
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/client/book">
            <Button className="bg-white text-amber-600 hover:bg-amber-50 shadow-sm rounded-xl font-bold transition-colors">
              <Calendar className="w-4 h-4 mr-2" />
              Agendar Cita
            </Button>
          </Link>
          <Link to="/client/appointments">
            <Button variant="outline" className="border-white/40 text-white hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm">
              Ver Mis Citas
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center border border-amber-100 dark:border-amber-800/30">
                <Calendar className="w-6 h-6 text-amber-600 dark:text-amber-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Próxima Cita</p>
                <p className="text-lg font-bold text-slate-800 dark:text-white capitalize">
                  {upcomingAppointments.length > 0
                    ? formatDate(upcomingAppointments[0].appointment_datetime).split(',')[0]
                    : 'Sin citas'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center border border-blue-100 dark:border-blue-800/30">
                <Scissors className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Servicios Disponibles</p>
                <p className="text-lg font-bold text-slate-800 dark:text-white">{services.length}+</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center border border-emerald-100 dark:border-emerald-800/30">
                <Star className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Barberos Expertos</p>
                <p className="text-lg font-bold text-slate-800 dark:text-white">5+ Profesionales</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg dark:text-white">Próximas Citas</CardTitle>
            <Link to="/client/appointments">
              <Button variant="ghost" size="sm" className="text-amber-600 dark:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg">
                Ver todas <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 dark:text-slate-400 font-medium">No tienes citas programadas</p>
                <Link to="/client/book">
                  <Button className="mt-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all">
                    Agendar tu primera cita
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 border border-transparent dark:border-slate-700/50 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center shadow-sm">
                        <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white">{appointment.service_name}</p>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 capitalize">
                          {formatDate(appointment.appointment_datetime)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {formatTime(appointment.appointment_datetime)} · {appointment.barber_name} {appointment.barber_lastname}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(appointment.status)}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Popular Services */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg dark:text-white">Servicios Populares</CardTitle>
            <Link to="/client/services">
              <Button variant="ghost" size="sm" className="text-amber-600 dark:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg">
                Ver todos <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="p-4 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700/80 rounded-xl hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-md dark:hover:bg-slate-800/30 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 transition-colors">
                       <Scissors className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                    </div>
                    <span className="text-lg font-extrabold text-amber-600 dark:text-amber-500">
                      ${Number(service.price).toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-white mb-1">{service.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{service.description}</p>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/50 w-fit px-2 py-1 rounded-md">
                    <Clock className="w-3.5 h-3.5" />
                    {service.duration_minutes} min
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contact Info */}
      <Card className="bg-slate-900 dark:bg-slate-900/40 text-white border-none dark:border-solid dark:border border-slate-800 rounded-3xl overflow-hidden shadow-xl transition-colors">
        <CardContent className="p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold mb-1 text-white">¿Necesitas ayuda?</h3>
              <p className="text-slate-400 font-medium">Contáctanos para cualquier consulta o cambio en tu cita</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl transition-colors cursor-pointer border border-white/5">
                <Phone className="w-5 h-5 text-amber-400" />
                <span className="font-medium text-slate-200">555-123-4567</span>
              </div>
              <div className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl transition-colors cursor-pointer border border-white/5">
                <MapPin className="w-5 h-5 text-amber-400" />
                <span className="font-medium text-slate-200">Calle Principal #123</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientDashboard;