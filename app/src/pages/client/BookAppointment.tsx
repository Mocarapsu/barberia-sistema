// ==========================================
// AGENDAR CITA - CLIENTE (MODO OSCURO PREMIUM)
// ==========================================
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { appointmentService, paymentService } from '@/services/api';
import type { Service, Barber, CalendarDay } from '@/types';
import { format, isBefore, startOfToday } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Calendar,
  Clock,
  User,
  Scissors,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Banknote,
  Loader2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const BookAppointment: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [calendar, setCalendar] = useState<CalendarDay[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [, setAppointmentId] = useState('');

  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('efectivo');

  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, barbersRes] = await Promise.all([
          appointmentService.getServices(),
          appointmentService.getBarbers(),
        ]);
        setServices(servicesRes.data);
        setBarbers(barbersRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedBarber) {
      fetchCalendar();
    }
  }, [currentMonth, selectedBarber]);

  useEffect(() => {
    if (selectedDate && selectedService && selectedBarber) {
      fetchAvailability();
    }
  }, [selectedDate, selectedService, selectedBarber]);

  const fetchCalendar = async () => {
    if (!selectedBarber) return;
    try {
      const res = await appointmentService.getCalendar(
        currentMonth.getMonth() + 1,
        currentMonth.getFullYear(),
        selectedBarber
      );
      setCalendar(res.data.calendar);
    } catch (error) {
      console.error('Error fetching calendar:', error);
    }
  };

  const fetchAvailability = async () => {
    if (!selectedDate || !selectedService || !selectedBarber) return;
    try {
      const res = await appointmentService.getAvailability(
        selectedBarber,
        selectedDate,
        selectedService
      );
      setAvailableSlots(res.data.availableSlots || []);
    } catch (error) {
      console.error('Error fetching availability:', error);
    }
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) return;

    setIsLoading(true);
    setError('');

    try {
      const appointmentDateTime = `${selectedDate}T${selectedTime}`;
      const res = await appointmentService.bookAppointment({
        barberId: selectedBarber,
        serviceId: selectedService,
        appointmentDatetime: appointmentDateTime,
        paymentMethod,
      });

      setAppointmentId(res.data.appointmentId);

      if (paymentMethod === 'tarjeta') {
        const paymentRes = await paymentService.createPreference(res.data.appointmentId);
        window.location.href = paymentRes.data.init_point;
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al agendar la cita');
    } finally {
      setIsLoading(false);
    }
  };

  const getOccupancyColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50';
      case 'medium': return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50';
      case 'high': return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getOccupancyLabel = (level: string) => {
    switch (level) {
      case 'low': return 'Poco ocupado';
      case 'medium': return 'Moderado';
      case 'high': return 'Muy ocupado';
      default: return '';
    }
  };

  const selectedServiceData = services.find(s => s.id === selectedService);
  const selectedBarberData = barbers.find(b => b.id === selectedBarber);

  if (success) {
    return (
      <div className="max-w-md mx-auto">
        <Card className="text-center bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-xl rounded-3xl">
          <CardContent className="pt-10 pb-10">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <CheckCircle className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">¡Cita Agendada!</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6 font-medium">
              Tu cita ha sido reservada exitosamente. Te esperamos en la barbería.
            </p>
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 mb-8 text-left">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Servicio</p>
              <p className="font-bold text-slate-800 dark:text-white mb-3">{selectedServiceData?.name}</p>
              
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Fecha y Hora</p>
              <p className="font-bold text-slate-800 dark:text-white capitalize">
                {selectedDate && format(new Date(selectedDate), 'EEEE, d MMMM yyyy', { locale: es })}
              </p>
              <p className="font-bold text-amber-600 dark:text-amber-500 mb-3">{selectedTime}</p>
              
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Barbero</p>
              <p className="font-bold text-slate-800 dark:text-white">
                {selectedBarberData?.first_name} {selectedBarberData?.last_name}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={() => navigate('/client/appointments')} className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all">
                Ver Mis Citas
              </Button>
              <Button onClick={() => navigate('/client')} variant="outline" className="flex-1 rounded-xl border-slate-200 dark:border-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                Ir al Inicio
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-8 tracking-tight">Agendar Nueva Cita</h1>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8 max-w-2xl mx-auto">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm transition-colors duration-300 ${
                step >= s
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-amber-500/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
              }`}
            >
              {s}
            </div>
            {s < 4 && (
              <div
                className={`w-12 sm:w-20 md:w-32 h-1 mx-2 rounded-full transition-colors duration-300 ${
                  step > s ? 'bg-amber-500' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6 rounded-xl dark:bg-red-900/20 dark:border-red-900/50">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      {/* Step 1: Select Service */}
      {step === 1 && (
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-xl dark:text-white">
              <Scissors className="w-5 h-5 text-amber-500" />
              Selecciona un Servicio
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <RadioGroup
              value={selectedService?.toString()}
              onValueChange={(v) => setSelectedService(Number(v))}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {services.map((service) => (
                <div key={service.id}>
                  <RadioGroupItem
                    value={service.id.toString()}
                    id={`service-${service.id}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`service-${service.id}`}
                    className="flex flex-col p-5 border-2 border-slate-200 dark:border-slate-700/80 rounded-xl cursor-pointer hover:border-amber-400 dark:hover:border-amber-500/50 peer-data-[state=checked]:border-amber-500 dark:peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 dark:peer-data-[state=checked]:bg-amber-900/10 transition-all bg-white dark:bg-slate-800/30"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-slate-900 dark:text-white">{service.name}</span>
                      <span className="text-lg font-extrabold text-amber-600 dark:text-amber-500">${service.price}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{service.description}</p>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/50 w-fit px-2 py-1 rounded-md">
                      <Clock className="w-3.5 h-3.5" />
                      {service.duration_minutes} min
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="mt-8 flex justify-end">
              <Button
                onClick={() => setStep(2)}
                disabled={!selectedService}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all"
              >
                Continuar <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Select Barber */}
      {step === 2 && (
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-xl dark:text-white">
              <User className="w-5 h-5 text-amber-500" />
              Selecciona un Barbero
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <RadioGroup
              value={selectedBarber || ''}
              onValueChange={setSelectedBarber}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {barbers.map((barber) => (
                <div key={barber.id}>
                  <RadioGroupItem
                    value={barber.id}
                    id={`barber-${barber.id}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`barber-${barber.id}`}
                    className="flex items-center gap-4 p-4 border-2 border-slate-200 dark:border-slate-700/80 rounded-xl cursor-pointer hover:border-amber-400 dark:hover:border-amber-500/50 peer-data-[state=checked]:border-amber-500 dark:peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 dark:peer-data-[state=checked]:bg-amber-900/10 transition-all bg-white dark:bg-slate-800/30"
                  >
                    <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center">
                      <User className="w-7 h-7 text-slate-400 dark:text-slate-500" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {barber.first_name} {barber.last_name}
                      </p>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{barber.specialty}</p>
                      <div className="flex items-center gap-1 mt-1.5">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < Math.floor(barber.rating)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200 dark:text-slate-700'
                            }`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                          </svg>
                        ))}
                        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 ml-1">({barber.rating})</span>
                      </div>
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="mt-8 flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)} className="rounded-xl border-slate-200 dark:border-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <ChevronLeft className="w-4 h-4 mr-2" /> Atrás
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={!selectedBarber}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all"
              >
                Continuar <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Select Date & Time */}
      {step === 3 && (
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-xl dark:text-white">
              <Calendar className="w-5 h-5 text-amber-500" />
              Selecciona Fecha y Hora
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-100 dark:border-slate-700/50">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="hover:bg-white dark:hover:bg-slate-700 rounded-lg dark:text-slate-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <span className="font-bold text-slate-800 dark:text-white capitalize text-lg">
                {format(currentMonth, 'MMMM yyyy', { locale: es })}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="hover:bg-white dark:hover:bg-slate-700 rounded-lg dark:text-slate-300"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-8">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
                <div key={day} className="text-center text-xs font-bold text-slate-400 dark:text-slate-500 py-2 uppercase tracking-wider">
                  {day}
                </div>
              ))}
              {calendar.map((day) => {
                const isSelected = selectedDate === day.date;
                const isPast = isBefore(new Date(day.date), startOfToday());
                return (
                  <button
                    key={day.date}
                    onClick={() => !isPast && day.availableSlots > 0 && setSelectedDate(day.date)}
                    disabled={isPast || day.availableSlots === 0}
                    className={`
                      p-2 sm:p-3 rounded-xl text-center transition-all flex flex-col items-center justify-center min-h-[60px]
                      ${isSelected ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-transparent dark:text-slate-300'}
                      ${!isSelected && !isPast && day.availableSlots > 0 ? 'hover:bg-amber-50 dark:hover:bg-amber-900/20 border border-transparent hover:border-amber-200 dark:hover:border-amber-800/50' : ''}
                      ${isPast || day.availableSlots === 0 ? 'opacity-30 cursor-not-allowed bg-slate-50 dark:bg-slate-800/30' : ''}
                    `}
                  >
                    <span className={`text-sm sm:text-base font-bold ${isSelected ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                      {format(new Date(day.date), 'd')}
                    </span>
                    {day.availableSlots > 0 && !isSelected && (
                      <span className={`block text-[10px] sm:text-xs mt-1 px-1.5 py-0.5 rounded-md font-medium border ${getOccupancyColor(day.occupancyLevel)}`}>
                        {getOccupancyLabel(day.occupancyLevel)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 animate-fade-in">
                <Label className="mb-4 block text-base font-bold dark:text-white">Horarios Disponibles</Label>
                {availableSlots.length === 0 ? (
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 text-center border border-slate-100 dark:border-slate-700">
                    <Clock className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-500 dark:text-slate-400 font-medium">
                      No hay horarios disponibles para esta fecha
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {availableSlots.map((time) => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`
                          py-2.5 px-2 rounded-xl text-sm font-bold transition-all border
                          ${selectedTime === time
                            ? 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/20'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-400 dark:hover:border-amber-500/50 hover:bg-amber-50 dark:hover:bg-amber-900/10'
                          }
                        `}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)} className="rounded-xl border-slate-200 dark:border-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <ChevronLeft className="w-4 h-4 mr-2" /> Atrás
              </Button>
              <Button
                onClick={() => setStep(4)}
                disabled={!selectedDate || !selectedTime}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md rounded-xl transition-all"
              >
                Continuar <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Payment Method & Confirm */}
      {step === 4 && (
        <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl transition-colors">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-xl dark:text-white">
              <CreditCard className="w-5 h-5 text-amber-500" />
              Método de Pago y Confirmación
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Summary */}
            <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 mb-8">
              <h3 className="font-extrabold text-slate-800 dark:text-white mb-4 text-lg">Resumen de tu Cita</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Servicio:</span>
                  <span className="font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700">{selectedServiceData?.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Barbero:</span>
                  <span className="font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700">
                    {selectedBarberData?.first_name} {selectedBarberData?.last_name}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Fecha y Hora:</span>
                  <span className="font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700 capitalize text-right">
                    {selectedDate && format(new Date(selectedDate), 'MMM d, yyyy', { locale: es })} • {selectedTime}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-700 mt-2">
                  <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-xs">Total a pagar:</span>
                  <span className="font-extrabold text-2xl text-amber-600 dark:text-amber-500">${selectedServiceData?.price}</span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <Label className="mb-4 block text-base font-bold dark:text-white">Selecciona tu Método de Pago</Label>
            <RadioGroup
              value={paymentMethod}
              onValueChange={setPaymentMethod}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8"
            >
              <div>
                <RadioGroupItem
                  value="efectivo"
                  id="payment-cash"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="payment-cash"
                  className="flex items-center gap-4 p-5 border-2 border-slate-200 dark:border-slate-700/80 rounded-xl cursor-pointer hover:border-amber-400 dark:hover:border-amber-500/50 peer-data-[state=checked]:border-amber-500 dark:peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 dark:peer-data-[state=checked]:bg-amber-900/10 transition-all bg-white dark:bg-slate-800/30"
                >
                  <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2.5 rounded-lg">
                    <Banknote className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Pago en Sucursal</p>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Efectivo al terminar</p>
                  </div>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="tarjeta"
                  id="payment-card"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="payment-card"
                  className="flex items-center gap-4 p-5 border-2 border-slate-200 dark:border-slate-700/80 rounded-xl cursor-pointer hover:border-amber-400 dark:hover:border-amber-500/50 peer-data-[state=checked]:border-amber-500 dark:peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 dark:peer-data-[state=checked]:bg-amber-900/10 transition-all bg-white dark:bg-slate-800/30"
                >
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-2.5 rounded-lg">
                     <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Tarjeta/MercadoPago</p>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Pago en línea seguro</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" onClick={() => setStep(3)} className="rounded-xl border-slate-200 dark:border-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <ChevronLeft className="w-4 h-4 mr-2" /> Atrás
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading}
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg shadow-emerald-500/30 rounded-xl px-8 py-6 text-base font-bold transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  'Confirmar Cita'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BookAppointment;