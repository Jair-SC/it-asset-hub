import React, { useState, useEffect } from 'react';
import {
    UserPlus,
    UserMinus,
    Search,
    CheckCircle2,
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
    { id: 4, name: 'Maintenance' },
    { id: 5, name: 'Human Resources' },
    { id: 6, name: 'Finance' },
    { id: 7, name: 'Purchases' },
    { id: 8, name: 'Logistics' },
];

export default function EmployeesModule() {
    const [employees, setEmployees] = useState([]);
    const [movements, setMovements] = useState([]);
    const [plants, setPlants] = useState(FALLBACK_PLANTS);
    const [departments, setDepartments] = useState(FALLBACK_DEPARTMENTS);

    const [activeSubTab, setActiveSubTab] = useState('directory');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    const [showHireModal, setShowHireModal] = useState(false);
    const [leaveModalEmployee, setLeaveModalEmployee] = useState(null);

    const [hireForm, setHireForm] = useState({
        employee_number: '',
        full_name: '',
        email: '',
        job_title: '',
        employee_type: 'EMPLOYEE',
        plant_id: 1,
        department_id: 1,
        hire_date: new Date().toISOString().split('T')[0],
        processed_by: 'IT Engineer',
        notes: '',
    });

    const [leaveForm, setLeaveForm] = useState({
        termination_date: new Date().toISOString().split('T')[0],
        requires_backup: true,
        backup_completed_pc: false,
        backup_completed_mailbox: false,
        account_revoked_windows: true,
        account_revoked_sap: true,
        processed_by: 'IT Engineer',
        notes: '',
    });

    const isEmployeeActive = (emp) => {
        if (typeof emp.status === 'string') {
            return emp.status.toUpperCase() === 'ACTIVE';
        }
        return Boolean(emp.is_active);
    };

    const loadData = async () => {
        try {
            const [empRes, movRes, plantRes, deptRes] = await Promise.all([
                fetch(`${API_BASE_URL}/employees`),
                fetch(`${API_BASE_URL}/employees/movements`),
                fetch(`${API_BASE_URL}/catalogs/plants`),
                fetch(`${API_BASE_URL}/catalogs/departments`),
            ]);
            if (empRes.ok) setEmployees(await empRes.json());
            if (movRes.ok) setMovements(await movRes.json());
            if (plantRes.ok) setPlants(await plantRes.json());
            if (deptRes.ok) setDepartments(await deptRes.json());
        } catch (err) {
            console.error('Error al cargar empleados:', err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredEmployees = employees.filter((emp) => {
        const active = isEmployeeActive(emp);
        if (statusFilter === 'ACTIVE' && !active) return false;
        if (statusFilter === 'INACTIVE' && active) return false;
        if (statusFilter === 'INTERN' && emp.employee_type !== 'INTERN') return false;

        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
            emp.full_name?.toLowerCase().includes(q) ||
            emp.employee_number?.toLowerCase().includes(q) ||
            emp.email?.toLowerCase().includes(q) ||
            emp.department_name?.toLowerCase().includes(q) ||
            emp.job_title?.toLowerCase().includes(q)
        );
    });

    const handleHireSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/employees`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...hireForm,
                    plant_id: Number(hireForm.plant_id),
                    department_id: Number(hireForm.department_id),
                }),
            });
            if (res.ok) {
                await loadData();
            }
        } catch (err) {
            console.error('Error al registrar alta:', err);
        }
        setShowHireModal(false);
    };

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();
        if (!leaveModalEmployee) return;

        try {
            const res = await fetch(`${API_BASE_URL}/employees/${leaveModalEmployee.id}/leave`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(leaveForm),
            });
            if (res.ok) {
                await loadData();
            }
        } catch (err) {
            console.error('Error al procesar baja:', err);
        }
        setLeaveModalEmployee(null);
    };

    const handleToggleMovementCheck = async (mov, field) => {
        const updatedMov = {
            ...mov,
            [field]: !mov[field],
        };

        try {
            const res = await fetch(`${API_BASE_URL}/employees/movements/${mov.id}/backup`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    backup_completed_pc: Boolean(updatedMov.backup_completed_pc),
                    backup_completed_mailbox: Boolean(updatedMov.backup_completed_mailbox),
                    account_revoked_windows: Boolean(updatedMov.account_revoked_windows),
                    account_revoked_sap: Boolean(updatedMov.account_revoked_sap),
                    notes: updatedMov.notes,
                }),
            });
            if (res.ok) {
                await loadData();
            }
        } catch (err) {
            console.error('Error al actualizar estado de respaldo:', err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Gestión del capital humano
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Lista de empleados
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                        Registrar altas, bajas y respaldos realizados.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative flex-1 sm:w-72">
                        <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar por nombre, nómina, área..."
                            className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#F4F8FD] border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white text-slate-900 transition-colors"
                        />
                    </div>

                    <button
                        onClick={() => setShowHireModal(true)}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                        <UserPlus className="w-4 h-4" />
                        Registrar alta
                    </button>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl">
                    <button
                        onClick={() => setActiveSubTab('directory')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${activeSubTab === 'directory'
                                ? 'bg-[#0B192C] text-white shadow-xs'
                                : 'text-slate-600 hover:bg-[#EEF4FB] hover:text-[#0B192C]'
                            }`}
                    >
                        Directorio de personal ({employees.length})
                    </button>
                    <button
                        onClick={() => setActiveSubTab('movements')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${activeSubTab === 'movements'
                                ? 'bg-[#0B192C] text-white shadow-xs'
                                : 'text-slate-600 hover:bg-[#EEF4FB] hover:text-[#0B192C]'
                            }`}
                    >
                        Altas, bajas y respaldos ({movements.length})
                    </button>
                </div>

                {activeSubTab === 'directory' && (
                    <div className="flex items-center gap-1.5 p-1 bg-white border-2 border-slate-300/80 rounded-xl">
                        {[
                            { id: 'ALL', label: 'Todos' },
                            { id: 'ACTIVE', label: 'Activos' },
                            { id: 'INTERN', label: 'Practicantes (PRAC)' },
                            { id: 'INACTIVE', label: 'Bajas (ex-empleados)' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setStatusFilter(f.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${statusFilter === f.id
                                        ? 'bg-[#1D4ED8] text-white'
                                        : 'text-slate-600 hover:bg-[#EEF4FB]'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {activeSubTab === 'directory' ? (
                <div className="space-y-4">
                    {filteredEmployees.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            No se encontraron empleados con ese criterio.
                        </div>
                    ) : (
                        filteredEmployees.map((emp) => {
                            const active = isEmployeeActive(emp);
                            return (
                                <div
                                    key={emp.id}
                                    className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden transition-all"
                                >
                                    <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center font-bold text-sky-300 text-xs shrink-0">
                                                {emp.employee_type === 'INTERN' ? 'PRAC' : 'EMP'}
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-base font-bold text-white">{emp.full_name}</span>
                                                    <span className="text-xs font-mono text-sky-300">
                                                        · Nómina: {emp.employee_number || 'S/N'}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-300 mt-0.5">
                                                    Puesto: <strong className="text-white">{emp.job_title || 'General'}</strong> · Correo:{' '}
                                                    <span className="font-mono">{emp.email || 'Sin correo'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2.5">
                                            <div className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold">
                                                {active ? (
                                                    <span className="text-emerald-300">Estado: activo</span>
                                                ) : (
                                                    <span className="text-red-300">
                                                        Baja ({emp.termination_date ? String(emp.termination_date).split('T')[0] : 'registrada'})
                                                    </span>
                                                )}
                                            </div>

                                            {active && (
                                                <button
                                                    onClick={() => {
                                                        setLeaveModalEmployee(emp);
                                                        setLeaveForm({
                                                            termination_date: new Date().toISOString().split('T')[0],
                                                            requires_backup: true,
                                                            backup_completed_pc: false,
                                                            backup_completed_mailbox: false,
                                                            account_revoked_windows: true,
                                                            account_revoked_sap: true,
                                                            processed_by: 'IT Engineer',
                                                            notes: '',
                                                        });
                                                    }}
                                                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                                >
                                                    <UserMinus className="w-3.5 h-3.5" />
                                                    Dar de baja
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white text-xs">
                                        <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80">
                                            <span className="text-slate-500 block mb-0.5">Planta y ubicación:</span>
                                            <strong className="text-[#0B192C] text-sm">{emp.plant_name}</strong>
                                        </div>
                                        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                                            <span className="text-slate-500 block mb-0.5">Departamento / área:</span>
                                            <strong className="text-slate-900 text-sm">{emp.department_name}</strong>
                                        </div>
                                        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                                            <span className="text-slate-500 block mb-0.5">Fecha de ingreso:</span>
                                            <strong className="text-slate-900 font-mono text-sm">
                                                {emp.hire_date ? String(emp.hire_date).split('T')[0] : 'N/A'}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {movements.map((mov) => (
                        <div
                            key={mov.id}
                            className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
                        >
                            <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <div>
                                    <span
                                        className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-bold mr-2.5 ${mov.movement_type === 'LEAVE'
                                                ? 'bg-red-500/20 border border-red-400/40 text-red-300'
                                                : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                                            }`}
                                    >
                                        {mov.movement_type === 'LEAVE' ? 'Baja' : 'Alta'}
                                    </span>
                                    <span className="text-base font-bold text-white">{mov.full_name}</span>
                                    <span className="text-xs text-sky-300 ml-2">
                                        · {mov.department_name} ({mov.plant_name})
                                    </span>
                                </div>
                                <div className="text-xs font-mono text-slate-300">
                                    Fecha movimiento:{' '}
                                    <strong className="text-white">
                                        {String(mov.movement_date).split('T')[0]}
                                    </strong>{' '}
                                    · Procesó: {mov.processed_by || 'TI'}
                                </div>
                            </div>

                            {mov.movement_type === 'LEAVE' ? (
                                <div className="p-5 bg-white space-y-4">
                                    <div className="text-xs font-bold text-[#0B192C]">
                                        Control de respaldos y revocación de accesos (haz clic en cada casilla para actualizar):
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                                        <button
                                            onClick={() => handleToggleMovementCheck(mov, 'backup_completed_pc')}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all active:scale-95 cursor-pointer flex items-center justify-between ${mov.backup_completed_pc
                                                    ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                                                    : 'bg-amber-50/70 border-amber-300 text-amber-950'
                                                }`}
                                        >
                                            <div>
                                                <div className="font-bold">1. Respaldo de PC</div>
                                                <div className="text-[11px] mt-0.5">
                                                    {mov.backup_completed_pc ? 'Completado' : 'Pendiente de respaldar'}
                                                </div>
                                            </div>
                                            <CheckCircle2
                                                className={`w-5 h-5 shrink-0 ${mov.backup_completed_pc ? 'text-emerald-600' : 'text-amber-500'
                                                    }`}
                                            />
                                        </button>

                                        <button
                                            onClick={() => handleToggleMovementCheck(mov, 'backup_completed_mailbox')}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all active:scale-95 cursor-pointer flex items-center justify-between ${mov.backup_completed_mailbox
                                                    ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                                                    : 'bg-amber-50/70 border-amber-300 text-amber-950'
                                                }`}
                                        >
                                            <div>
                                                <div className="font-bold">2. Respaldo de buzón PST</div>
                                                <div className="text-[11px] mt-0.5">
                                                    {mov.backup_completed_mailbox ? 'Completado' : 'Pendiente de respaldar'}
                                                </div>
                                            </div>
                                            <CheckCircle2
                                                className={`w-5 h-5 shrink-0 ${mov.backup_completed_mailbox ? 'text-emerald-600' : 'text-amber-500'
                                                    }`}
                                            />
                                        </button>

                                        <button
                                            onClick={() => handleToggleMovementCheck(mov, 'account_revoked_windows')}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all active:scale-95 cursor-pointer flex items-center justify-between ${mov.account_revoked_windows
                                                    ? 'bg-blue-50/80 border-blue-300 text-blue-950'
                                                    : 'bg-red-50/70 border-red-300 text-red-950'
                                                }`}
                                        >
                                            <div>
                                                <div className="font-bold">3. Cuenta Windows / AD</div>
                                                <div className="text-[11px] mt-0.5">
                                                    {mov.account_revoked_windows ? 'Acceso revocado' : 'Cuenta aún activa'}
                                                </div>
                                            </div>
                                            <CheckCircle2
                                                className={`w-5 h-5 shrink-0 ${mov.account_revoked_windows ? 'text-[#1D4ED8]' : 'text-red-500'
                                                    }`}
                                            />
                                        </button>

                                        <button
                                            onClick={() => handleToggleMovementCheck(mov, 'account_revoked_sap')}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all active:scale-95 cursor-pointer flex items-center justify-between ${mov.account_revoked_sap
                                                    ? 'bg-blue-50/80 border-blue-300 text-blue-950'
                                                    : 'bg-red-50/70 border-red-300 text-red-950'
                                                }`}
                                        >
                                            <div>
                                                <div className="font-bold">4. Cuenta SAP</div>
                                                <div className="text-[11px] mt-0.5">
                                                    {mov.account_revoked_sap ? 'Acceso revocado' : 'Cuenta aún activa'}
                                                </div>
                                            </div>
                                            <CheckCircle2
                                                className={`w-5 h-5 shrink-0 ${mov.account_revoked_sap ? 'text-[#1D4ED8]' : 'text-red-500'
                                                    }`}
                                            />
                                        </button>
                                    </div>

                                    {mov.notes && (
                                        <div className="text-xs text-slate-600 bg-[#F8FAFC] px-3.5 py-2 rounded-lg border border-slate-200">
                                            <strong>Observaciones:</strong> {mov.notes}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-4 bg-white text-xs text-slate-700">
                                    <strong>Registro de alta:</strong> {mov.notes || 'Ingreso de personal registrado en el sistema.'}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {showHireModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-xl w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Registrar alta de empleado o practicante
                            </h3>
                            <button
                                onClick={() => setShowHireModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleHireSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Nombre completo *</label>
                                <input
                                    required
                                    value={hireForm.full_name}
                                    onChange={(e) => setHireForm({ ...hireForm, full_name: e.target.value })}
                                    placeholder="Ej. Carlos Mendoza"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de nómina</label>
                                <input
                                    value={hireForm.employee_number}
                                    onChange={(e) => setHireForm({ ...hireForm, employee_number: e.target.value })}
                                    placeholder="Ej. EMP-1002"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tipo de personal *</label>
                                <select
                                    value={hireForm.employee_type}
                                    onChange={(e) => setHireForm({ ...hireForm, employee_type: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="EMPLOYEE">Empleado de planta</option>
                                    <option value="INTERN">Practicante (PRAC)</option>
                                    <option value="CONTRACTOR">Contratista externo</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                <select
                                    value={hireForm.plant_id}
                                    onChange={(e) => setHireForm({ ...hireForm, plant_id: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    {plants.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Departamento *</label>
                                <select
                                    value={hireForm.department_id}
                                    onChange={(e) => setHireForm({ ...hireForm, department_id: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Puesto o cargo</label>
                                <input
                                    value={hireForm.job_title}
                                    onChange={(e) => setHireForm({ ...hireForm, job_title: e.target.value })}
                                    placeholder="Ej. IT Engineer"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Fecha de ingreso *</label>
                                <input
                                    type="date"
                                    required
                                    value={hireForm.hire_date}
                                    onChange={(e) => setHireForm({ ...hireForm, hire_date: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowHireModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] active:scale-95 transition-all shadow-sm cursor-pointer"
                                >
                                    Guardar alta
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {leaveModalEmployee && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-red-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Procesar baja: {leaveModalEmployee.full_name}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Sus equipos volverán a almacén y su PIN de impresora quedará libre.
                                </p>
                            </div>
                            <button
                                onClick={() => setLeaveModalEmployee(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleLeaveSubmit} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Fecha de baja *</label>
                                <input
                                    type="date"
                                    required
                                    value={leaveForm.termination_date}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, termination_date: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200 space-y-2.5">
                                <div className="font-bold text-[#0B192C] mb-1">
                                    Estado inicial de respaldos y cuentas:
                                </div>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={leaveForm.backup_completed_pc}
                                        onChange={(e) =>
                                            setLeaveForm({ ...leaveForm, backup_completed_pc: e.target.checked })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Respaldo de archivos de PC completado</span>
                                </label>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={leaveForm.backup_completed_mailbox}
                                        onChange={(e) =>
                                            setLeaveForm({ ...leaveForm, backup_completed_mailbox: e.target.checked })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Respaldo de buzón de correo (PST) completado</span>
                                </label>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={leaveForm.account_revoked_windows}
                                        onChange={(e) =>
                                            setLeaveForm({ ...leaveForm, account_revoked_windows: e.target.checked })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Cuenta de Windows / Active Directory bloqueada</span>
                                </label>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={leaveForm.account_revoked_sap}
                                        onChange={(e) =>
                                            setLeaveForm({ ...leaveForm, account_revoked_sap: e.target.checked })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Cuenta de SAP bloqueada</span>
                                </label>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Observaciones</label>
                                <input
                                    value={leaveForm.notes}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, notes: e.target.value })}
                                    placeholder="Ej. Pendiente respaldar correo con autorización de gerencia"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setLeaveModalEmployee(null)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 active:scale-95 transition-all shadow-sm cursor-pointer"
                                >
                                    Confirmar baja
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}