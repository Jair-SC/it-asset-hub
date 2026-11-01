import React, { useState, useEffect } from 'react';
import {
    Laptop,
    Monitor,
    Tablet,
    Search,
    Plus,
    Cpu,
    ShieldCheck,
    User,
    LayoutGrid,
    Table as TableIcon,
    X
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:3005/api';

const FALLBACK_PLANTS = [
    { id: 1, code: 'MX-P2', name: 'Planta 2', country: 'MX', city: 'San Luis Potosí' },
    { id: 2, code: 'MX-P3', name: 'Planta 3', country: 'MX', city: 'San Luis Potosí' },
    { id: 3, code: 'US-NB', name: 'Planta New Boston', country: 'US', city: 'New Boston' },
];

const FALLBACK_DEPARTMENTS = [
    { id: 1, name: 'IT' },
    { id: 2, name: 'Quality' },
    { id: 3, name: 'Production' },
    { id: 4, name: 'Logistics' },
    { id: 5, name: 'Finance' },
];

const FALLBACK_EMPLOYEES = [
    { id: 1, full_name: 'Jair Gutiérrez', employee_type: 'EMPLOYEE', department_id: 1, plant_id: 1 },
    { id: 2, full_name: 'Alan Lopez', employee_type: 'EMPLOYEE', department_id: 4, plant_id: 1 },
    { id: 3, full_name: 'Sofía Ramírez', employee_type: 'INTERN', department_id: 2, plant_id: 2 },
];

const FALLBACK_COMPUTERS = [
    {
        id: 1,
        hostname: 'LP-SLP-001',
        device_type: 'LAPTOP',
        brand: 'HP',
        model: 'ProBook 440 G9',
        serial_number: '5CD3401XYZ',
        operating_system: 'Windows 11 Pro',
        ram_gb: 16,
        processor: 'Intel Core i5-1235U',
        storage_type: 'NVME',
        storage_capacity: '512 GB',
        office_package: 'Microsoft 365',
        invoice_number: 'FAC-2026-089',
        antivirus_name: 'ESET Endpoint Security',
        plant_id: 1,
        plant_code: 'MX-P2',
        plant_name: 'Planta 2',
        plant_country: 'MX',
        department_id: 1,
        department_name: 'IT',
        current_employee_id: 1,
        current_employee_name: 'Jair Gutiérrez',
        current_employee_type: 'EMPLOYEE',
        status: 'ASSIGNED',
        maintenance_count: 1,
        last_ex_user_name: 'Alan Lopez',
        notes: 'Equipo principal de ingeniería TI',
    },
];

export default function ComputersModule() {
    const [computers, setComputers] = useState(FALLBACK_COMPUTERS);
    const [plants, setPlants] = useState(FALLBACK_PLANTS);
    const [departments, setDepartments] = useState(FALLBACK_DEPARTMENTS);
    const [employees, setEmployees] = useState(FALLBACK_EMPLOYEES);

    const [searchTerm, setSearchTerm] = useState('');
    const [activeTabFilter, setActiveTabFilter] = useState('ALL');
    const [viewMode, setViewMode] = useState('cards');

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [assignModalComputer, setAssignModalComputer] = useState(null);
    const [historyModalComputer, setHistoryModalComputer] = useState(null);
    const [computerHistory, setComputerHistory] = useState([]);

    const [newComputer, setNewComputer] = useState({
        hostname: '',
        device_type: 'LAPTOP',
        brand: 'HP',
        model: '',
        serial_number: '',
        operating_system: 'Windows 11 Pro',
        ram_gb: 16,
        processor: '',
        storage_type: 'NVME',
        storage_capacity: '512 GB',
        office_package: 'Microsoft 365',
        invoice_number: '',
        plant_id: 1,
        department_id: '',
        current_employee_id: '',
        notes: '',
    });

    const [assignForm, setAssignForm] = useState({
        new_employee_id: '',
        return_reason: 'CHANGE',
        assigned_by: 'IT Engineer',
        responsive_letter_signed: true,
        responsive_letter_nas: true,
        notes: '',
    });

    const loadData = async () => {
        try {
            const [compRes, plantRes, deptRes, empRes] = await Promise.all([
                fetch(`${API_BASE_URL}/computers`),
                fetch(`${API_BASE_URL}/catalogs/plants`),
                fetch(`${API_BASE_URL}/catalogs/departments`),
                fetch(`${API_BASE_URL}/employees`),
            ]);
            if (compRes.ok) setComputers(await compRes.json());
            if (plantRes.ok) setPlants(await plantRes.json());
            if (deptRes.ok) setDepartments(await deptRes.json());
            if (empRes.ok) setEmployees(await empRes.json());
        } catch {
            //Mantiene datos de respaldo si el backend está apagado
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredComputers = computers.filter((comp) => {
        if (activeTabFilter === 'MX' && comp.plant_country !== 'MX') return false;
        if (activeTabFilter === 'US' && comp.plant_country !== 'US') return false;
        if (activeTabFilter === 'IT_ROOM' && comp.status !== 'IT_ROOM') return false;
        if (activeTabFilter === 'TABLET' && comp.device_type !== 'TABLET') return false;
        if (activeTabFilter === 'BROKEN' && comp.status !== 'BROKEN') return false;

        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
            comp.hostname?.toLowerCase().includes(q) ||
            comp.serial_number?.toLowerCase().includes(q) ||
            comp.model?.toLowerCase().includes(q) ||
            comp.brand?.toLowerCase().includes(q) ||
            comp.processor?.toLowerCase().includes(q) ||
            comp.current_employee_name?.toLowerCase().includes(q) ||
            comp.last_ex_user_name?.toLowerCase().includes(q)
        );
    });

    const handleCreateComputer = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/computers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newComputer,
                    ram_gb: Number(newComputer.ram_gb),
                    plant_id: Number(newComputer.plant_id),
                    department_id: newComputer.department_id ? Number(newComputer.department_id) : null,
                    current_employee_id: newComputer.current_employee_id ? Number(newComputer.current_employee_id) : null,
                }),
            });
            if (res.ok) {
                await loadData();
            }
        } catch (err) {
            console.error('Error al crear computadora:', err);
        }
        setShowCreateModal(false);
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        if (!assignModalComputer || !assignForm.new_employee_id) return;

        try {
            const res = await fetch(`${API_BASE_URL}/computers/${assignModalComputer.id}/assign`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...assignForm,
                    new_employee_id: Number(assignForm.new_employee_id),
                }),
            });
            if (res.ok) {
                await loadData();
            }
        } catch (err) {
            console.error('Error al asignar computadora:', err);
        }
        setAssignModalComputer(null);
    };

    const handleOpenHistory = async (comp) => {
        setHistoryModalComputer(comp);
        try {
            const res = await fetch(`${API_BASE_URL}/computers/${comp.id}/history`);
            if (res.ok) {
                setComputerHistory(await res.json());
                return;
            }
        } catch (err) {
            console.error('Error cargando historial:', err);
        }
        setComputerHistory([]);
    };

    const getDeviceIcon = (type) => {
        if (type === 'PRODESK') return Monitor;
        if (type === 'TABLET') return Tablet;
        return Laptop;
    };

    return (
        <div className="space-y-6">
            {/*Cabecera*/}
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Control de activos
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Inventario de computadoras, ProDesks y tablets
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                        Lista de equipos de computo.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {/*Buscador*/}
                    <div className="relative flex-1 sm:w-80">
                        <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar por serie, hostname, usuario, ex-usuario..."
                            className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#F4F8FD] border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white text-slate-900 transition-colors"
                        />
                    </div>

                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" />
                        Registrar equipo
                    </button>
                </div>
            </div>

            {/*Barra de Filtros*/}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl">
                    {[
                        { id: 'ALL', label: `Todos (${computers.length})` },
                        { id: 'MX', label: 'México (SLP)' },
                        { id: 'US', label: 'New Boston (US)' },
                        { id: 'IT_ROOM', label: 'IT ROOM' },
                        { id: 'TABLET', label: 'Tablets' },
                        { id: 'BROKEN', label: 'Dañadas' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTabFilter(tab.id)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap ${activeTabFilter === tab.id
                                    ? 'bg-[#0B192C] text-white shadow-xs'
                                    : 'text-slate-600 hover:text-[#0B192C] hover:bg-[#EEF4FB]'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-1 p-1 bg-white border-2 border-slate-300/80 rounded-xl self-start sm:self-auto">
                    <button
                        onClick={() => setViewMode('cards')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap ${viewMode === 'cards'
                                ? 'bg-[#1D4ED8] text-white'
                                : 'text-slate-600 hover:bg-[#EEF4FB]'
                            }`}
                    >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        Fichas técnicas
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap ${viewMode === 'table'
                                ? 'bg-[#1D4ED8] text-white'
                                : 'text-slate-600 hover:bg-[#EEF4FB]'
                            }`}
                    >
                        <TableIcon className="w-3.5 h-3.5" />
                        Tabla expandida
                    </button>
                </div>
            </div>

            {/*Fichas tecnicas*/}
            {viewMode === 'cards' ? (
                <div className="space-y-4">
                    {filteredComputers.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            No se encontraron computadoras con ese filtro.
                        </div>
                    ) : (
                        filteredComputers.map((comp) => {
                            const DeviceIcon = getDeviceIcon(comp.device_type);
                            return (
                                <div
                                    key={comp.id}
                                    className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden transition-all duration-150"
                                >
                                    <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                                        <div className="flex items-center gap-3.5">
                                            <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shrink-0">
                                                <DeviceIcon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-mono text-base font-bold tracking-tight text-white">
                                                        {comp.hostname}
                                                    </span>
                                                    <span className="text-xs text-sky-300 font-medium">
                                                        · {comp.device_type} · {comp.brand} {comp.model}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-300 font-mono mt-0.5">
                                                    Serie: <strong className="text-white">{comp.serial_number}</strong>
                                                    {comp.invoice_number && (
                                                        <span> · Factura: {comp.invoice_number}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/*Estado y Botones de Acción*/}
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <div className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold">
                                                {comp.status === 'ASSIGNED' && (
                                                    <span className="text-emerald-300">Estado: Asignado</span>
                                                )}
                                                {comp.status === 'IT_ROOM' && (
                                                    <span className="text-sky-300">Estado: Stock IT ROOM</span>
                                                )}
                                                {comp.status === 'BROKEN' && (
                                                    <span className="text-red-300">Estado: Dañado (Broken)</span>
                                                )}
                                                {comp.status === 'MAINTENANCE' && (
                                                    <span className="text-amber-300">Estado: En Mantenimiento</span>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => {
                                                    setAssignModalComputer(comp);
                                                    setAssignForm({
                                                        new_employee_id: '',
                                                        return_reason: 'CHANGE',
                                                        assigned_by: 'IT Engineer',
                                                        responsive_letter_signed: true,
                                                        responsive_letter_nas: true,
                                                        notes: '',
                                                    });
                                                }}
                                                className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-white text-xs font-bold active:scale-95 transition-all duration-150 cursor-pointer shadow-xs"
                                            >
                                                Asignar / Cambiar Dueño
                                            </button>

                                            <button
                                                onClick={() => handleOpenHistory(comp)}
                                                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-200 text-xs font-bold active:scale-95 transition-all duration-150 cursor-pointer"
                                            >
                                                Historial Ex-Usuarios
                                            </button>
                                        </div>
                                    </div>

                                    {/*Cuerpo de la Ficha*/}
                                    <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white text-xs">
                                        {/*Usuario Actual, Ex-Usuario y Ubicación*/}
                                        <div className="p-4 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-2">
                                            <div className="flex items-center gap-2 text-[#1D4ED8] font-bold">
                                                <User className="w-4 h-4" />
                                                <span>Asignación y Ubicación</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Usuario Actual: </span>
                                                {comp.current_employee_name ? (
                                                    <strong className="text-[#0B192C] font-bold text-sm">
                                                        {comp.current_employee_name}{' '}
                                                        {comp.current_employee_type === 'INTERN' && (
                                                            <span className="text-sky-700 text-xs">(Practicante)</span>
                                                        )}
                                                    </strong>
                                                ) : (
                                                    <strong className="text-[#0284C7] font-bold text-sm">
                                                        En Almacén (IT ROOM)
                                                    </strong>
                                                )}
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Ex-Usuario Anterior: </span>
                                                <strong className="text-slate-800">
                                                    {comp.last_ex_user_name || 'Sin antecesor registrado'}
                                                </strong>
                                            </div>
                                            <div className="pt-1 border-t border-blue-100 text-slate-700">
                                                <strong>{comp.plant_name}</strong> ({comp.plant_country}) · Área:{' '}
                                                <strong>{comp.department_name || 'Stock TI'}</strong>
                                            </div>
                                        </div>

                                        {/*Especificaciones Completas de Hardware*/}
                                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                                            <div className="flex items-center gap-2 text-[#0B192C] font-bold">
                                                <Cpu className="w-4 h-4 text-blue-600" />
                                                <span>Hardware y Rendimiento</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Procesador: </span>
                                                <strong className="text-slate-900">
                                                    {comp.processor || 'No especificado'}
                                                </strong>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Memoria RAM: </span>
                                                <strong className="text-slate-900 font-mono">
                                                    {comp.ram_gb ? `${comp.ram_gb} GB` : 'N/A'}
                                                </strong>
                                            </div>
                                            <div className="pt-1 border-t border-slate-200/80">
                                                <span className="text-slate-500">Almacenamiento: </span>
                                                <strong className="text-slate-900 font-mono">
                                                    {comp.storage_capacity || 'N/A'} ({comp.storage_type || 'SSD'})
                                                </strong>
                                            </div>
                                        </div>

                                        {/*Sistema Operativo, Software y Conteo de Mantenimientos*/}
                                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                                            <div className="flex items-center gap-2 text-[#0B192C] font-bold">
                                                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                                <span>Sistema, Licencias y Servicio</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Sistema Operativo: </span>
                                                <strong className="text-slate-900">
                                                    {comp.operating_system || 'Windows 11 Pro'}
                                                </strong>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Paquete Office / Antivirus: </span>
                                                <strong className="text-slate-900">
                                                    {comp.office_package || 'M365'} · {comp.antivirus_name || 'ESET'}
                                                </strong>
                                            </div>
                                            <div className="pt-1 border-t border-slate-200/80 flex items-center justify-between">
                                                <span className="text-slate-600 font-medium">
                                                    Total Mantenimientos:
                                                </span>
                                                <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-[#1D4ED8] font-mono font-bold text-sm">
                                                    {comp.maintenance_count || 0}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            ) : (
                /*TABLA EXPANDIDA COMPLETA*/
                <div className="bg-white border-2 border-slate-300 rounded-xl shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse whitespace-nowrap">
                            <thead>
                                <tr className="bg-[#0B192C] text-white text-xs uppercase tracking-wider">
                                    <th className="py-3.5 px-4 font-semibold">Hostname</th>
                                    <th className="py-3.5 px-4 font-semibold">Tipo</th>
                                    <th className="py-3.5 px-4 font-semibold">Marca / Modelo</th>
                                    <th className="py-3.5 px-4 font-semibold">Núm. Serie</th>
                                    <th className="py-3.5 px-4 font-semibold">Planta / Área</th>
                                    <th className="py-3.5 px-4 font-semibold">Usuario Actual</th>
                                    <th className="py-3.5 px-4 font-semibold">Ex-Usuario</th>
                                    <th className="py-3.5 px-4 font-semibold">Procesador / RAM / Disco</th>
                                    <th className="py-3.5 px-4 font-semibold">SO / Office</th>
                                    <th className="py-3.5 px-4 font-semibold text-center">Mantenimientos</th>
                                    <th className="py-3.5 px-4 font-semibold">Estado</th>
                                    <th className="py-3.5 px-4 font-semibold text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-xs">
                                {filteredComputers.map((comp) => (
                                    <tr key={comp.id} className="hover:bg-[#F0F7FF] transition-colors">
                                        <td className="py-3.5 px-4 font-mono font-bold text-[#0B192C]">
                                            {comp.hostname}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-700 font-semibold">
                                            {comp.device_type}
                                        </td>
                                        <td className="py-3.5 px-4 font-medium text-slate-900">
                                            {comp.brand} {comp.model}
                                        </td>
                                        <td className="py-3.5 px-4 font-mono text-slate-700">
                                            {comp.serial_number}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-800">
                                            {comp.plant_name} · {comp.department_name || 'Stock TI'}
                                        </td>
                                        <td className="py-3.5 px-4 font-bold text-[#1D4ED8]">
                                            {comp.current_employee_name || 'IT ROOM'}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600">
                                            {comp.last_ex_user_name || '—'}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-800">
                                            {comp.processor} · {comp.ram_gb}GB · {comp.storage_capacity} {comp.storage_type}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-700">
                                            {comp.operating_system} · {comp.office_package}
                                        </td>
                                        <td className="py-3.5 px-4 text-center font-mono font-bold text-[#1D4ED8]">
                                            {comp.maintenance_count || 0}
                                        </td>
                                        <td className="py-3.5 px-4 font-bold text-slate-800">{comp.status}</td>
                                        <td className="py-3.5 px-4 text-right space-x-2">
                                            <button
                                                onClick={() => setAssignModalComputer(comp)}
                                                className="px-3 py-1 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-blue-800 active:scale-95 transition-all cursor-pointer"
                                            >
                                                Asignar
                                            </button>
                                            <button
                                                onClick={() => handleOpenHistory(comp)}
                                                className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 font-semibold hover:bg-slate-200 active:scale-95 transition-all cursor-pointer"
                                            >
                                                Ex-Usuarios
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/*Registrar Nueva Computadora*/}
            {showCreateModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Registrar Nueva Computadora en el Inventario
                            </h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateComputer} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Hostname *</label>
                                <input
                                    required
                                    value={newComputer.hostname}
                                    onChange={(e) => setNewComputer({ ...newComputer, hostname: e.target.value })}
                                    placeholder="Ej. LP-SLP-025"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de Serie *</label>
                                <input
                                    required
                                    value={newComputer.serial_number}
                                    onChange={(e) => setNewComputer({ ...newComputer, serial_number: e.target.value })}
                                    placeholder="Ej. 5CD3991ABC"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tipo de Equipo *</label>
                                <select
                                    value={newComputer.device_type}
                                    onChange={(e) => setNewComputer({ ...newComputer, device_type: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="LAPTOP">LAPTOP</option>
                                    <option value="PRODESK">PRODESK (Escritorio)</option>
                                    <option value="TABLET">TABLET</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                <select
                                    value={newComputer.plant_id}
                                    onChange={(e) => setNewComputer({ ...newComputer, plant_id: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    {plants.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.city})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Marca *</label>
                                <input
                                    required
                                    value={newComputer.brand}
                                    onChange={(e) => setNewComputer({ ...newComputer, brand: e.target.value })}
                                    placeholder="HP, Dell, Lenovo..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Modelo *</label>
                                <input
                                    required
                                    value={newComputer.model}
                                    onChange={(e) => setNewComputer({ ...newComputer, model: e.target.value })}
                                    placeholder="Ej. ProBook 440 G10"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Memoria RAM (GB)</label>
                                <input
                                    type="number"
                                    value={newComputer.ram_gb}
                                    onChange={(e) => setNewComputer({ ...newComputer, ram_gb: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Procesador</label>
                                <input
                                    value={newComputer.processor}
                                    onChange={(e) => setNewComputer({ ...newComputer, processor: e.target.value })}
                                    placeholder="Ej. Intel Core i5-1335U"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Empleado Asignado (Dejar vacío si entra a Stock IT ROOM)
                                </label>
                                <select
                                    value={newComputer.current_employee_id}
                                    onChange={(e) => setNewComputer({ ...newComputer, current_employee_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="">-- Guardar en Almacén (IT ROOM) --</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name} ({emp.employee_type})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] active:scale-95 transition-all shadow-sm cursor-pointer"
                                >
                                    Guardar Computadora
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/*Asignar o Cambiar de Dueño*/}
            {assignModalComputer && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Asignar o Reasignar: {assignModalComputer.hostname}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    El usuario actual pasará automáticamente al historial de Ex-Usuarios.
                                </p>
                            </div>
                            <button
                                onClick={() => setAssignModalComputer(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Nuevo Empleado que recibe el equipo *
                                </label>
                                <select
                                    required
                                    value={assignForm.new_employee_id}
                                    onChange={(e) => setAssignForm({ ...assignForm, new_employee_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="">-- Selecciona un empleado --</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name} ({emp.employee_type})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {assignModalComputer.current_employee_name && (
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">
                                        Motivo por el que dejó el equipo {assignModalComputer.current_employee_name}
                                    </label>
                                    <select
                                        value={assignForm.return_reason}
                                        onChange={(e) => setAssignForm({ ...assignForm, return_reason: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                    >
                                        <option value="CHANGE">CHANGE (Cambio de equipo)</option>
                                        <option value="UPGRADE">UPGRADE (Renovación / Mejora)</option>
                                        <option value="TERMINATION">TERMINATION (Baja de personal)</option>
                                        <option value="DAMAGED">DAMAGED (Daño)</option>
                                        <option value="LOST">LOST (Extravío)</option>
                                    </select>
                                </div>
                            )}

                            <div className="p-3.5 rounded-lg bg-[#F0F7FF] border border-blue-200 space-y-2.5">
                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={assignForm.responsive_letter_signed}
                                        onChange={(e) =>
                                            setAssignForm({ ...assignForm, responsive_letter_signed: e.target.checked })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span className="font-semibold text-slate-800">
                                        ¿Ya firmó su Carta Responsiva física?
                                    </span>
                                </label>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={assignForm.responsive_letter_nas}
                                        onChange={(e) =>
                                            setAssignForm({ ...assignForm, responsive_letter_nas: e.target.checked })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span className="font-semibold text-slate-800">
                                        ¿Ya se escaneó y subió la Responsiva al servidor NAS?
                                    </span>
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setAssignModalComputer(null)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] active:scale-95 transition-all shadow-sm cursor-pointer"
                                >
                                    Confirmar Asignación
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/*Línea de Tiempo de Ex-Usuarios*/}
            {historyModalComputer && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Historial de Asignaciones y Ex-Usuarios: {historyModalComputer.hostname}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Serie: {historyModalComputer.serial_number} · {historyModalComputer.brand}{' '}
                                    {historyModalComputer.model}
                                </p>
                            </div>
                            <button
                                onClick={() => setHistoryModalComputer(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3 max-h-80 overflow-y-auto text-xs">
                            {computerHistory.length === 0 ? (
                                <p className="text-slate-500 py-4 text-center">
                                    Este equipo aún no tiene historial de asignaciones registrado.
                                </p>
                            ) : (
                                computerHistory.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`p-4 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${item.is_current
                                                ? 'bg-[#F0F7FF] border-blue-300'
                                                : 'bg-slate-50 border-slate-200'
                                            }`}
                                    >
                                        <div>
                                            <div className="font-bold text-sm text-[#0B192C]">
                                                {item.employee_name}{' '}
                                                <span className="font-normal text-xs text-slate-500">
                                                    · {item.department_name}
                                                </span>
                                            </div>
                                            <div className="text-slate-600 font-mono mt-0.5">
                                                Entregado: {String(item.assigned_date).split('T')[0]}
                                                {item.returned_date
                                                    ? ` → Devuelto: ${String(item.returned_date).split('T')[0]} (${item.return_reason})`
                                                    : ' → En uso actualmente'}
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="font-bold text-[#1D4ED8]">
                                                {item.is_current ? 'Usuario Actual' : 'Ex-Usuario'}
                                            </div>
                                            <div className="text-slate-500 mt-0.5">
                                                NAS: {item.responsive_letter_nas ? 'Subida OK' : 'Pendiente'}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}