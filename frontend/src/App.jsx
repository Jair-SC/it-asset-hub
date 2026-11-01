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
  Building2,
  ShieldCheck,
  HardDriveDownload,
  RefreshCw
} from 'lucide-react';
import ComputersModule from './components/ComputerModule';
import EmployeesModule from './components/EmployeesModule';

const API_BASE_URL = 'http://localhost:3005/api';

export default function App(){
  const [activeModule, setActiveModule] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const[stats, setStats] = useState({
    computers_by_status: [],
    computers_by_plant: [],
    pending_leave_backups: 0,
    servers_by_status: []
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const navigationItems = [
    { id: 'dashboard', label: 'Panel de control', icon: LayoutDashboard },
    { id: 'computers', label: 'Computadoras y Tablets', icon: Laptop },
    { id: 'mobiles', label: 'Celulares y Handhelds', icon: Smartphone },
    { id: 'printers', label: 'Impresoras, Zebra y PINs', icon: Printer },
    { id: 'employees', label: 'Empleados', icon: Users },
    { id: 'checklists', label: 'Checklists de Entrega', icon: ClipboardCheck },
    { id: 'servers', label: 'Servidores, Veeam y Semáforo', icon: Server },
    { id: 'operations', label: 'Mantenimientos y Destrucción', icon: Wrench },
  ];

  //Consulta al backend
  const fetchDashboardStats = async () => {
    setLoadingStats(true);
    setErrorMsg(null);
    try {
      const response = await fetch(`${API_BASE_URL}/servers/dashboard-stats`);
      if (!response.ok) {
        throw new Error('No se pudo obtener respuesta del servidor');
      }
      const data = await response.json();
      setStats(data);
    } catch (error) {
      setErrorMsg('Asegúrate de que tu servidor Backend esté encendido en el puerto 3005.');
    } finally {
      setLoadingStats(false);
    }
  };
  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const getComputerCountByStatus = (statusName) => {
    const found = stats.computers_by_status.find((item) => item.status === statusName);
    return found ? Number(found.total) : 0;
  };

  const totalComputers = stats.computers_by_status.reduce(
    (sum, item) => sum + Number(item.total),
    0
  );

  const totalServers = stats.servers_by_status.reduce(
    (sum, item) => sum + Number(item.total),
    0
  );

  const currentModuleTitle =
    navigationItems.find((item) => item.id === activeModule)?.label || 'Resumen';

  const handleSelectModule = (id) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#EEF4FB] text-[#0F172A] flex flex-col lg:flex-row">
      {/*Barra Superior exclusiva para Celulares y Tablets */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0B192C] text-white border-b border-blue-900 sticky top-0 z-30">
        <span className="text-base font-bold tracking-tight">Flexitech</span>
        <span className="text-xs text-sky-200 truncate max-w-[160px]">{currentModuleTitle}</span>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-sky-100 hover:bg-blue-900/60 active:scale-90 transition-all duration-150 cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/*Fondo oscuro cuando el menú móvil está abierto*/}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-20 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/*Menú Lateral*/}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-[#0B192C] text-slate-100 flex flex-col justify-between transition-transform duration-200 ease-out border-r border-blue-950 shrink-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="px-6 py-5 border-b border-blue-900/60 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-sky-400 flex items-center justify-center font-bold text-white shadow-sm shrink-0">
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
      </aside>

      {/*Área principal*/}
      <div className="flex-1 flex flex-col min-w-0">
        {/*Cabecera superior*/}
        <header className="hidden lg:flex items-center justify-between gap-8 px-8 py-4 bg-white border-b-2 border-blue-100">
          <div className="text-base font-bold text-[#0B192C]">{currentModuleTitle}</div>

          <button
            onClick={fetchDashboardStats}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStats ? 'animate-spin' : ''}`} />
            Actualizar Datos
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {errorMsg && (
            <div className="bg-red-50 border-2 border-red-300 text-red-800 p-4 rounded-xl text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {activeModule === 'dashboard' ? (
            <>
              {/* Tarjeta Principal de Bienvenida con Borde Definido */}
              <div className="bg-white border-2 border-blue-200/90 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[#1D4ED8] uppercase mb-1">
                    Departamento de TI
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#0B192C] tracking-tight">
                    Resumen
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Estadisticas generales del departamento de TI.
                  </p>
                </div>
                <button
                  onClick={() => setActiveModule('computers')}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer self-start md:self-auto"
                >
                  Ir a Inventario de Equipos
                </button>
              </div>

              {/* 4 Tarjetas de Indicadores Clave (KPIs) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border-2 border-slate-300/80 hover:border-blue-400 rounded-xl p-5 shadow-xs transition-colors duration-150">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                    <span>Equipos asignados</span>
                    <div className="p-2 rounded-lg bg-blue-50 text-[#1D4ED8] border border-blue-100">
                      <Laptop className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#0B192C]">
                    {getComputerCountByStatus('ASSIGNED')}
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    De {totalComputers} computadoras registradas
                  </div>
                </div>

                <div className="bg-white border-2 border-slate-300/80 hover:border-sky-400 rounded-xl p-5 shadow-xs transition-colors duration-150">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                    <span>Stock (IT Room)</span>
                    <div className="p-2 rounded-lg bg-sky-50 text-sky-600 border border-sky-100">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#0284C7]">
                    {getComputerCountByStatus('IT_ROOM')}
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    Guardados en site
                  </div>
                </div>

                <div className="bg-white border-2 border-slate-300/80 hover:border-amber-400 rounded-xl p-5 shadow-xs transition-colors duration-150">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                    <span>Servidores</span>
                    <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                      <Server className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#0B192C]">{totalServers}</div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    Registrados en Flexitech
                  </div>
                </div>

                <div className="bg-white border-2 border-slate-300/80 hover:border-blue-400 rounded-xl p-5 shadow-xs transition-colors duration-150">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                    <span>Respaldos de bajas pendientes</span>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                      <HardDriveDownload className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#0B192C]">
                    {stats.pending_leave_backups}
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    Empleados dados de baja por respaldar
                  </div>
                </div>
              </div>

              {/* Gráficas Visuales Ejecutivas */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gráfica 1: Computadoras por Planta */}
                <div className="bg-white border-2 border-slate-300/80 rounded-xl p-6 shadow-xs">
                  <div className="pb-4 mb-5 border-b border-slate-200">
                    <h2 className="text-base font-bold text-[#0B192C]">
                      Distribución de computadoras por planta
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Comparativa entre San Luis Potosí (P2 y P3) y New Boston (US)
                    </p>
                  </div>
                  <div className="space-y-4">
                    {stats.computers_by_plant.map((plant, idx) => {
                      const count = Number(plant.total);
                      const pct = totalComputers > 0 ? Math.round((count / totalComputers) * 100) : 0;
                      const barColors = ['bg-[#1D4ED8]', 'bg-[#0284C7]', 'bg-[#38BDF8]'];
                      return (
                        <div
                          key={plant.plant_name}
                          className="p-3 rounded-lg bg-[#F4F8FD] border border-blue-100 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-800">{plant.plant_name}</span>
                            <span className="font-mono font-bold text-[#1D4ED8]">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-blue-100/80 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${barColors[idx % barColors.length]} rounded-full transition-all duration-300`}
                              style={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/*Estado operativo del inventario*/}
                <div className="bg-white border-2 border-slate-300/80 rounded-xl p-6 shadow-xs">
                  <div className="pb-4 mb-5 border-b border-slate-200">
                    <h2 className="text-base font-bold text-[#0B192C]">
                      Desglose por estado
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Clasificación de los equipos del departamento
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-xl bg-[#F0F7FF] border-2 border-blue-200">
                      <div className="text-xs font-semibold text-blue-900">Asignados</div>
                      <div className="text-2xl font-bold text-[#1D4ED8] mt-1">
                        {getComputerCountByStatus('ASSIGNED')}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">En uso por empleados</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F4F8FD] border-2 border-sky-200">
                      <div className="text-xs font-semibold text-sky-900">Stock (IT ROOM)</div>
                      <div className="text-2xl font-bold text-[#0284C7] mt-1">
                        {getComputerCountByStatus('IT_ROOM')}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">Disponibles en site</div>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50/60 border-2 border-amber-200">
                      <div className="text-xs font-semibold text-amber-900">Mantenimiento</div>
                      <div className="text-2xl font-bold text-amber-700 mt-1">
                        {getComputerCountByStatus('MAINTENANCE')}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">En revisión</div>
                    </div>
                    <div className="p-4 rounded-xl bg-red-50/60 border-2 border-red-200">
                      <div className="text-xs font-semibold text-red-900">Dañados</div>
                      <div className="text-2xl font-bold text-red-600 mt-1">
                        {getComputerCountByStatus('BROKEN')}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">Equipos averiados</div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : activeModule === 'computers' ? (
            <ComputersModule />
          ) : activeModule === 'employees' ? (
            <EmployeesModule />
          ) : (
            <div className="bg-white border-2 border-slate-300 rounded-xl p-8 text-center max-w-xl mx-auto my-8 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#0B192C] mb-2">
                Módulo: {currentModuleTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                En el siguiente paso construiremos la tabla interactiva, buscador y formulario de este módulo.
              </p>
              <button
                onClick={() => setActiveModule('dashboard')}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer"
              >
                Volver al panel de control
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}