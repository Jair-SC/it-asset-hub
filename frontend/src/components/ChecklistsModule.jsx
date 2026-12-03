import React, { useState, useEffect } from 'react';
import {
    ClipboardCheck,
    Plus,
    CheckCircle2,
    X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

const STEP_GROUPS = [
    {
        title: '1. Primeros pasos y sistema',
        items: [
            { key: 'step2_local_user_created', label: 'Usuario local creado' },
            { key: 'step2_bitlocker_registered', label: 'BitLocker activo y clave registrada' },
            { key: 'step2_domain_joined', label: 'Equipo unido al dominio' },
            { key: 'step2_hostname_nomenclature', label: 'Hostname con nomenclatura oficial' },
            { key: 'step2_windows_updates_100', label: 'Windows Update al 100%' },
        ],
    },
    {
        title: '2. Instalación de software base',
        items: [
            { key: 'step3_eset_antivirus', label: 'ESET Endpoint Antivirus' },
            { key: 'step3_7zip', label: '7-Zip' },
            { key: 'step3_cisco_secure_client', label: 'Cisco Secure Client (VPN)' },
            { key: 'step3_teamviewer', label: 'TeamViewer Host' },
            { key: 'step3_chrome', label: 'Google Chrome' },
            { key: 'step3_sap', label: 'SAP GUI' },
            { key: 'step3_adobe_reader', label: 'Adobe Acrobat Reader' },
            { key: 'step3_minitab', label: 'Minitab (si aplica)' },
            { key: 'step3_foxit_reader', label: 'Foxit Reader (si aplica)' },
        ],
    },
    {
        title: '3. Configuración de accesos e impresoras',
        items: [
            { key: 'step4_vpn_configured', label: 'Perfil VPN configurado' },
            { key: 'step4_sap_configured', label: 'Conexiones SAP configuradas' },
            { key: 'step4_printer_drivers', label: 'Drivers de impresoras instalados' },
            { key: 'step4_printers_added', label: 'Colas de impresión agregadas' },
            { key: 'step4_security_pins', label: 'PIN de impresión configurado' },
        ],
    },
    {
        title: '4. Documentación y entrega final',
        items: [
            { key: 'step5_ad_group_moved', label: 'Equipo movido a su OU en Active Directory' },
            { key: 'step5_responsive_created', label: 'Carta responsiva generada y firmada' },
            { key: 'step5_responsive_scanned_nas', label: 'Responsiva escaneada y subida al NAS' },
        ],
    },
];

export default function ChecklistsModule() {
    const [checklists, setChecklists] = useState([]);
    const [computers, setComputers] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const [newForm, setNewForm] = useState({
        computer_id: '',
        employee_id: '',
        delivery_scenario: 'NEW_COMPUTER',
        notes: '',
    });

    const loadData = async () => {
        try {
            const [chkRes, compRes, empRes] = await Promise.all([
                fetch(`${API_BASE_URL}/checklists`),
                fetch(`${API_BASE_URL}/computers`),
                fetch(`${API_BASE_URL}/employees`),
            ]);
            if (chkRes.ok) setChecklists(await chkRes.json());
            if (compRes.ok) setComputers(await compRes.json());
            if (empRes.ok) setEmployees(await empRes.json());
        } catch (err) {
            console.error('Error al cargar checklists:', err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateChecklist = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/checklists`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newForm,
                    computer_id: Number(newForm.computer_id),
                    employee_id: Number(newForm.employee_id),
                }),
            });
            if (res.ok) await loadData();
        } catch (err) {
            console.error('Error al crear checklist:', err);
        }
        setShowCreateModal(false);
    };

    const handleToggleStep = async (chk, key) => {
        const updated = {
            ...chk,
            [key]: !chk[key],
        };

        const mandatoryKeys = [
            'step2_local_user_created',
            'step2_bitlocker_registered',
            'step2_domain_joined',
            'step2_hostname_nomenclature',
            'step2_windows_updates_100',
            'step3_eset_antivirus',
            'step3_chrome',
            'step4_printers_added',
            'step5_ad_group_moved',
            'step5_responsive_created',
            'step5_responsive_scanned_nas',
        ];

        const allMandatoryDone = mandatoryKeys.every((k) => Boolean(updated[k]));
        updated.overall_status = allMandatoryDone ? 'COMPLETED' : 'IN_PROGRESS';

        try {
            const res = await fetch(`${API_BASE_URL}/checklists/${chk.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updated),
            });
            if (res.ok) {
                await loadData();
                return;
            }
        } catch (err) {
            console.error('Error al actualizar checklist:', err);
        }
        setChecklists(checklists.map((c) => (c.id === chk.id ? updated : c)));
    };

    const getScenarioLabel = (scenario) => {
        if (scenario === 'COMPUTER_CHANGE') return 'Cambio de equipo';
        if (scenario === 'REASSIGNED_EX_EMPLOYEE') return 'Equipo reasignado de ex-empleado';
        if (scenario === 'REASSIGNED_EX_INTERN') return 'Equipo reasignado de practicante';
        return 'Equipo nuevo';
    };

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Departamento de TI
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Checklists de entrega de equipos
                    </h2>
                </div>

                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                    <Plus className="w-4 h-4" />
                    Iniciar nuevo checklist
                </button>
            </div>

            <div className="space-y-5">
                {checklists.length === 0 ? (
                    <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                        No hay checklists registrados todavía.
                    </div>
                ) : (
                    checklists.map((chk) => (
                        <div
                            key={chk.id}
                            className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
                        >
                            <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shrink-0">
                                        <ClipboardCheck className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-base font-bold text-white">
                                                {chk.hostname}
                                            </span>
                                            <span className="text-xs text-sky-300">
                                                · Asignado a: <strong className="text-white">{chk.employee_name}</strong>
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-300 mt-0.5">
                                            Escenario: {getScenarioLabel(chk.delivery_scenario)} · Serie: {chk.serial_number}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    {chk.overall_status === 'COMPLETED' ? (
                                        <span className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                                            Estado: completado
                                        </span>
                                    ) : (
                                        <span className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                                            Estado: en progreso
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white text-xs">
                                {STEP_GROUPS.map((group) => (
                                    <div
                                        key={group.title}
                                        className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5"
                                    >
                                        <div className="font-bold text-[#0B192C] border-b border-slate-200 pb-2">
                                            {group.title}
                                        </div>
                                        <div className="space-y-2">
                                            {group.items.map((item) => {
                                                const checked = Boolean(chk[item.key]);
                                                return (
                                                    <button
                                                        key={item.key}
                                                        onClick={() => handleToggleStep(chk, item.key)}
                                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-all active:scale-95 cursor-pointer ${checked
                                                                ? 'bg-blue-50/90 border-blue-300 text-[#0B192C] font-semibold'
                                                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                            }`}
                                                    >
                                                        <span>{item.label}</span>
                                                        <CheckCircle2
                                                            className={`w-4 h-4 shrink-0 ml-2 ${checked ? 'text-[#1D4ED8]' : 'text-slate-300'
                                                                }`}
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showCreateModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Iniciar nuevo checklist de entrega
                            </h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateChecklist} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Computadora *</label>
                                <select
                                    required
                                    value={newForm.computer_id}
                                    onChange={(e) => setNewForm({ ...newForm, computer_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="">-- Seleccionar computadora --</option>
                                    {computers.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.hostname} ({c.serial_number})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Empleado que recibe *</label>
                                <select
                                    required
                                    value={newForm.employee_id}
                                    onChange={(e) => setNewForm({ ...newForm, employee_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="">-- Seleccionar empleado --</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Escenario de entrega *</label>
                                <select
                                    value={newForm.delivery_scenario}
                                    onChange={(e) => setNewForm({ ...newForm, delivery_scenario: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="NEW_COMPUTER">Equipo nuevo</option>
                                    <option value="COMPUTER_CHANGE">Cambio de equipo</option>
                                    <option value="REASSIGNED_EX_EMPLOYEE">Equipo reasignado de ex-empleado</option>
                                    <option value="REASSIGNED_EX_INTERN">Equipo reasignado de practicante</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Crear checklist
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}