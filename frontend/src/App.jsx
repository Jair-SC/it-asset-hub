import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Laptop,
  Users,
  Printer,
  Smartphone,
  Server,
  ClipboardCheck,
  Wrench,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  LogOut
} from 'lucide-react';
import ComputersModule from './components/ComputerModule';
import EmployeesModule from './components/EmployeesModule';
import DevicesModule from './components/DevicesModule';
import ChecklistsModule from './components/ChecklistsModule';
import ServersModule from './components/serversModule';
import OperationsModule from './components/OperationsModule';
import UsersManagementModule from './components/UsersManagementModule';
import AuthLogin from './components/AuthLogin';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('it_hub_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeModule, setActiveModule] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [stats, setStats] = useState({
    assignedComputers: 0,
    itRoomComputers: 0,
    onlineServers: 0,
    totalEmployees: 0
  });

  const isAdmin = currentUser?.role === 'ADMIN';

  const loadDashboardStats = async () => {
    setIsRefreshing(true);
    try {
      const [compRes, srvRes, empRes] = await Promise.all([
        fetch(`${API_BASE_URL}/computers`),
        fetch(`${API_BASE_URL}/servers`),
        fetch(`${API_BASE_URL}/employees`)
      ]);

      const computers = compRes.ok ? await compRes.json() : [];
      const servers = srvRes.ok ? await srvRes.json() : [];
      const employees = empRes.ok ? await empRes.json() : [];

      setStats({
        assignedComputers: computers.filter((c) => c.status === 'ASSIGNED').length,
        itRoomComputers: computers.filter((c) => c.status === 'IT_ROOM').length,
        onlineServers: servers.filter((s) => s.status === 'ONLINE').length,
        totalEmployees: employees.filter((e) => String(e.status || '').toUpperCase() === 'ACTIVE').length
      });
    } catch {
      return;
    } finally {
      setTimeout(() => setIsRefreshing(false), 250);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadDashboardStats();
    }
  }, [currentUser]);

  const handleLogout = () => {
    localStorage.removeItem('it_hub_token');
    localStorage.removeItem('it_hub_user');
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <AuthLogin onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  const navigationItems = [
    { id: 'dashboard', label: 'Panel de control', icon: LayoutDashboard },
    { id: 'computers', label: 'Computadoras y tablets', icon: Laptop },
    { id: 'mobiles', label: 'Celulares y handhelds', icon: Smartphone },
    { id: 'printers', label: 'Impresoras, Zebra y PINs', icon: Printer },
    { id: 'employees', label: 'Empleados', icon: Users },
    { id: 'checklists', label: 'Checklists de entrega', icon: ClipboardCheck },
    { id: 'servers', label: 'Servidores, Veeam y semáforo', icon: Server },
    { id: 'operations', label: 'Mantenimientos y destrucción', icon: Wrench },
    ...(isAdmin
      ? [{ id: 'users', label: 'Usuarios y privilegios TI', icon: ShieldCheck }]
      : [])
  ];

  const currentModuleTitle =
    navigationItems.find((item) => item.id === activeModule)?.label || 'Panel de control';

  const handleSelectModule = (id) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#EEF4FB] text-[#0F172A] flex flex-col lg:flex-row">
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0B192C] text-white border-b border-blue-900 sticky top-0 z-30">
        <span className="text-base font-bold tracking-tight whitespace-nowrap shrink-0">
          LIPBU Flexitech
        </span>
        <span className="text-xs text-sky-200 truncate max-w-[160px]">
          {currentModuleTitle}
        </span>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-sky-100 hover:bg-blue-900/60 active:scale-90 transition-all duration-150 cursor-pointer shrink-0"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-20 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-[#0B192C] text-slate-100 flex flex-col justify-between transition-transform duration-200 ease-out border-r border-blue-950 shrink-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="px-5 py-5 border-b border-blue-900/60 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-sm shrink-0">
                IT
              </div>
              <div className="min-w-0">
                <div className="text-base font-bold tracking-tight text-white truncate">
                  LIPBU
                </div>
                <div className="text-xs text-sky-300/90 truncate">
                  Flexitech
                </div>
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1.5">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectModule(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1D4ED8] text-white shadow-md shadow-blue-950/50 border border-blue-400/30'
                      : 'text-slate-300 hover:bg-blue-900/40 hover:text-white hover:translate-x-0.5'
                  }`}
                >
                  <span className="flex items-center gap-3 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-200' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-sky-200 shrink-0" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 m-3 rounded-xl bg-blue-950/90 border border-blue-800/70 text-xs space-y-2">
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between gap-6 px-8 py-4 bg-white border-b-2 border-blue-100 shadow-2xs">
          <div className="text-base font-bold text-[#0B192C] whitespace-nowrap shrink-0 text-xl">
            {currentModuleTitle}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={loadDashboardStats}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] active:scale-95 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              Actualizar datos
            </button>
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-[#F4F8FD] border-2 border-blue-200">
              <div className="text-left leading-tight">
                <div className="text-xs font-extrabold text-[#0B192C]">
                  {currentUser.full_name}
                </div>
                <div className="text-[11px] font-bold text-[#1D4ED8]">
                  {isAdmin ? 'Administrador' : 'Técnico'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeModule === 'dashboard' && (
            <div className="space-y-6">
              <div className="bg-white border-2 border-blue-200/90 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[#1D4ED8] mb-1 uppercase">
                    Departamento de TI
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#0B192C] tracking-tight">
                    Resumen
                  </h1>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border-2 border-slate-300/80 hover:border-blue-400 rounded-xl p-5 shadow-xs transition-colors">
                  <div className="text-xs font-semibold text-slate-600 mb-2">Equipos asignados</div>
                  <div className="text-3xl font-bold text-[#0B192C]">{stats.assignedComputers}</div>
                  <div className="text-xs text-slate-500 mt-1.5">En uso activo</div>
                </div>

                <div className="bg-white border-2 border-slate-300/80 hover:border-sky-400 rounded-xl p-5 shadow-xs transition-colors">
                  <div className="text-xs font-semibold text-slate-600 mb-2">Stock (IT ROOM)</div>
                  <div className="text-3xl font-bold text-[#0284C7]">{stats.itRoomComputers}</div>
                  <div className="text-xs text-slate-500 mt-1.5">Equipos en almacén de TI</div>
                </div>

                <div className="bg-white border-2 border-slate-300/80 hover:border-emerald-400 rounded-xl p-5 shadow-xs transition-colors">
                  <div className="text-xs font-semibold text-slate-600 mb-2">Total de servidores</div>
                  <div className="text-3xl font-bold text-emerald-600">{stats.onlineServers}</div>
                  <div className="text-xs text-slate-500 mt-1.5">Registrados en el departamento</div>
                </div>

                <div className="bg-white border-2 border-slate-300/80 hover:border-blue-400 rounded-xl p-5 shadow-xs transition-colors">
                  <div className="text-xs font-semibold text-slate-600 mb-2">Empleados activos</div>
                  <div className="text-3xl font-bold text-[#0B192C]">{stats.totalEmployees}</div>
                  <div className="text-xs text-slate-500 mt-1.5">Personal registrado en directorio</div>
                </div>
              </div>
            </div>
          )}

          {activeModule === 'computers' && <ComputersModule />}
          {activeModule === 'employees' && <EmployeesModule />}
          {activeModule === 'mobiles' && <DevicesModule section="mobiles" />}
          {activeModule === 'printers' && <DevicesModule section="printers" />}
          {activeModule === 'checklists' && <ChecklistsModule />}
          {activeModule === 'servers' && <ServersModule />}
          {activeModule === 'operations' && <OperationsModule />}
          {activeModule === 'users' && isAdmin && <UsersManagementModule />}
        </main>
      </div>
    </div>
  );
}