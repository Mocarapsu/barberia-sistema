// ==========================================
// ESTADÍSTICAS DEL BARBERO - DISEÑO PREMIUM
// =========================================={}
import { Badge } from '@/components/ui/badge';
import React, { useEffect, useState } from 'react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { barberService } from '@/services/api';
import type { BarberStats as BarberStatsType } from '@/types';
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
  TrendingDown,
  Users,
  DollarSign,
  Percent,
  Wallet,
  Calendar,
  Loader2,
  Trophy
} from 'lucide-react';

const BarberStatsPage: React.FC = () => {
  const [stats, setStats] = useState<BarberStatsType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'custom'>('week');
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const res = await barberService.getStats(startDate, endDate);
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [startDate, endDate]);

  const setPresetRange = (preset: 'week' | 'month') => {
    setDateRange(preset);
    if (preset === 'week') {
      const today = new Date();
      setStartDate(format(subDays(today, 7), 'yyyy-MM-dd'));
      setEndDate(format(today, 'yyyy-MM-dd'));
    } else if (preset === 'month') {
      const today = new Date();
      setStartDate(format(startOfMonth(today), 'yyyy-MM-dd'));
      setEndDate(format(endOfMonth(today), 'yyyy-MM-dd'));
    }
  };

  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const chartData = stats?.appointmentsByDay.map((d) => ({
    name: dayNames[d.day_of_week - 1] || dayNames[6],
    citas: d.count,
  })) || [];

  const serviceColors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6'];
  const pieData = stats?.topServices.map((s, i) => ({
    name: s.name,
    value: s.count,
    color: serviceColors[i % serviceColors.length],
  })) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto transition-all duration-300">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Mis Estadísticas</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Análisis profundo de tu rendimiento laboral</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <Button
            variant={dateRange === 'week' ? 'default' : 'ghost'}
            onClick={() => setPresetRange('week')}
            className={`rounded-lg font-bold ${dateRange === 'week' ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md' : 'dark:text-slate-300'}`}
          >
            Últimos 7 días
          </Button>
          <Button
            variant={dateRange === 'month' ? 'default' : 'ghost'}
            onClick={() => setPresetRange('month')}
            className={`rounded-lg font-bold ${dateRange === 'month' ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md' : 'dark:text-slate-300'}`}
          >
            Este Mes
          </Button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Clientes</p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{stats?.totalClients || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center border border-blue-100 dark:border-blue-800/30">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Ganancias Totales</p>
                <p className="text-3xl font-black text-amber-600 dark:text-amber-500 mt-1">
                  ${Number(stats?.totalEarnings || 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center border border-amber-100 dark:border-amber-800/30">
                <DollarSign className="w-6 h-6 text-amber-600 dark:text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-rose-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Comisión ({stats?.commissionRate}%)</p>
                <p className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-1">
                  ${Number(stats?.commissionAmount || 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-rose-50 dark:bg-rose-900/20 rounded-xl flex items-center justify-center border border-rose-100 dark:border-rose-800/30">
                <Percent className="w-6 h-6 text-rose-600 dark:text-rose-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors border-l-4 border-l-emerald-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Utilidad Neta</p>
                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  ${Number(stats?.netEarnings || 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center border border-emerald-100 dark:border-emerald-800/30">
                <Wallet className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            {stats?.comparison && (
              <div className={`flex items-center gap-1 mt-3 px-2 py-1 rounded-lg w-fit text-xs font-bold transition-all ${
                stats.comparison.trend === 'up' 
                ? 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' 
                : 'bg-rose-100/50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400'
              }`}>
                {stats.comparison.trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                <span>{stats.comparison.change > 0 ? '+' : ''}{stats.comparison.change}% vs período anterior</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors overflow-hidden">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-lg font-bold flex items-center gap-2 dark:text-white">
              <Calendar className="w-5 h-5 text-amber-500" />
              Flujo de Citas por Día
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="citas" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-lg font-bold flex items-center gap-2 dark:text-white">
              <Trophy className="w-5 h-5 text-amber-500" />
              Servicios Más Realizados
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-4">
              {pieData.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Services Detailed Table */}
      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors overflow-hidden">
        <CardHeader className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-lg font-bold dark:text-white">Rendimiento por Servicio</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left py-4 px-6 font-bold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-widest">Servicio</th>
                  <th className="text-center py-4 px-6 font-bold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-widest">Citas</th>
                  <th className="text-right py-4 px-6 font-bold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-widest">Ingresos Generados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats?.topServices.map((service, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-800 dark:text-white">{service.name}</td>
                    <td className="text-center py-4 px-6">
                      <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800 dark:text-slate-300 rounded-lg">
                        {service.count} realizaciones
                      </Badge>
                    </td>
                    <td className="text-right py-4 px-6 font-black text-amber-600 dark:text-amber-500">
                      ${Number(service.revenue || 0).toFixed(2)}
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

export default BarberStatsPage;