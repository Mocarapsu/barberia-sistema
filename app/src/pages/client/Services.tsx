// ==========================================
// SERVICIOS - CLIENTE (MODO OSCURO PREMIUM)
// ==========================================
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { appointmentService } from '@/services/api';
import type { Service } from '@/types';
import { Clock, Scissors, ArrowRight, Loader2 } from 'lucide-react';

const Services: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await appointmentService.getServices();
        setServices(res.data);
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="text-center sm:text-left">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Nuestros Servicios</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-lg">
          Descubre todo lo que ofrecemos para cuidar y elevar tu estilo
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <Card key={service.id} className="group bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-3xl hover:shadow-xl dark:hover:shadow-amber-500/5 transition-all duration-300 overflow-hidden flex flex-col h-full">
            <CardContent className="p-0 flex flex-col h-full">
              {/* Card Header (Gradient) */}
              <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
                <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 shadow-inner relative z-10">
                  <Scissors className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight relative z-10">{service.name}</h3>
                <p className="text-4xl font-extrabold mt-2 drop-shadow-sm relative z-10">
                  ${Number(service.price || 0).toFixed(2)}
                </p>
              </div>

              {/* Card Body */}
              <div className="p-8 flex flex-col flex-grow bg-white dark:bg-[#0F172A]">
                <p className="text-slate-600 dark:text-slate-400 mb-6 flex-grow font-medium leading-relaxed">
                  {service.description}
                </p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400 mb-8 bg-slate-50 dark:bg-slate-800/50 w-fit px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>{service.duration_minutes} minutos</span>
                </div>
                <Link to="/client/book" className="mt-auto block">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white shadow-lg shadow-slate-900/20 dark:shadow-amber-500/20 rounded-xl py-6 text-base font-bold transition-all group-hover:scale-[1.02]">
                    Agendar Ahora
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Info Section */}
      <Card className="bg-slate-900 dark:bg-slate-900/40 text-white border-none dark:border-solid dark:border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl mt-12 transition-colors">
        <CardContent className="p-8 lg:p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/20">
                <Scissors className="w-10 h-10 text-amber-400" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-white">Profesionales Expertos</h3>
              <p className="text-slate-400 font-medium leading-relaxed">
                Nuestros barberos están certificados y tienen años de experiencia creando estilos únicos.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/20">
                <Clock className="w-10 h-10 text-amber-400" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-white">Puntualidad</h3>
              <p className="text-slate-400 font-medium leading-relaxed">
                Valoramos tu tiempo. Tu cita comenzará exactamente a la hora que la programaste.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/20">
                <svg className="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="font-bold text-xl mb-3 text-white">Satisfacción Total</h3>
              <p className="text-slate-400 font-medium leading-relaxed">
                Si no estás 100% satisfecho con tu corte, trabajaremos hasta lograr el resultado deseado.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Services;