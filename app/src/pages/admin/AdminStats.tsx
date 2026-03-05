// ==========================================
// ESTADÍSTICAS GLOBALES - ADMIN (MODO OSCURO)
// ==========================================
import React, { useEffect, useState } from 'react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { adminService } from '@/services/api';
import type { GlobalStats } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  Scissors,
  Search,
  Loader2,
} from 'lucide-react';

const AdminStats: React.FC = () => {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getGlobalStats(startDate, endDate);
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statusColors: Record<string, string> = {
    pendiente: '#fbbf24',
    pagado_pendiente: '#3b82f6',
    completado: '#10b981',
    cancelado: '#ef4444',
  };

  const statusLabels: Record<string, string> = {
    pendiente: 'Pendiente',
    pagado_pendiente: 'Pagado',
    completado: 'Completado',
    cancelado: 'Cancelado',
  };

  const pieData = stats?.appointmentsByStatus.map((s) => ({
    name: statusLabels[s.status] || s.status,
    value: s.count,
    color: statusColors[s.status] || '#94a3b8',
  })) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Estadísticas Globales</h1>
          <p className="text-slate-500 dark:text-slate-400">Análisis completo del negocio</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <Label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 block">Desde</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-amber-500"
              />
            </div>
            <div className="flex-1 w-full">
              <Label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 block">Hasta</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-amber-500"
              />
            </div>
            <Button 
              onClick={fetchStats} 
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all w-full sm:w-auto"
            >
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </div>
        </CardContent>
      </Card>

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
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Servicios</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats?.popularServices.length || 0}</p>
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
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Barberos Activos</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats?.barberPerformance.length || 0}</p>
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
        {/* Appointments by Status */}
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
              <TrendingUp className="w-5 h-5 text-amber-500" />
              Citas por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend customizada para dark mode */}
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {pieData.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{item.name}</span>
                </div>
              ))}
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
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.popularServices || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-45} textAnchor="end" height={80} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barber Performance */}
      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors overflow-hidden">
        <CardHeader className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-800">
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <Users className="w-5 h-5 text-amber-500" />
            Rendimiento por Barbero (Detalle)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-4 px-6 font-semibold text-sm text-slate-500 dark:text-slate-400">Barbero</th>
                  <th className="text-center py-4 px-6 font-semibold text-sm text-slate-500 dark:text-slate-400">Citas</th>
                  <th className="text-right py-4 px-6 font-semibold text-sm text-slate-500 dark:text-slate-400">Ingresos</th>
                  <th className="text-right py-4 px-6 font-semibold text-sm text-slate-500 dark:text-slate-400">Comisión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/50">
                {stats?.barberPerformance.map((barber, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-4 px-6 font-medium text-slate-800 dark:text-white">
                      {barber.first_name} {barber.last_name}
                    </td>
                    <td className="text-center py-4 px-6 text-slate-600 dark:text-slate-300">
                      {barber.total_appointments}
                    </td>
                    <td className="text-right py-4 px-6 font-bold text-slate-800 dark:text-white">
                      ${Number(barber.total_revenue || 0).toFixed(2)}
                    </td>
                    <td className="text-right py-4 px-6 font-bold text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-900/10">
                      ${Number(barber.total_commission || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStats;