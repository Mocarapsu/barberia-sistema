// ==========================================
// LAYOUT PRINCIPAL (DISEÑO PREMIUM)
// ==========================================
import DarkModeButton from '@/components/DarkModeButton';
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Scissors, Calendar, User, LogOut, Menu, X, Home,
  BarChart3, Users, Clock, History, ScissorsIcon,
} from 'lucide-react';

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = (): NavItem[] => {
    if (!user) return [];
    switch (user.role) {
      case 'admin':
        return [
          { path: '/admin', label: 'Dashboard', icon: Home },
          { path: '/admin/barbers', label: 'Barberos', icon: Users },
          { path: '/admin/clients', label: 'Clientes', icon: User },
          { path: '/admin/stats', label: 'Estadísticas', icon: BarChart3 },
        ];
      case 'barbero':
        return [
          { path: '/barber', label: 'Mi Agenda', icon: Calendar },
          { path: '/barber/stats', label: 'Mis Estadísticas', icon: BarChart3 },
          { path: '/barber/history', label: 'Historial', icon: History },
          { path: '/barber/schedule', label: 'Mi Horario', icon: Clock },
        ];
      case 'cliente':
        return [
          { path: '/client', label: 'Inicio', icon: Home },
          { path: '/client/book', label: 'Agendar Cita', icon: Calendar },
          { path: '/client/appointments', label: 'Mis Citas', icon: Clock },
          { path: '/client/services', label: 'Servicios', icon: ScissorsIcon },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  const roleColors = {
    admin: 'from-red-500 to-rose-600',
    barbero: 'from-blue-500 to-indigo-600',
    cliente: 'from-amber-400 to-orange-500',
  };

  return (
    // Fondo general que cambia suavemente
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex font-sans">
      
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800/60 fixed h-full transition-colors duration-300 shadow-sm z-10">
        
        {/* Logo */}
        <div className="p-6">
          <Link to="/" className="flex items-center gap-4 group">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${roleColors[user?.role || 'cliente']} flex items-center justify-center shadow-lg shadow-current/20 group-hover:scale-105 transition-transform`}>
              <Scissors className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight dark:text-white">BarberShop</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">{user?.role}</p>
            </div>
          </Link>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-medium ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Perfil y Botones */}
        <div className="p-4 m-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
              <User className="w-5 h-5 text-slate-500 dark:text-slate-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate dark:text-white">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">@{user?.username}</p>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <DarkModeButton />
            <Button
              variant="outline"
              className="w-full flex items-center justify-center gap-2 border-slate-200 dark:border-slate-700 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400 dark:bg-transparent transition-colors rounded-xl"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </aside>

      {/* Header Mobile */}
      <header className="lg:hidden fixed top-0 left-0 right-0 bg-white/80 dark:bg-[#0F172A]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 z-50 transition-colors">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${roleColors[user?.role || 'cliente']} flex items-center justify-center`}>
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg dark:text-white">BarberShop</span>
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Menú Mobile Desplegable */}
        {isMobileMenuOpen && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-2 shadow-xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${
                    isActive
                      ? 'bg-amber-500 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2 pb-2 border-t border-slate-100 dark:border-slate-800 mt-2">
              <DarkModeButton />
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 pt-20 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;