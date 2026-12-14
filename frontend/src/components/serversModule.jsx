import React, { useState, useEffect } from 'react';
import {
    Server,
    HardDriveDownload,
    CalendarClock,
    Plus,
    Cpu,
    Network,
    ShieldCheck,
    Pencil,
    X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function ServersModule() {
    const currentUser = JSON.parse(localStorage.getItem('it_hub_user') || '{"role":"ADMIN"}');
    const isAdmin = currentUser?.role === 'ADMIN';

    const [servers, setServers] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [backupLogs, setBackupLogs] = useState([]);
    const [weeklyUpdates, setWeeklyUpdates] = useState([]);
    const [plants, setPlants] = useState([]);

    const [activeSubTab, setActiveSubTab] = useState('inventory');
    const [formError, setFormError] = useState('');

    const [showServerModal, setShowServerModal] = useState(false);
    const [editingServerId, setEditingServerId] = useState(null);

    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingScheduleId, setEditingScheduleId] = useState(null);

    const [showBackupModal, setShowBackupModal] = useState(false);
    const [editingBackupId, setEditingBackupId] = useState(null);

    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [editingUpdateId, setEditingUpdateId] = useState(null);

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

    const [scheduleForm, setScheduleForm] = useState({
        server_id: '',
        drive_or_unit: '',
        frequency: 'WEEKLY',
        default_backup_type: 'INCREMENTAL',
        is_active: true,
        notes: '',
    });

    const [backupForm, setBackupForm] = useState({
        server_id: '',
        backup_date: new Date().toISOString().slice(0, 16),
        week_number: 1,
        tape_name: '',
        tape_number: '',
        drive_or_unit: '',
        backup_type: 'FULL',
        status: 'SUCCESS',
        notes: '',
    });

    const [updateForm, setUpdateForm] = useState({
        server_id: '',
        year: new Date().getFullYear(),
        week_number: 1,
        maintenance_date: new Date().toISOString().split('T')[0],
        traffic_light_status: 'GREEN',
        performed_by: currentUser?.full_name || '',
        notes: '',
    });

    const loadData = async () => {
        try {
            const [srvRes, schRes, bkpRes, updRes, plantRes] = await Promise.all([
                fetch(`${API_BASE_URL}/servers`),
                fetch(`${API_BASE_URL}/servers/backups/schedules`),
                fetch(`${API_BASE_URL}/servers/backups/logs`),
                fetch(`${API_BASE_URL}/servers/weekly-updates`),
                fetch(`${API_BASE_URL}/catalogs/plants`),
            ]);
            if (srvRes.ok) setServers(await srvRes.json());
            if (schRes.ok) setSchedules(await schRes.json());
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

    const handleOpenCreateServer = () => {
        setEditingServerId(null);
        setFormError('');
        setServerForm({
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
            plant_id: plants[0]?.id || 1,
            status: 'ONLINE',
            notes: '',
        });
        setShowServerModal(true);
    };

    const handleOpenEditServer = (srv) => {
        setEditingServerId(srv.id);
        setFormError('');
        setServerForm({
            hostname: srv.hostname || '',
            ip_address: srv.ip_address || '',
            mac_address: srv.mac_address || '',
            brand: srv.brand || '',
            model: srv.model || '',
            serial_number: srv.serial_number || '',
            operating_system: srv.operating_system || '',
            ram_gb: srv.ram_gb ?? 64,
            processor: srv.processor || '',
            storage_capacity: srv.storage_capacity || '',
            server_role_and_apps: srv.server_role_and_apps || '',
            plant_id: srv.plant_id || plants[0]?.id || 1,
            status: srv.status || 'ONLINE',
            notes: srv.notes || '',
        });
        setShowServerModal(true);
    };

    const handleSaveServer = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            const url = editingServerId
                ? `${API_BASE_URL}/servers/${editingServerId}`
                : `${API_BASE_URL}/servers`;
            const method = editingServerId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...serverForm,
                    ram_gb: serverForm.ram_gb ? Number(serverForm.ram_gb) : null,
                    plant_id: Number(serverForm.plant_id),
                }),
            });
            if (res.ok) {
                await loadData();
                setShowServerModal(false);
                setEditingServerId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar el servidor.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const handleOpenCreateSchedule = () => {
        setEditingScheduleId(null);
        setFormError('');
        setScheduleForm({
            server_id: servers[0]?.id ? String(servers[0].id) : '',
            drive_or_unit: '',
            frequency: 'WEEKLY',
            default_backup_type: 'INCREMENTAL',
            is_active: true,
            notes: '',
        });
        setShowScheduleModal(true);
    };

    const handleOpenEditSchedule = (sch) => {
        setEditingScheduleId(sch.id);
        setFormError('');
        setScheduleForm({
            server_id: String(sch.server_id || ''),
            drive_or_unit: sch.drive_or_unit || '',
            frequency: sch.frequency || 'WEEKLY',
            default_backup_type: sch.default_backup_type || 'INCREMENTAL',
            is_active: Boolean(sch.is_active),
            notes: sch.notes || '',
        });
        setShowScheduleModal(true);
    };

    const handleSaveSchedule = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            const url = editingScheduleId
                ? `${API_BASE_URL}/servers/backups/schedules/${editingScheduleId}`
                : `${API_BASE_URL}/servers/backups/schedules`;
            const method = editingScheduleId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...scheduleForm,
                    server_id: Number(scheduleForm.server_id),
                }),
            });
            if (res.ok) {
                await loadData();
                setShowScheduleModal(false);
                setEditingScheduleId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar la programación.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const handleOpenCreateBackup = () => {
        setEditingBackupId(null);
        setFormError('');
        setBackupForm({
            server_id: servers[0]?.id ? String(servers[0].id) : '',
            backup_date: new Date().toISOString().slice(0, 16),
            week_number: 1,
            tape_name: '',
            tape_number: '',
            drive_or_unit: '',
            backup_type: 'FULL',
            status: 'SUCCESS',
            notes: '',
        });
        setShowBackupModal(true);
    };

    const handleOpenEditBackup = (log) => {
        setEditingBackupId(log.id);
        setFormError('');
        setBackupForm({
            server_id: String(log.server_id || ''),
            backup_date: String(log.backup_date || '').replace(' ', 'T').slice(0, 16),
            week_number: Number(log.week_number || 1),
            tape_name: log.tape_name || '',
            tape_number: log.tape_number || '',
            drive_or_unit: log.drive_or_unit || '',
            backup_type: log.backup_type || 'FULL',
            status: log.status || 'SUCCESS',
            notes: log.notes || '',
        });
        setShowBackupModal(true);
    };

    const handleSaveBackupLog = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            const formattedDate =
                backupForm.backup_date.replace('T', ' ') + (backupForm.backup_date.length === 16 ? ':00' : '');
            const url = editingBackupId
                ? `${API_BASE_URL}/servers/backups/logs/${editingBackupId}`
                : `${API_BASE_URL}/servers/backups/logs`;
            const method = editingBackupId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...backupForm,
                    server_id: Number(backupForm.server_id),
                    week_number: Number(backupForm.week_number),
                    backup_date: formattedDate,
                }),
            });
            if (res.ok) {
                await loadData();
                setShowBackupModal(false);
                setEditingBackupId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar el registro de respaldo.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const handleOpenCreateUpdate = () => {
        setEditingUpdateId(null);
        setFormError('');
        setUpdateForm({
            server_id: servers[0]?.id ? String(servers[0].id) : '',
            year: new Date().getFullYear(),
            week_number: 1,
            maintenance_date: new Date().toISOString().split('T')[0],
            traffic_light_status: 'GREEN',
            performed_by: currentUser?.full_name || '',
            notes: '',
        });
        setShowUpdateModal(true);
    };

    const handleOpenEditUpdate = (upd) => {
        setEditingUpdateId(upd.id);
        setFormError('');
        setUpdateForm({
            server_id: String(upd.server_id || ''),
            year: Number(upd.year || new Date().getFullYear()),
            week_number: Number(upd.week_number || 1),
            maintenance_date: String(upd.maintenance_date || '').split('T')[0],
            traffic_light_status: upd.traffic_light_status || 'GREEN',
            performed_by: upd.performed_by || '',
            notes: upd.notes || '',
        });
        setShowUpdateModal(true);
    };

    const handleSaveWeeklyUpdate = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            const url = editingUpdateId
                ? `${API_BASE_URL}/servers/weekly-updates/${editingUpdateId}`
                : `${API_BASE_URL}/servers/weekly-updates`;
            const method = editingUpdateId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...updateForm,
                    server_id: Number(updateForm.server_id),
                    year: Number(updateForm.year),
                    week_number: Number(updateForm.week_number),
                }),
            });
            if (res.ok) {
                await loadData();
                setShowUpdateModal(false);
                setEditingUpdateId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar el registro del semáforo.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const getServerStatusBadge = (status) => {
        if (status === 'ONLINE') return { text: 'En línea', cls: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300' };
        if (status === 'REBOOT_REQUIRED') return { text: 'Requiere reinicio', cls: 'bg-amber-500/20 border-amber-400/40 text-amber-300' };
        if (status === 'MAINTENANCE') return { text: 'En mantenimiento', cls: 'bg-sky-500/20 border-sky-400/40 text-sky-300' };
        if (status === 'DECOMMISSIONED') return { text: 'Dado de baja', cls: 'bg-slate-500/20 border-slate-400/40 text-slate-300' };
        return { text: 'Fuera de línea', cls: 'bg-red-500/20 border-red-400/40 text-red-300' };
    };

    const getFrequencyLabel = (freq) => {
        if (freq === 'DAILY') return 'Diario';
        if (freq === 'MONTHLY') return 'Mensual';
        return 'Semanal';
    };

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Infraestructura crítica y continuidad operativa
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Servidores, respaldos Veeam y semáforo Windows Update
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                        Monitoreo de servidores, programación de respaldos, bitácora de cintas y estado semanal de parches.
                    </p>
                </div>

                <div>
                    {activeSubTab === 'inventory' && isAdmin && (
                        <button
                            onClick={handleOpenCreateServer}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar servidor
                        </button>
                    )}
                    {activeSubTab === 'schedules' && (
                        <button
                            onClick={handleOpenCreateSchedule}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Programar respaldo
                        </button>
                    )}
                    {activeSubTab === 'backups' && (
                        <button
                            onClick={handleOpenCreateBackup}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar respaldo en cinta
                        </button>
                    )}
                    {activeSubTab === 'updates' && (
                        <button
                            onClick={handleOpenCreateUpdate}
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
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'inventory' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Inventario de servidores ({servers.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('schedules')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'schedules' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Programación de respaldos ({schedules.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('backups')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'backups' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Bitácora Veeam ({backupLogs.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('updates')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'updates' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                        }`}
                >
                    Semáforo Windows Update ({weeklyUpdates.length})
                </button>
            </div>

            {activeSubTab === 'inventory' && (
                <div className="space-y-4">
                    {servers.map((srv) => {
                        const badge = getServerStatusBadge(srv.status);
                        return (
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

                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-lg border text-xs font-bold ${badge.cls}`}>
                                            {badge.text}
                                        </span>
                                        <button
                                            onClick={() => handleOpenEditServer(srv)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Editar
                                        </button>
                                    </div>
                                </div>

                                <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white text-xs">
                                    <div className="p-4 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1.5">
                                        <div className="font-bold text-[#1D4ED8] flex items-center gap-1.5">
                                            <ShieldCheck className="w-4 h-4" />
                                            <span>Rol y aplicaciones alojadas</span>
                                        </div>
                                        <div className="text-slate-900 font-semibold">{srv.server_role_and_apps}</div>
                                        {srv.notes && <div className="text-slate-600">Notas: {srv.notes}</div>}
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
                                                {srv.ram_gb || '—'} GB · {srv.storage_capacity || 'N/A'}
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
                                            <strong className="text-slate-900">{srv.operating_system || 'No especificado'}</strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Dirección MAC: </span>
                                            <strong className="text-slate-900 font-mono">{srv.mac_address || 'N/A'}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {activeSubTab === 'schedules' && (
                <div className="space-y-4">
                    {schedules.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            Aún no hay programaciones de respaldo registradas.
                        </div>
                    ) : (
                        schedules.map((sch) => (
                            <div
                                key={sch.id}
                                className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
                            >
                                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <CalendarClock className="w-5 h-5 text-sky-300" />
                                        <div>
                                            <span className="font-mono text-base font-bold text-white">{sch.hostname}</span>
                                            <span className="text-xs text-sky-300 ml-2">
                                                · Frecuencia: {getFrequencyLabel(sch.frequency)} · Tipo: {sch.default_backup_type}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`px-3 py-1 rounded-lg text-xs font-bold ${sch.is_active
                                                    ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                                                    : 'bg-slate-500/20 border border-slate-400/40 text-slate-300'
                                                }`}
                                        >
                                            {sch.is_active ? 'Activa' : 'Inactiva'}
                                        </span>
                                        <button
                                            onClick={() => handleOpenEditSchedule(sch)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Editar
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white text-xs">
                                    <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80">
                                        <span className="text-slate-500 block mb-0.5">Unidad o ruta programada:</span>
                                        <strong className="text-[#0B192C] font-mono text-sm">{sch.drive_or_unit}</strong>
                                    </div>
                                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                                        <span className="text-slate-500 block mb-0.5">Notas de programación:</span>
                                        <span className="text-slate-800">{sch.notes || 'Sin observaciones'}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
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

                                <div className="flex items-center gap-2">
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
                                    <button
                                        onClick={() => handleOpenEditBackup(log)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                        Editar
                                    </button>
                                </div>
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
                                    <span className="text-slate-500 block mb-0.5">Tipo y notas:</span>
                                    <strong className="text-[#1D4ED8] text-sm block">{log.backup_type}</strong>
                                    <span className="text-slate-600">{log.notes || 'Sin observaciones'}</span>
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
                            Rojo: servidor apagado o fallo de actualización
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

                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`px-3 py-1 rounded-lg text-xs font-bold border ${upd.traffic_light_status === 'GREEN'
                                                    ? 'bg-emerald-500 text-white border-emerald-300'
                                                    : upd.traffic_light_status === 'YELLOW'
                                                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                                                        : 'bg-red-600 text-white border-red-300'
                                                }`}
                                        >
                                            {upd.traffic_light_status === 'GREEN'
                                                ? 'Verde'
                                                : upd.traffic_light_status === 'YELLOW'
                                                    ? 'Amarillo'
                                                    : 'Rojo'}
                                        </div>
                                        <button
                                            onClick={() => handleOpenEditUpdate(upd)}
                                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                                            title="Editar revisión"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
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

            {showServerModal && (editingServerId !== null || isAdmin) && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                {editingServerId ? `Editar servidor: ${serverForm.hostname}` : 'Registrar nuevo servidor'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowServerModal(false);
                                    setEditingServerId(null);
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

                        <form onSubmit={handleSaveServer} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Hostname *</label>
                                <input
                                    required
                                    value={serverForm.hostname}
                                    onChange={(e) => setServerForm({ ...serverForm, hostname: e.target.value })}
                                    placeholder="Ej. SRV-SQL-P2"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Dirección IP</label>
                                <input
                                    value={serverForm.ip_address}
                                    onChange={(e) => setServerForm({ ...serverForm, ip_address: e.target.value })}
                                    placeholder="192.168.10.15"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Dirección MAC</label>
                                <input
                                    value={serverForm.mac_address}
                                    onChange={(e) => setServerForm({ ...serverForm, mac_address: e.target.value })}
                                    placeholder="00:25:90:FD:11:02"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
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
                                            {p.name} ({p.city})
                                        </option>
                                    ))}
                                </select>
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
                                    placeholder="Ej. PowerEdge R750 / VM Proxmox"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de serie</label>
                                <input
                                    value={serverForm.serial_number}
                                    onChange={(e) => setServerForm({ ...serverForm, serial_number: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Sistema operativo</label>
                                <input
                                    value={serverForm.operating_system}
                                    onChange={(e) => setServerForm({ ...serverForm, operating_system: e.target.value })}
                                    placeholder="Ej. Windows Server 2019 / 2022 Std"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Procesador</label>
                                <input
                                    value={serverForm.processor}
                                    onChange={(e) => setServerForm({ ...serverForm, processor: e.target.value })}
                                    placeholder="Ej. 2x Intel Xeon Silver 4314"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Memoria RAM (GB)</label>
                                <input
                                    type="number"
                                    value={serverForm.ram_gb}
                                    onChange={(e) => setServerForm({ ...serverForm, ram_gb: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Capacidad de almacenamiento</label>
                                <input
                                    value={serverForm.storage_capacity}
                                    onChange={(e) => setServerForm({ ...serverForm, storage_capacity: e.target.value })}
                                    placeholder="Ej. 24 TB RAID 10 / 500 GB NVMe"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Estado operativo</label>
                                <select
                                    value={serverForm.status}
                                    onChange={(e) => setServerForm({ ...serverForm, status: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="ONLINE">En línea (ONLINE)</option>
                                    <option value="REBOOT_REQUIRED">Requiere reinicio</option>
                                    <option value="MAINTENANCE">En mantenimiento</option>
                                    <option value="OFFLINE">Fuera de línea</option>
                                    <option value="DECOMMISSIONED">Dado de baja</option>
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

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Notas u observaciones</label>
                                <textarea
                                    rows={2}
                                    value={serverForm.notes}
                                    onChange={(e) => setServerForm({ ...serverForm, notes: e.target.value })}
                                    placeholder="Rack, hipervisor, credencial de iDRAC, observaciones..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowServerModal(false);
                                        setEditingServerId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    {editingServerId ? 'Guardar cambios' : 'Guardar servidor'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showScheduleModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                {editingScheduleId ? 'Editar programación de respaldo' : 'Nueva programación de respaldo'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowScheduleModal(false);
                                    setEditingScheduleId(null);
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

                        <form onSubmit={handleSaveSchedule} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Servidor *</label>
                                <select
                                    required
                                    value={scheduleForm.server_id}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, server_id: e.target.value })}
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

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Unidad o ruta a respaldar *</label>
                                <input
                                    required
                                    value={scheduleForm.drive_or_unit}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, drive_or_unit: e.target.value })}
                                    placeholder="Ej. D:\Datos_Compartidos o VM_Completa"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Frecuencia *</label>
                                <select
                                    value={scheduleForm.frequency}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="DAILY">Diario (DAILY)</option>
                                    <option value="WEEKLY">Semanal (WEEKLY)</option>
                                    <option value="MONTHLY">Mensual (MONTHLY)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tipo por defecto *</label>
                                <select
                                    value={scheduleForm.default_backup_type}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, default_backup_type: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="FULL">Completo (FULL)</option>
                                    <option value="INCREMENTAL">Incremental</option>
                                    <option value="PARTIAL">Parcial</option>
                                </select>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={scheduleForm.is_active}
                                        onChange={(e) => setScheduleForm({ ...scheduleForm, is_active: e.target.checked })}
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Programación activa</span>
                                </label>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Notas</label>
                                <input
                                    value={scheduleForm.notes}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                                    placeholder="Ej. Corre los viernes a las 22:00 hrs"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowScheduleModal(false);
                                        setEditingScheduleId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    {editingScheduleId ? 'Guardar cambios' : 'Guardar programación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showBackupModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                {editingBackupId ? 'Editar respaldo en cinta Veeam' : 'Registrar respaldo en cinta Veeam'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowBackupModal(false);
                                    setEditingBackupId(null);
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

                        <form onSubmit={handleSaveBackupLog} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de cinta *</label>
                                <input
                                    required
                                    value={backupForm.tape_number}
                                    onChange={(e) => setBackupForm({ ...backupForm, tape_number: e.target.value })}
                                    placeholder="Ej. TAPE-044"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Unidad respaldada *</label>
                                <input
                                    required
                                    value={backupForm.drive_or_unit}
                                    onChange={(e) => setBackupForm({ ...backupForm, drive_or_unit: e.target.value })}
                                    placeholder="Ej. D:\Compartidos"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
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

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Resultado del respaldo *</label>
                                <select
                                    value={backupForm.status}
                                    onChange={(e) => setBackupForm({ ...backupForm, status: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="SUCCESS">Exitoso (SUCCESS)</option>
                                    <option value="WARNING">Con advertencias (WARNING)</option>
                                    <option value="FAILED">Fallido (FAILED)</option>
                                </select>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Notas u observaciones</label>
                                <textarea
                                    rows={2}
                                    value={backupForm.notes}
                                    onChange={(e) => setBackupForm({ ...backupForm, notes: e.target.value })}
                                    placeholder="Detalles del respaldo, advertencias o ubicación de cinta..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowBackupModal(false);
                                        setEditingBackupId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    {editingBackupId ? 'Guardar cambios' : 'Guardar respaldo'}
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
                                {editingUpdateId ? 'Editar estado semanal de Windows Update' : 'Registrar estado semanal de Windows Update'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowUpdateModal(false);
                                    setEditingUpdateId(null);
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

                        <form onSubmit={handleSaveWeeklyUpdate} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Realizado por</label>
                                <input
                                    value={updateForm.performed_by}
                                    onChange={(e) => setUpdateForm({ ...updateForm, performed_by: e.target.value })}
                                    placeholder="Nombre del ingeniero TI"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Notas u observaciones</label>
                                <input
                                    value={updateForm.notes}
                                    onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                                    placeholder="Ej. Parches acumulativos instalados, reinicio programado el domingo"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowUpdateModal(false);
                                        setEditingUpdateId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    {editingUpdateId ? 'Guardar cambios' : 'Guardar semáforo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}