import React, { useState, useEffect } from 'react';
import {
    Server,
    HardDriveDownload,
    Plus,
    Cpu,
    Network,
    ShieldCheck,
    X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function ServersModule() {
    const currentUser = JSON.parse(localStorage.getItem('it_hub_user') || '{}');
    const isAdmin = currentUser?.role === 'ADMIN';

    const [servers, setServers] = useState([]);
    const [backupLogs, setBackupLogs] = useState([]);
    const [weeklyUpdates, setWeeklyUpdates] = useState([]);
    const [plants, setPlants] = useState([]);

    const [activeSubTab, setActiveSubTab] = useState('inventory');

    const [showServerModal, setShowServerModal] = useState(false);
    const [showBackupModal, setShowBackupModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);

    const [serverForm, setServerForm] = useState({
        hostname: '',
        ip_address: '',
        mac_address: '',
        brand: 'Dell',
        model: '',
        serial_number: '',
        operating_system: 'Windows Server 2022 Std',
        ram_gb: 64,
        processor: '',
        storage_capacity: '',
        server_role_and_apps: '',
        plant_id: 1,
        status: 'ONLINE',
        notes: '',
    });

    const [backupForm, setBackupForm] = useState({
        server_id: '',
        backup_date: new Date().toISOString().slice(0, 16),
        week_number: 44,
        tape_name: '',
        tape_number: '',
        drive_or_unit: '',
        backup_type: 'FULL',
        status: 'SUCCESS',
        notes: '',
    });

    const [updateForm, setUpdateForm] = useState({
        server_id: '',
        year: 2026,
        week_number: 44,
        maintenance_date: new Date().toISOString().split('T')[0],
        traffic_light_status: 'GREEN',
        performed_by: '',
        notes: '',
    });

    const loadData = async () => {
        try {
            const [srvRes, bkpRes, updRes, plantRes] = await Promise.all([
                fetch(`${API_BASE_URL}/servers`),
                fetch(`${API_BASE_URL}/servers/backups/logs`),
                fetch(`${API_BASE_URL}/servers/weekly-updates`),
                fetch(`${API_BASE_URL}/catalogs/plants`),
            ]);
            if (srvRes.ok) setServers(await srvRes.json());
            if (bkpRes.ok) setBackupLogs(await bkpRes.json());
            if (updRes.ok) setWeeklyUpdates(await updRes.json());
            if (plantRes.ok) setPlants(await plantRes.json());
        } catch {
            return;
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateServer = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/servers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...serverForm,
                    ram_gb: Number(serverForm.ram_gb),
                    plant_id: Number(serverForm.plant_id),
                }),
            });
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setShowServerModal(false);
    };

    const handleCreateBackupLog = async (e) => {
        e.preventDefault();
        try {
            const formattedDate = backupForm.backup_date.replace('T', ' ') + ':00';
            const res = await fetch(`${API_BASE_URL}/servers/backups/logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...backupForm,
                    server_id: Number(backupForm.server_id),
                    week_number: Number(backupForm.week_number),
                    backup_date: formattedDate,
                }),
            });
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setShowBackupModal(false);
    };

    const handleCreateWeeklyUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/servers/weekly-updates`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...updateForm,
                    server_id: Number(updateForm.server_id),
                    year: Number(updateForm.year),
                    week_number: Number(updateForm.week_number),
                }),
            });
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setShowUpdateModal(false);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Departamento de TI
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Servidores, respaldos y actualizaciones
                    </h2>
                </div>

                <div>
                    {activeSubTab === 'inventory' && isAdmin && (
                        <button
                            onClick={() => setShowServerModal(true)}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar servidor
                        </button>
                    )}
                    {activeSubTab === 'backups' && (
                        <button
                            onClick={() => setShowBackupModal(true)}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar respaldo en cinta
                        </button>
                    )}
                    {activeSubTab === 'updates' && (
                        <button
                            onClick={() => setShowUpdateModal(true)}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar revisión en semáforo
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl w-fit">
                <button
                    onClick={() => setActiveSubTab('inventory')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'inventory'
                            ? 'bg-[#0B192C] text-white'
                            : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Inventario de servidores ({servers.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('backups')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'backups'
                            ? 'bg-[#0B192C] text-white'
                            : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Bitácora de respaldos ({backupLogs.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('updates')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'updates'
                            ? 'bg-[#0B192C] text-white'
                            : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Semáforo de actualizaciones ({weeklyUpdates.length})
                </button>
            </div>

            {activeSubTab === 'inventory' && (
                <div className="space-y-4">
                    {servers.map((srv) => (
                        <div
                            key={srv.id}
                            className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden"
                        >
                            <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shrink-0">
                                        <Server className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-base font-bold text-white">{srv.hostname}</span>
                                            <span className="text-xs text-sky-300">
                                                · {srv.brand} {srv.model} · {srv.plant_name}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-300 font-mono mt-0.5">
                                            IP: <strong className="text-emerald-300">{srv.ip_address || 'S/I'}</strong> · Serie:{' '}
                                            <strong className="text-white">{srv.serial_number || 'N/A'}</strong>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    {srv.status === 'ONLINE' && (
                                        <span className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                                            Estado: en línea
                                        </span>
                                    )}
                                    {srv.status === 'REBOOT_REQUIRED' && (
                                        <span className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                                            Estado: requiere reinicio
                                        </span>
                                    )}
                                    {srv.status === 'OFFLINE' && (
                                        <span className="px-3 py-1 rounded-lg bg-red-500/20 border border-red-400/40 text-red-300 text-xs font-bold">
                                            Estado: fuera de línea
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white text-xs">
                                <div className="p-4 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1.5">
                                    <div className="font-bold text-[#1D4ED8] flex items-center gap-1.5">
                                        <ShieldCheck className="w-4 h-4" />
                                        <span>Rol y aplicaciones alojadas</span>
                                    </div>
                                    <div className="text-slate-900 font-semibold">{srv.server_role_and_apps}</div>
                                </div>

                                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                                    <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                                        <Cpu className="w-4 h-4 text-blue-600" />
                                        <span>Recursos de hardware</span>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Procesador: </span>
                                        <strong className="text-slate-900">{srv.processor || 'No especificado'}</strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">RAM / Almacenamiento: </span>
                                        <strong className="text-slate-900 font-mono">
                                            {srv.ram_gb} GB · {srv.storage_capacity || 'N/A'}
                                        </strong>
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                                    <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                                        <Network className="w-4 h-4 text-emerald-600" />
                                        <span>Sistema operativo y red</span>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Sistema operativo: </span>
                                        <strong className="text-slate-900">{srv.operating_system}</strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Dirección MAC: </span>
                                        <strong className="text-slate-900 font-mono">{srv.mac_address || 'N/A'}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeSubTab === 'backups' && (
                <div className="space-y-4">
                    {backupLogs.map((log) => (
                        <div
                            key={log.id}
                            className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
                        >
                            <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <HardDriveDownload className="w-5 h-5 text-sky-300" />
                                    <div>
                                        <span className="font-mono text-base font-bold text-white">{log.hostname}</span>
                                        <span className="text-xs text-sky-300 ml-2">
                                            · Semana {log.week_number} · Fecha: {String(log.backup_date).replace('T', ' ').slice(0, 16)}
                                        </span>
                                    </div>
                                </div>

                                <span
                                    className={`px-3 py-1 rounded-lg text-xs font-bold ${log.status === 'SUCCESS'
                                            ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                                            : log.status === 'WARNING'
                                                ? 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                                                : 'bg-red-500/20 border border-red-400/40 text-red-300'
                                        }`}
                                >
                                    {log.status === 'SUCCESS'
                                        ? 'Respaldo exitoso'
                                        : log.status === 'WARNING'
                                            ? 'Con advertencias'
                                            : 'Fallido'}
                                </span>
                            </div>

                            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white text-xs">
                                <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80">
                                    <span className="text-slate-500 block mb-0.5">Nombre y número de cinta:</span>
                                    <strong className="text-[#0B192C] font-mono text-sm">
                                        {log.tape_name} ({log.tape_number})
                                    </strong>
                                </div>
                                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                                    <span className="text-slate-500 block mb-0.5">Unidad o ruta respaldada:</span>
                                    <strong className="text-slate-900 font-mono text-sm">{log.drive_or_unit}</strong>
                                </div>
                                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                                    <span className="text-slate-500 block mb-0.5">Tipo de respaldo:</span>
                                    <strong className="text-[#1D4ED8] text-sm">{log.backup_type}</strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeSubTab === 'updates' && (
                <div className="space-y-4">
                    <div className="bg-white border-2 border-slate-300 rounded-xl p-4 flex flex-wrap items-center gap-4 text-xs">
                        <span className="font-bold text-[#0B192C]">Significado del semáforo:</span>
                        <span className="px-3 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold">
                            Verde: actualizado y en línea
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 font-bold">
                            Amarillo: actualizaciones listas (requiere reinicio)
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-red-100 border border-red-300 text-red-900 font-bold">
                            Rojo: servidor apagado o fallando
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {weeklyUpdates.map((upd) => (
                            <div
                                key={upd.id}
                                className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
                            >
                                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-mono text-base font-bold text-white">{upd.hostname}</div>
                                        <div className="text-xs text-sky-300">
                                            Semana {upd.week_number} ({upd.year}) · Fecha: {String(upd.maintenance_date).split('T')[0]}
                                        </div>
                                    </div>

                                    <div
                                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border ${upd.traffic_light_status === 'GREEN'
                                                ? 'bg-emerald-500 text-white border-emerald-300'
                                                : upd.traffic_light_status === 'YELLOW'
                                                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                                                    : 'bg-red-600 text-white border-red-300'
                                            }`}
                                    >
                                        {upd.traffic_light_status === 'GREEN'
                                            ? 'Semáforo verde'
                                            : upd.traffic_light_status === 'YELLOW'
                                                ? 'Semáforo amarillo'
                                                : 'Semáforo rojo'}
                                    </div>
                                </div>

                                <div className="p-4 bg-white text-xs space-y-1.5">
                                    <div>
                                        <span className="text-slate-500">Realizado por: </span>
                                        <strong className="text-slate-900">{upd.performed_by || 'Ingeniería TI'}</strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Notas: </span>
                                        <span className="text-slate-700">{upd.notes || 'Sin observaciones'}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {showServerModal && isAdmin && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">Registrar nuevo servidor</h3>
                            <button
                                onClick={() => setShowServerModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateServer} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Hostname *</label>
                                <input
                                    required
                                    value={serverForm.hostname}
                                    onChange={(e) => setServerForm({ ...serverForm, hostname: e.target.value })}
                                    placeholder="Ej. SRV-SQL-P2"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Dirección IP</label>
                                <input
                                    value={serverForm.ip_address}
                                    onChange={(e) => setServerForm({ ...serverForm, ip_address: e.target.value })}
                                    placeholder="192.168.10.15"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Marca</label>
                                <input
                                    value={serverForm.brand}
                                    onChange={(e) => setServerForm({ ...serverForm, brand: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Modelo</label>
                                <input
                                    value={serverForm.model}
                                    onChange={(e) => setServerForm({ ...serverForm, model: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de serie</label>
                                <input
                                    value={serverForm.serial_number}
                                    onChange={(e) => setServerForm({ ...serverForm, serial_number: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                <select
                                    value={serverForm.plant_id}
                                    onChange={(e) => setServerForm({ ...serverForm, plant_id: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    {plants.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Rol del servidor y aplicaciones alojadas *
                                </label>
                                <input
                                    required
                                    value={serverForm.server_role_and_apps}
                                    onChange={(e) => setServerForm({ ...serverForm, server_role_and_apps: e.target.value })}
                                    placeholder="Ej. Veeam Backup, Veritas, vDoc, Active Directory"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowServerModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Guardar servidor
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showBackupModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">Registrar respaldo en cinta</h3>
                            <button
                                onClick={() => setShowBackupModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateBackupLog} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Servidor *</label>
                                <select
                                    required
                                    value={backupForm.server_id}
                                    onChange={(e) => setBackupForm({ ...backupForm, server_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="">-- Seleccionar servidor --</option>
                                    {servers.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.hostname}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Fecha y hora *</label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={backupForm.backup_date}
                                    onChange={(e) => setBackupForm({ ...backupForm, backup_date: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de semana *</label>
                                <input
                                    type="number"
                                    required
                                    value={backupForm.week_number}
                                    onChange={(e) => setBackupForm({ ...backupForm, week_number: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nombre de cinta *</label>
                                <input
                                    required
                                    value={backupForm.tape_name}
                                    onChange={(e) => setBackupForm({ ...backupForm, tape_name: e.target.value })}
                                    placeholder="Ej. LTO8-SEM44"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de cinta *</label>
                                <input
                                    required
                                    value={backupForm.tape_number}
                                    onChange={(e) => setBackupForm({ ...backupForm, tape_number: e.target.value })}
                                    placeholder="Ej. TAPE-044"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Unidad respaldada *</label>
                                <input
                                    required
                                    value={backupForm.drive_or_unit}
                                    onChange={(e) => setBackupForm({ ...backupForm, drive_or_unit: e.target.value })}
                                    placeholder="Ej. D:\Compartidos"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tipo de respaldo *</label>
                                <select
                                    value={backupForm.backup_type}
                                    onChange={(e) => setBackupForm({ ...backupForm, backup_type: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="FULL">Completo (FULL)</option>
                                    <option value="INCREMENTAL">Incremental</option>
                                    <option value="PARTIAL">Parcial</option>
                                </select>
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowBackupModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Guardar respaldo
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showUpdateModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Registrar estado semanal de actualizaciones
                            </h3>
                            <button
                                onClick={() => setShowUpdateModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateWeeklyUpdate} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Servidor *</label>
                                <select
                                    required
                                    value={updateForm.server_id}
                                    onChange={(e) => setUpdateForm({ ...updateForm, server_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="">-- Seleccionar servidor --</option>
                                    {servers.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.hostname}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Año *</label>
                                <input
                                    type="number"
                                    required
                                    value={updateForm.year}
                                    onChange={(e) => setUpdateForm({ ...updateForm, year: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Semana del año (1-53) *</label>
                                <input
                                    type="number"
                                    required
                                    value={updateForm.week_number}
                                    onChange={(e) => setUpdateForm({ ...updateForm, week_number: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Color del semáforo *</label>
                                <select
                                    value={updateForm.traffic_light_status}
                                    onChange={(e) => setUpdateForm({ ...updateForm, traffic_light_status: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="GREEN">Verde (actualizado y en línea)</option>
                                    <option value="YELLOW">Amarillo (pendiente de reinicio)</option>
                                    <option value="RED">Rojo (apagado o con error)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Fecha de revisión *</label>
                                <input
                                    type="date"
                                    required
                                    value={updateForm.maintenance_date}
                                    onChange={(e) => setUpdateForm({ ...updateForm, maintenance_date: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowUpdateModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Guardar semáforo
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}