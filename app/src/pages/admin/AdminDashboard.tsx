// ==========================================
// DASHBOARD DEL ADMIN (MODO OSCURO ACTIVO)
// ==========================================
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/api';
import type { GlobalStats, BarberFull, Client } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  User,
  Users,
  Scissors,
  DollarSign,
  Calendar,
  TrendingUp,
  UserPlus,
  Loader2,
  ArrowRight,
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [barbers, setBarbers] = useState<BarberFull[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, barbersRes, clientsRes] = await Promise.all([
          adminService.getGlobalStats(),
          adminService.getAllBarbers(),
          adminService.getAllClients(),
        ]);
        setStats(statsRes.data);
        setBarbers(barbersRes.data.barbers.slice(0, 5));
        setClients(clientsRes.data.clients.slice(0, 5));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  const barberChartData = stats?.barberPerformance.map((b) => ({
    name: `${b.first_name} ${b.last_name}`,
    citas: b.total_appointments,
    ingresos: b.total_revenue,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Panel de Administración</h1>
          <p className="text-slate-500 dark:text-slate-400">Gestión general de la barbería</p>
        </div>
        <Link to="/admin/barbers">
          <Button className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all">
            <UserPlus className="w-4 h-4 mr-2" />
            Nuevo Barbero
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Citas</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats?.totalAppointments || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center border border-blue-100 dark:border-blue-800/30">
                <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Ingresos Totales</p>
                <p className="text-3xl font-bold text-amber-600 dark:text-amber-500 mt-1">
                  ${Number(stats?.totalRevenue || 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center border border-amber-100 dark:border-amber-800/30">
                <DollarSign className="w-6 h-6 text-amber-600 dark:text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Barberos</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{barbers.length}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center border border-emerald-100 dark:border-emerald-800/30">
                <Scissors className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Clientes</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{clients.length}</p>
              </div>
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center border border-indigo-100 dark:border-indigo-800/30">
                <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Barber Performance */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
              <TrendingUp className="w-5 h-5 text-amber-500" />
              Rendimiento por Barbero
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barberChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="ingresos" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Popular Services */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
              <Scissors className="w-5 h-5 text-amber-500" />
              Servicios Más Populares
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.popularServices.map((service, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">{service.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{service.count} citas completadas</p>
                  </div>
                  <p className="font-bold text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-lg">
                    ${Number(service.revenue || 0).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Barbers & Clients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Barbers */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg dark:text-white">Barberos Recientes</CardTitle>
            <Link to="/admin/barbers">
              <Button variant="ghost" size="sm" className="text-amber-600 dark:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg">
                Ver todos <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {barbers.map((barber) => (
                <div key={barber.id} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      <Users className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white">
                        {barber.first_name} {barber.last_name}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{barber.specialty}</p>
                    </div>
                  </div>
                  <Badge className={barber.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}>
                    {barber.is_active ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Clients */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg dark:text-white">Clientes Recientes</CardTitle>
            <Link to="/admin/clients">
              <Button variant="ghost" size="sm" className="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg">
                Ver todos <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {clients.map((client) => (
                <div key={client.id} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      <User className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white">
                        {client.first_name} {client.last_name}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">@{client.username}</p>
                    </div>
                  </div>
                  <Badge className={client.is_email_verified ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'}>
                    {client.is_email_verified ? 'Verificado' : 'Pendiente'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;