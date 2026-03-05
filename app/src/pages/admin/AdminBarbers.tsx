// ==========================================
// GESTIÓN DE BARBEROS - ADMIN
// ==========================================
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/api';
import type { BarberFull } from '@/types';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  User,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

const AdminBarbers: React.FC = () => {
  const [barbers, setBarbers] = useState<BarberFull[]>([]);
  const [filteredBarbers, setFilteredBarbers] = useState<BarberFull[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBarber, setSelectedBarber] = useState<BarberFull | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    phone: '',
    specialty: 'Barbero General',
    commissionRate: 50,
  });

  const fetchBarbers = async () => {
    try {
      const res = await adminService.getAllBarbers();
      setBarbers(res.data.barbers);
      setFilteredBarbers(res.data.barbers);
    } catch (error) {
      console.error('Error fetching barbers:', error);
      toast.error('Error al cargar barberos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBarbers();
  }, []);

  useEffect(() => {
    const filtered = barbers.filter(
      (b) =>
        b.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredBarbers(filtered);
  }, [searchTerm, barbers]);

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      await adminService.createBarber(formData);
      toast.success('Barbero creado exitosamente');
      setCreateDialogOpen(false);
      fetchBarbers();
      resetForm();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al crear barbero');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedBarber) return;
    setIsSubmitting(true);
    try {
      await adminService.updateBarber(selectedBarber.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        specialty: formData.specialty,
        commissionRate: formData.commissionRate,
      });
      toast.success('Barbero actualizado exitosamente');
      setEditDialogOpen(false);
      fetchBarbers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al actualizar barbero');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedBarber) return;
    setIsSubmitting(true);
    try {
      await adminService.deleteBarber(selectedBarber.id);
      toast.success('Barbero eliminado exitosamente');
      setDeleteDialogOpen(false);
      fetchBarbers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al eliminar barbero');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      phone: '',
      specialty: 'Barbero General',
      commissionRate: 50,
    });
  };

  const openEditDialog = (barber: BarberFull) => {
    setSelectedBarber(barber);
    setFormData({
      firstName: barber.first_name,
      lastName: barber.last_name,
      username: barber.username,
      email: barber.email,
      password: '',
      phone: barber.phone || '',
      specialty: barber.specialty,
      commissionRate: barber.commission_rate,
    });
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (barber: BarberFull) => {
    setSelectedBarber(barber);
    setDeleteDialogOpen(true);
  };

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
          <h1 className="text-2xl font-bold text-slate-800">Gestión de Barberos</h1>
          <p className="text-slate-500">Administra el equipo de barberos</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} className="bg-amber-500 hover:bg-amber-600">
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Barbero
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Buscar barbero por nombre, usuario o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Barbers List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            Lista de Barberos ({filteredBarbers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredBarbers.map((barber) => (
              <div
                key={barber.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between p-4 bg-slate-50 rounded-lg gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-slate-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-800">
                        {barber.first_name} {barber.last_name}
                      </p>
                      <Badge className={barber.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {barber.is_active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">@{barber.username}</p>
                    <p className="text-sm text-slate-500">{barber.email}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                      <span className="text-slate-600">{barber.specialty}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-600">Comisión: {barber.commission_rate}%</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-600">Clientes: {barber.total_clients}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-amber-600 font-medium">
                        {Number(barber.total_earnings || 0).toFixed(2)}                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(barber)}
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => openDeleteDialog(barber)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Barbero</DialogTitle>
            <DialogDescription>
              Completa los datos para crear una cuenta de barbero
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nombre</Label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </div>
              <div>
                <Label>Apellido</Label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label>Usuario</Label>
              <Input
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <Label>Contraseña</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Especialidad</Label>
              <Input
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              />
            </div>
            <div>
              <Label>Comisión (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={formData.commissionRate}
                onChange={(e) => setFormData({ ...formData, commissionRate: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCreate}
              disabled={isSubmitting}
              className="bg-amber-500 hover:bg-amber-600"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creando...
                </>
              ) : (
                'Crear Barbero'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Barbero</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nombre</Label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </div>
              <div>
                <Label>Apellido</Label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Especialidad</Label>
              <Input
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              />
            </div>
            <div>
              <Label>Comisión (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={formData.commissionRate}
                onChange={(e) => setFormData({ ...formData, commissionRate: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={isSubmitting}
              className="bg-amber-500 hover:bg-amber-600"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar Cambios'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar Barbero?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El barbero {selectedBarber?.first_name} {selectedBarber?.last_name} será eliminado permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminBarbers;
