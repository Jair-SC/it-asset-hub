import React, { useState, useEffect } from 'react';
import {
    UserPlus,
    UserMinus,
    Search,
    CheckCircle2,
    LayoutGrid,
    Table as TableIcon,
    Pencil,
    X
} from 'lucide-react';
import PaginationBar from './PaginationBar';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function EmployeesModule() {
    const [employees, setEmployees] = useState([]);
    const [movements, setMovements] = useState([]);
    const [plants, setPlants] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [activeSubTab, setActiveSubTab] = useState('directory');
    const [viewMode, setViewMode] = useState('table');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [formError, setFormError] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);

    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [editingEmployeeId, setEditingEmployeeId] = useState(null);
    const [leaveModalEmployee, setLeaveModalEmployee] = useState(null);

    const [employeeForm, setEmployeeForm] = useState({
        full_name: '',
        employee_type: 'EMPLOYEE',
        job_title: '',
        plant_id: 1,
        department_id: 1,
        windows_account: '',
        email: '',
        sap_account: '',
        status: 'ACTIVE',
        hire_date: new Date().toISOString().split('T')[0],
        termination_date: '',
        notes: '',
    });

    const [leaveForm, setLeaveForm] = useState({
        termination_date: new Date().toISOString().split('T')[0],
        backup_completed_pc: false,
        backup_completed_mailbox: false,
        account_revoked_windows: true,
        account_revoked_sap: true,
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
        } catch {
            return;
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
            emp.sap_account?.toLowerCase().includes(q) ||
            emp.windows_account?.toLowerCase().includes(q) ||
            emp.email?.toLowerCase().includes(q) ||
            emp.department_name?.toLowerCase().includes(q) ||
            emp.job_title?.toLowerCase().includes(q)
        );
    });

    const paginatedEmployees = filteredEmployees.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const handleOpenHireModal = () => {
        setEditingEmployeeId(null);
        setFormError('');
        setEmployeeForm({
            full_name: '',
            employee_type: 'EMPLOYEE',
            job_title: '',
            plant_id: plants[0]?.id || 1,
            department_id: departments[0]?.id || 1,
            windows_account: '',
            email: '',
            sap_account: '',
            status: 'ACTIVE',
            hire_date: new Date().toISOString().split('T')[0],
            termination_date: '',
            notes: '',
        });
        setShowEmployeeModal(true);
    };

    const handleOpenEditEmployee = (emp) => {
        setEditingEmployeeId(emp.id);
        setFormError('');
        setEmployeeForm({
            full_name: emp.full_name || '',
            employee_type: emp.employee_type || 'EMPLOYEE',
            job_title: emp.job_title || '',
            plant_id: emp.plant_id || plants[0]?.id || 1,
            department_id: emp.department_id || departments[0]?.id || 1,
            windows_account: emp.windows_account || '',
            email: emp.email || '',
            sap_account: emp.sap_account || '',
            status: emp.status || 'ACTIVE',
            hire_date: emp.hire_date ? String(emp.hire_date).split('T')[0] : '',
            termination_date: emp.termination_date ? String(emp.termination_date).split('T')[0] : '',
            notes: '',
        });
        setShowEmployeeModal(true);
    };

    const handleSaveEmployee = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            const url = editingEmployeeId
                ? `${API_BASE_URL}/employees/${editingEmployeeId}`
                : `${API_BASE_URL}/employees`;
            const method = editingEmployeeId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...employeeForm,
                    plant_id: Number(employeeForm.plant_id),
                    department_id: Number(employeeForm.department_id),
                    hire_date: employeeForm.hire_date || null,
                    termination_date: employeeForm.termination_date || null,
                }),
            });
            if (res.ok) {
                await loadData();
                setShowEmployeeModal(false);
                setEditingEmployeeId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar el empleado.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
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
                setLeaveModalEmployee(null);
            }
        } catch {
            return;
        }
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
        } catch {
            return;
        }
    };

    return (
        <div className="space-y-5">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Gestión del capital humano
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Lista de empleados
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                        Registrar altas, editar datos corporativos, procesar bajas y dar seguimiento a respaldos.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative flex-1 sm:w-72">
                        <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Buscar por nombre, usuario SAP, área..."
                            className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#F4F8FD] border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white text-slate-900 transition-colors"
                        />
                    </div>

                    <button
                        onClick={handleOpenHireModal}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                        <UserPlus className="w-4 h-4" />
                        Registrar alta
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5 p-1 bg-white border-2 border-slate-300/80 rounded-xl">
                            {[
                                { id: 'ALL', label: 'Todos' },
                                { id: 'ACTIVE', label: 'Activos' },
                                { id: 'INTERN', label: 'Practicantes (PRAC)' },
                                { id: 'INACTIVE', label: 'Bajas (ex-empleados)' },
                            ].map((f) => (
                                <button
                                    key={f.id}
                                    onClick={() => {
                                        setStatusFilter(f.id);
                                        setCurrentPage(1);
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${statusFilter === f.id
                                            ? 'bg-[#1D4ED8] text-white'
                                            : 'text-slate-600 hover:bg-[#EEF4FB]'
                                        }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-1 p-1 bg-white border-2 border-slate-300/80 rounded-xl">
                            <button
                                onClick={() => setViewMode('table')}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === 'table'
                                        ? 'bg-[#1D4ED8] text-white'
                                        : 'text-slate-600 hover:bg-[#EEF4FB]'
                                    }`}
                            >
                                <TableIcon className="w-3.5 h-3.5" />
                                Tabla GLPI
                            </button>
                            <button
                                onClick={() => setViewMode('cards')}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === 'cards'
                                        ? 'bg-[#1D4ED8] text-white'
                                        : 'text-slate-600 hover:bg-[#EEF4FB]'
                                    }`}
                            >
                                <LayoutGrid className="w-3.5 h-3.5" />
                                Fichas
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {activeSubTab === 'directory' ? (
                <div className="space-y-4">
                    <PaginationBar
                        currentPage={currentPage}
                        totalItems={filteredEmployees.length}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                    />

                    {paginatedEmployees.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            No se encontraron empleados con ese criterio.
                        </div>
                    ) : viewMode === 'table' ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse whitespace-nowrap">
                                    <thead>
                                        <tr className="bg-[#0B192C] text-white text-xs">
                                            <th className="py-3.5 px-4 font-semibold">Nombre completo</th>
                                            <th className="py-3.5 px-4 font-semibold">Tipo</th>
                                            <th className="py-3.5 px-4 font-semibold">Usuario SAP</th>
                                            <th className="py-3.5 px-4 font-semibold">Cuenta Windows</th>
                                            <th className="py-3.5 px-4 font-semibold">Correo electrónico</th>
                                            <th className="py-3.5 px-4 font-semibold">Planta / departamento</th>
                                            <th className="py-3.5 px-4 font-semibold">Puesto</th>
                                            <th className="py-3.5 px-4 font-semibold">Ingreso</th>
                                            <th className="py-3.5 px-4 font-semibold">Estado</th>
                                            <th className="py-3.5 px-4 font-semibold text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 text-xs">
                                        {paginatedEmployees.map((emp) => {
                                            const active = isEmployeeActive(emp);
                                            return (
                                                <tr key={emp.id} className="hover:bg-[#F0F7FF] transition-colors">
                                                    <td className="py-3 px-4 font-bold text-[#0B192C]">{emp.full_name}</td>
                                                    <td className="py-3 px-4">
                                                        <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[#1D4ED8] font-bold">
                                                            {emp.employee_type === 'INTERN' ? 'PRAC' : emp.employee_type === 'CONTRACTOR' ? 'EXT' : 'EMP'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 font-mono font-bold text-[#1D4ED8]">
                                                        {emp.sap_account || '—'}
                                                    </td>
                                                    <td className="py-3 px-4 font-mono text-slate-700">
                                                        {emp.windows_account || '—'}
                                                    </td>
                                                    <td className="py-3 px-4 font-mono text-slate-600">
                                                        {emp.email || '—'}
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-800">
                                                        {emp.plant_name} · <strong>{emp.department_name}</strong>
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-700">{emp.job_title || 'General'}</td>
                                                    <td className="py-3 px-4 font-mono text-slate-700">
                                                        {emp.hire_date ? String(emp.hire_date).split('T')[0] : 'N/A'}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        {active ? (
                                                            <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold">
                                                                Activo
                                                            </span>
                                                        ) : (
                                                            <span className="px-2.5 py-1 rounded-md bg-red-50 border border-red-300 text-red-800 font-bold">
                                                                Baja
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-right space-x-2">
                                                        <button
                                                            onClick={() => handleOpenEditEmployee(emp)}
                                                            className="px-2.5 py-1 rounded-lg border border-blue-300 bg-blue-50 text-[#1D4ED8] font-bold hover:bg-blue-100 cursor-pointer"
                                                        >
                                                            Editar
                                                        </button>
                                                        {active && (
                                                            <button
                                                                onClick={() => {
                                                                    setLeaveModalEmployee(emp);
                                                                    setLeaveForm({
                                                                        termination_date: new Date().toISOString().split('T')[0],
                                                                        backup_completed_pc: false,
                                                                        backup_completed_mailbox: false,
                                                                        account_revoked_windows: true,
                                                                        account_revoked_sap: true,
                                                                        notes: '',
                                                                    });
                                                                }}
                                                                className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold active:scale-95 transition-all cursor-pointer"
                                                            >
                                                                Dar de baja
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {paginatedEmployees.map((emp) => {
                                const active = isEmployeeActive(emp);
                                return (
                                    <div
                                        key={emp.id}
                                        className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden transition-all"
                                    >
                                        <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center font-bold text-sky-300 text-xs shrink-0">
                                                    {emp.employee_type === 'INTERN' ? 'PRAC' : emp.employee_type === 'CONTRACTOR' ? 'EXT' : 'EMP'}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-base font-bold text-white">{emp.full_name}</span>
                                                        <span className="text-xs font-mono text-sky-300">
                                                            · Usuario SAP: {emp.sap_account || 'No asignado'}
                                                        </span>
                                                        {emp.windows_account && (
                                                            <span className="text-xs font-mono text-slate-300">
                                                                · Windows: {emp.windows_account}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-slate-300 mt-0.5">
                                                        Puesto: <strong className="text-white">{emp.job_title || 'General'}</strong> · Correo:{' '}
                                                        <span className="font-mono">{emp.email || 'Sin correo'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold">
                                                    {active ? (
                                                        <span className="text-emerald-300">Estado: activo</span>
                                                    ) : (
                                                        <span className="text-red-300">
                                                            Baja ({emp.termination_date ? String(emp.termination_date).split('T')[0] : 'registrada'})
                                                        </span>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={() => handleOpenEditEmployee(emp)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                    Editar
                                                </button>

                                                {active && (
                                                    <button
                                                        onClick={() => {
                                                            setLeaveModalEmployee(emp);
                                                            setLeaveForm({
                                                                termination_date: new Date().toISOString().split('T')[0],
                                                                backup_completed_pc: false,
                                                                backup_completed_mailbox: false,
                                                                account_revoked_windows: true,
                                                                account_revoked_sap: true,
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
                            })}
                        </div>
                    )}

                    <PaginationBar
                        currentPage={currentPage}
                        totalItems={filteredEmployees.length}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                    />
                </div>
            ) : (
                <div className="space-y-4">
                    {movements.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            No hay movimientos de altas o bajas registrados todavía.
                        </div>
                    ) : (
                        movements.map((mov) => (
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
                                        </strong>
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
                        ))
                    )}
                </div>
            )}

            {showEmployeeModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                {editingEmployeeId ? `Editar empleado: ${employeeForm.full_name}` : 'Registrar alta de empleado o practicante'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowEmployeeModal(false);
                                    setEditingEmployeeId(null);
                                }}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {formError && (
                            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSaveEmployee} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Nombre completo *</label>
                                <input
                                    required
                                    value={employeeForm.full_name}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, full_name: e.target.value })}
                                    placeholder="Ej. Jair Martínez"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Usuario de SAP</label>
                                <input
                                    value={employeeForm.sap_account}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, sap_account: e.target.value })}
                                    placeholder="Ej. MARTINEZ_J"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Cuenta de Windows</label>
                                <input
                                    value={employeeForm.windows_account}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, windows_account: e.target.value })}
                                    placeholder="Ej. jair.martinez"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Correo electrónico</label>
                                <input
                                    type="email"
                                    value={employeeForm.email}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                                    placeholder="Ej. jair.martinez@flexitech.com"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tipo de personal *</label>
                                <select
                                    value={employeeForm.employee_type}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, employee_type: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="EMPLOYEE">Empleado de planta</option>
                                    <option value="INTERN">Practicante (PRAC)</option>
                                    <option value="CONTRACTOR">Contratista externo</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Puesto o cargo</label>
                                <input
                                    value={employeeForm.job_title}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, job_title: e.target.value })}
                                    placeholder="Ej. IT Engineer"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                <select
                                    value={employeeForm.plant_id}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, plant_id: Number(e.target.value) })}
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
                                    value={employeeForm.department_id}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, department_id: Number(e.target.value) })}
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
                                <label className="block font-semibold text-slate-700 mb-1">Fecha de ingreso *</label>
                                <input
                                    type="date"
                                    required
                                    value={employeeForm.hire_date}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, hire_date: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            {editingEmployeeId && (
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Estado laboral</label>
                                    <select
                                        value={employeeForm.status}
                                        onChange={(e) => setEmployeeForm({ ...employeeForm, status: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="ACTIVE">Activo</option>
                                        <option value="TERMINATED">Baja (ex-empleado)</option>
                                    </select>
                                </div>
                            )}

                            {!editingEmployeeId && (
                                <div className="sm:col-span-2">
                                    <label className="block font-semibold text-slate-700 mb-1">Notas del alta</label>
                                    <textarea
                                        rows={2}
                                        value={employeeForm.notes}
                                        onChange={(e) => setEmployeeForm({ ...employeeForm, notes: e.target.value })}
                                        placeholder="Comentarios sobre accesos solicitados o equipo inicial..."
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                    />
                                </div>
                            )}

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEmployeeModal(false);
                                        setEditingEmployeeId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] active:scale-95 transition-all shadow-sm cursor-pointer"
                                >
                                    {editingEmployeeId ? 'Guardar cambios' : 'Guardar alta'}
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