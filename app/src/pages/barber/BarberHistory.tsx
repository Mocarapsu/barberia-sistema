// ==========================================
// HISTORIAL DEL BARBERO (COMPLETO + PDF PRO)
// ==========================================
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import React, { useEffect, useState, useRef } from 'react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { barberService } from '@/services/api';
import type { WorkHistory, DailySummary } from '@/types';
import {
  Calendar,
  Clock,
  User,
  Printer,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  FileText,
  Settings2,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const BarberHistory: React.FC = () => {
  const [history, setHistory] = useState<WorkHistory | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [currentPage, setCurrentPage] = useState(1);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  
  const printRef = useRef<HTMLDivElement>(null);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await barberService.getWorkHistory({
        startDate,
        endDate,
        page: currentPage,
        limit: 10,
      });
      setHistory(res.data);
    } catch (error) {
      console.error('Error fetching history:', error);
      toast.error('Error al cargar el historial');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [currentPage]);

  // Manejador para el botón de buscar
  const handleSearch = () => {
    setCurrentPage(1);
    fetchHistory();
  };

  // Cargar resumen diario para el modal
  const handlePrintDaily = async (date: string) => {
    setIsLoadingSummary(true);
    setPrintDialogOpen(true);
    try {
      const res = await barberService.getDailySummary(date);
      setDailySummary(res.data);
    } catch (error) {
      console.error('Error fetching daily summary:', error);
      toast.error('Error al cargar el resumen');
      setPrintDialogOpen(false);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  // Generar reporte personalizado basado en el filtro de los inputs
  const handleCustomReport = async () => {
    setIsLoadingSummary(true);
    setPrintDialogOpen(true);
    try {
      const res = await barberService.getWorkHistory({
        startDate,
        endDate,
        limit: 100, // Traer más datos para el reporte
      });
      
      // Adaptamos la data para que el modal y el PDF lo lean igual
    const customData: DailySummary = {
        date: `Del ${startDate} al ${endDate}`,
        // Aquí estaba el error, el objeto de la derecha del || estaba incompleto
        barber: dailySummary?.barber || { 
          first_name: 'Reporte', 
          last_name: 'Personalizado',
          commission_rate: 50  // <--- AGREGA ESTO AQUÍ TAMBIÉN
        },
        summary: {
          totalAppointments: res.data.summary.total_appointments,
          completed: res.data.summary.completed,
          pending: 0,
          cancelled: res.data.summary.cancelled,
          totalRevenue: res.data.summary.total_revenue,
          // Revisa que en 'summary' uses el nombre exacto que te pida tu interfaz (commissionRate o commission_rate)
          commissionRate: 50, 
          commissionAmount: res.data.summary.total_revenue * 0.5,
          netEarnings: res.data.summary.total_revenue * 0.5
        },
        appointments: res.data.history
      };
      setDailySummary(customData);
    } catch (error) {
      toast.error('Error al generar el reporte personalizado');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  // FUNCIÓN CORREGIDA: Sin recortes de PDF
  const handleGeneratePDF = async () => {
    if (!printRef.current) return;
    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
        windowWidth: printRef.current.scrollWidth,
        windowHeight: printRef.current.scrollHeight
      });

      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = 80; // Estándar ticket térmico
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Ticket_BarberShop_${dailySummary?.date.replace(/ /g, '_')}.pdf`);
      toast.success('PDF generado correctamente');
    } catch (error) {
      toast.error('Error al crear el archivo PDF');
    } finally {
      setIsGeneratingPDF(false);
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
      pendiente: 'Pendiente', pagado_pendiente: 'Pagado', completado: 'Completado', cancelado: 'Cancelado',
    };
    return (
      <Badge variant="outline" className={`${styles[status]} font-semibold`}>
        {labels[status] || status}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => format(new Date(dateStr), "d 'de' MMMM, yyyy", { locale: es });
  const formatTime = (dateStr: string) => format(new Date(dateStr), 'h:mm a', { locale: es });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Historial de Trabajo</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Gestiona tus reportes y ganancias</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-xl border-slate-200 dark:border-slate-700 dark:text-white shadow-sm"
            onClick={() => handlePrintDaily(format(new Date(), 'yyyy-MM-dd'))}
          >
            <Printer className="w-4 h-4 mr-2 text-amber-500" />
            Ticket de Hoy
          </Button>
          <Button
            className="bg-amber-500 hover:bg-amber-600 rounded-xl text-white font-bold shadow-lg shadow-amber-500/20"
            onClick={handleCustomReport}
          >
            <Settings2 className="w-4 h-4 mr-2" />
            Reporte Personalizado
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors">
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-2 mb-4">
            <Button variant="ghost" size="sm" className="text-xs dark:text-slate-400" onClick={() => { setStartDate(format(subDays(new Date(), 3), 'yyyy-MM-dd')); setEndDate(format(new Date(), 'yyyy-MM-dd')); }}>3 días</Button>
            <Button variant="ghost" size="sm" className="text-xs dark:text-slate-400" onClick={() => { setStartDate(format(subDays(new Date(), 7), 'yyyy-MM-dd')); setEndDate(format(new Date(), 'yyyy-MM-dd')); }}>7 días</Button>
            <Button variant="ghost" size="sm" className="text-xs dark:text-slate-400" onClick={() => { setStartDate(format(startOfMonth(new Date()), 'yyyy-MM-dd')); setEndDate(format(endOfMonth(new Date()), 'yyyy-MM-dd')); }}>Este mes</Button>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Desde</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </div>
            <div className="flex-1 w-full space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Hasta</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </div>
            <Button onClick={handleSearch} className="bg-slate-900 dark:bg-amber-600 text-white rounded-xl px-8 shadow-md">
              <Search className="w-4 h-4 mr-2" />
              Buscar Citas
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {history?.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors">
            <CardContent className="p-5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Citas Totales</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{history.summary.total_appointments}</p>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm border-l-4 border-l-emerald-500">
            <CardContent className="p-5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Completadas</p>
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{history.summary.completed}</p>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm border-l-4 border-l-red-500">
            <CardContent className="p-5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Canceladas</p>
              <p className="text-3xl font-black text-red-600 dark:text-red-400 mt-1">{history.summary.cancelled}</p>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm border-l-4 border-l-amber-500">
            <CardContent className="p-5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Ingresos</p>
              <p className="text-3xl font-black text-amber-600 dark:text-amber-500 mt-1">
                ${Number(history.summary.total_revenue || 0).toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* History List */}
      <Card className="bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/60">
          <CardTitle className="text-lg font-bold flex items-center gap-2 dark:text-white">
            <Clock className="w-5 h-5 text-amber-500" />
            Registro Detallado
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
            </div>
          ) : history?.history.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No hay citas en este período</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history?.history.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl gap-4 hover:border-amber-400/50 transition-all group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
                      <Calendar className="w-6 h-6 text-amber-500" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-bold text-slate-800 dark:text-white">
                          {formatDate(appointment.appointment_datetime)}
                        </span>
                        {getStatusBadge(appointment.status)}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 font-semibold mb-1">{appointment.service_name}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatTime(appointment.appointment_datetime)}</span>
                        <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-blue-500" />{appointment.client_name}</span>
                        <span className="flex items-center gap-1 font-bold text-amber-600">${Number(appointment.price || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-slate-200 dark:border-slate-700 dark:text-white"
                    onClick={() => handlePrintDaily(appointment.appointment_datetime.split('T')[0])}
                  >
                    <Printer className="w-4 h-4 mr-2 text-amber-500" />
                    Ver Ticket
                  </Button>
                </div>
              ))}

              {/* Pagination */}
              {history && history.pagination.totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-8 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="outline" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="rounded-xl dark:text-white">
                    <ChevronLeft className="w-4 h-4 mr-2" /> Anterior
                  </Button>
                  <span className="text-sm font-bold dark:text-slate-400">Página {currentPage} de {history.pagination.totalPages}</span>
                  <Button variant="outline" onClick={() => setCurrentPage(p => Math.min(history.pagination.totalPages, p + 1))} disabled={currentPage === history.pagination.totalPages} className="rounded-xl dark:text-white">
                    Siguiente <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Impresión */}
      <Dialog open={printDialogOpen} onOpenChange={setPrintDialogOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 rounded-3xl">
          <DialogHeader><DialogTitle className="dark:text-white">Ticket para PDF</DialogTitle></DialogHeader>
          {isLoadingSummary ? (
            <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-amber-500" /></div>
          ) : dailySummary && (
            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-sm font-bold dark:text-white">Resumen Generado:</p>
                <p className="text-xs text-slate-500 mb-2">{dailySummary.date}</p>
                <div className="flex justify-between items-end border-t border-slate-200 dark:border-slate-700 pt-3">
                   <div><p className="text-xs text-slate-500">Completadas: {dailySummary.summary.completed}</p></div>
                   <div><p className="text-xl font-black text-emerald-600">${Number(dailySummary.summary.netEarnings).toFixed(2)}</p></div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setPrintDialogOpen(false)} className="flex-1 dark:text-white">Cancelar</Button>
                <Button className="flex-1 bg-amber-500 hover:bg-amber-600 font-bold" onClick={handleGeneratePDF} disabled={isGeneratingPDF}>
                  {isGeneratingPDF ? <Loader2 className="animate-spin w-4 h-4" /> : <Printer className="w-4 h-4 mr-2" />}
                  Descargar PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ========================================================== */}
      {/* TICKET OCULTO PARA EL PDF (DISEÑO LARGO CORREGIDO)         */}
      {/* ========================================================== */}
      <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
        <div ref={printRef} className="bg-white p-8" style={{ width: '380px', color: '#000', fontFamily: 'monospace' }}>
          <div className="text-center border-b-2 border-dashed border-gray-400 pb-4 mb-4">
            <h1 className="text-2xl font-black uppercase">✂️ BarberShop Pro ✂️</h1>
            <p className="text-sm font-bold mt-2">REPORTE: {dailySummary?.date}</p>
          </div>
          
          <table className="w-full text-[11px] mb-4">
            <thead>
              <tr className="border-b border-gray-300 text-left">
                <th className="py-2">HORA/DÍA</th>
                <th className="py-2">CLIENTE</th>
                <th className="py-2 text-right">$$</th>
              </tr>
            </thead>
            <tbody>
              {dailySummary?.appointments.map((apt, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-2">{format(new Date(apt.appointment_datetime), 'dd/MM HH:mm')}</td>
<td className="py-2 uppercase">{(apt.client_name || 'Cliente').substring(0, 12)}</td>                  <td className="py-2 text-right font-bold">${Number(apt.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t-2 border-dashed border-gray-400 pt-4 space-y-2 text-sm font-bold">
            <div className="flex justify-between"><span>SUBTOTAL:</span><span>${Number(dailySummary?.summary.totalRevenue || 0).toFixed(2)}</span></div>
            <div className="flex justify-between text-red-600"><span>COMISIÓN ({dailySummary?.summary.commissionRate}%):</span><span>-${Number(dailySummary?.summary.commissionAmount || 0).toFixed(2)}</span></div>
            <div className="flex justify-between text-xl font-black border-t-2 border-black pt-2 mt-2 bg-gray-50 p-2">
              <span>NETO TOTAL:</span>
              <span className="text-emerald-700">${Number(dailySummary?.summary.netEarnings || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="text-center mt-10 opacity-50 text-[9px] border-t border-dotted pt-4">
            <p>GRACIAS POR USAR BARBERSHOP PRO</p>
            <p>{format(new Date(), "dd/MM/yyyy HH:mm")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BarberHistory;