// ==========================================
// HORARIO DEL BARBERO - DISEÑO PREMIUM
// ==========================================
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { barberService } from '@/services/api';
import type { Schedule } from '@/types';
import { Clock, Save, Loader2, Calendar, AlertCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface ScheduleForm {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isWorking: boolean;
}

const BarberSchedule: React.FC = () => {
  const [schedules, setSchedules] = useState<ScheduleForm[]>([
    { dayOfWeek: 1, startTime: '09:00', endTime: '19:00', isWorking: true },
    { dayOfWeek: 2, startTime: '09:00', endTime: '19:00', isWorking: true },
    { dayOfWeek: 3, startTime: '09:00', endTime: '19:00', isWorking: true },
    { dayOfWeek: 4, startTime: '09:00', endTime: '19:00', isWorking: true },
    { dayOfWeek: 5, startTime: '09:00', endTime: '19:00', isWorking: true },
    { dayOfWeek: 6, startTime: '09:00', endTime: '17:00', isWorking: true },
    { dayOfWeek: 0, startTime: '09:00', endTime: '17:00', isWorking: false },
  ]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await barberService.getMySchedule();
        if (res.data.schedules.length > 0) {
          const newSchedules = schedules.map((s) => {
            const found = res.data.schedules.find((sch: Schedule) => sch.dayOfWeek === s.dayOfWeek);
            return found
              ? { ...s, startTime: found.startTime, endTime: found.endTime, isWorking: true }
              : { ...s, isWorking: false };
          });
          setSchedules(newSchedules);
        }
      } catch (error) {
        console.error('Error fetching schedule:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  const handleToggleWorking = (index: number) => {
    const newSchedules = [...schedules];
    newSchedules[index].isWorking = !newSchedules[index].isWorking;
    setSchedules(newSchedules);
  };

  const handleTimeChange = (index: number, field: 'startTime' | 'endTime', value: string) => {
    const newSchedules = [...schedules];
    newSchedules[index][field] = value;
    setSchedules(newSchedules);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await barberService.updateSchedule(schedules);
      toast.success('Horario actualizado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al guardar el horario');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Cargando tus horarios...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Mi Horario de Trabajo</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Define tu disponibilidad para que los clientes agenden</p>
        </div>
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold rounded-xl px-6 py-5 shadow-lg shadow-amber-500/20 transition-all"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="w-5 h-5 mr-2" />
              Guardar Configuración
            </>
          )}
        </Button>
      </div>

      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm transition-colors overflow-hidden">
        <CardHeader className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800 py-6">
          <CardTitle className="text-lg font-bold flex items-center gap-2 dark:text-white uppercase tracking-wider text-sm">
            <Calendar className="w-5 h-5 text-amber-500" />
            Configuración por Día
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-3">
            {schedules.map((schedule, index) => (
              <div
                key={schedule.dayOfWeek}
                className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl border transition-all duration-300 ${
                  schedule.isWorking 
                    ? 'bg-white dark:bg-slate-900/50 border-amber-200 dark:border-amber-900/30 shadow-sm ring-1 ring-amber-50 dark:ring-transparent' 
                    : 'bg-slate-50/50 dark:bg-slate-900/20 border-slate-100 dark:border-slate-800/60 grayscale'
                }`}
              >
                {/* Selector de Día */}
                <div className="flex items-center gap-4 min-w-[160px]">
                  <Switch
                    checked={schedule.isWorking}
                    onCheckedChange={() => handleToggleWorking(index)}
                    className="data-[state=checked]:bg-amber-500"
                  />
                  <div className="flex flex-col">
                    <span className={`font-bold text-base transition-colors ${schedule.isWorking ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                      {dayNames[schedule.dayOfWeek]}
                    </span>
                    <span className={`text-xs font-medium ${schedule.isWorking ? 'text-amber-600 dark:text-amber-500' : 'text-slate-400'}`}>
                      {schedule.isWorking ? 'Día Laborable' : 'Descanso'}
                    </span>
                  </div>
                </div>

                {/* Configuración de Horas */}
                {schedule.isWorking ? (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 animate-in fade-in slide-in-from-left-2 duration-300">
                    <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
                      <Clock className="w-4 h-4 text-amber-500 ml-1" />
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={schedule.startTime}
                          onChange={(e) => handleTimeChange(index, 'startTime', e.target.value)}
                          className="w-[100px] h-9 bg-white dark:bg-slate-900 border-none font-bold text-center rounded-lg focus-visible:ring-amber-500"
                        />
                        <span className="text-slate-400 font-bold px-1">a</span>
                        <Input
                          type="time"
                          value={schedule.endTime}
                          onChange={(e) => handleTimeChange(index, 'endTime', e.target.value)}
                          className="w-[100px] h-9 bg-white dark:bg-slate-900 border-none font-bold text-center rounded-lg focus-visible:ring-amber-500"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span className="text-sm font-bold">
                        {parseInt(schedule.endTime.split(':')[0]) - parseInt(schedule.startTime.split(':')[0])} hrs totales
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center sm:justify-start px-4 text-slate-400 dark:text-slate-600 font-medium text-sm italic">
                    Cerrado - No se aceptarán citas este día
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alerta de Información */}
      <Card className="bg-slate-900 dark:bg-slate-900/40 text-white border-none rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
        <CardContent className="p-6 flex items-start gap-4">
          <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center flex-shrink-0 border border-amber-500/20">
            <AlertCircle className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">Impacto en Clientes</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Tus cambios se reflejan **instantáneamente** en la vista de los clientes. Si cambias un horario hoy, las citas disponibles se actualizarán para todos los usuarios que intenten agendar a partir de este momento.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BarberSchedule;