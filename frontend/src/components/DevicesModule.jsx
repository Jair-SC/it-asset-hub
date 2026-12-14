import React, { useState, useEffect } from 'react';
import {
    Smartphone,
    Printer,
    Search,
    Plus,
    User,
    ShieldCheck,
    Network,
    History,
    Pencil,
    X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function DevicesModule({ section = 'mobiles' }) {
    const currentUser = JSON.parse(localStorage.getItem('it_hub_user') || '{"role":"ADMIN"}');
    const isAdmin = currentUser?.role === 'ADMIN';

    const [mobiles, setMobiles] = useState([]);
    const [printers, setPrinters] = useState([]);
    const [pins, setPins] = useState([]);
    const [plants, setPlants] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [mobileFilter, setMobileFilter] = useState('ALL');
    const [printerSubTab, setPrinterSubTab] = useState('printers');
    const [printerFilter, setPrinterFilter] = useState('ALL');
    const [pinFilter, setPinFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [formError, setFormError] = useState('');

    const [showMobileModal, setShowMobileModal] = useState(false);
    const [editingMobileId, setEditingMobileId] = useState(null);
    const [assignMobileItem, setAssignMobileItem] = useState(null);
    const [historyMobileItem, setHistoryMobileItem] = useState(null);
    const [mobileHistory, setMobileHistory] = useState([]);

    const [showPrinterModal, setShowPrinterModal] = useState(false);
    const [editingPrinterId, setEditingPrinterId] = useState(null);

    const [showPinModal, setShowPinModal] = useState(false);
    const [editingPinId, setEditingPinId] = useState(null);
    const [assignPinItem, setAssignPinItem] = useState(null);
    const [historyPinItem, setHistoryPinItem] = useState(null);
    const [pinHistory, setPinHistory] = useState([]);

    const [mobileForm, setMobileForm] = useState({
        device_category: 'CELLPHONE',
        hostname_or_tag: '',
        brand: 'Samsung',
        model: '',
        serial_number: '',
        phone_number: '',
        imei: '',
        associated_account: '',
        mac_address: '',
        has_belt: false,
        has_protector: true,
        plant_id: 1,
        department_id: '',
        current_employee_id: '',
        status: 'IT_ROOM',
        notes: '',
    });

    const [assignMobileForm, setAssignMobileForm] = useState({
        new_employee_id: '',
        return_reason: 'CHANGE',
        assigned_by: currentUser?.full_name || 'Ingeniería TI',
        responsive_letter_signed: true,
        responsive_letter_nas: true,
        notes: '',
    });

    const [printerForm, setPrinterForm] = useState({
        printer_category: 'STANDARD',
        name: '',
        plant_id: 1,
        department_id: '',
        ip_address: '',
        print_server: '',
        brand: 'Ricoh',
        model: '',
        serial_number: '',
        cartridge_or_ribbon: '',
        is_color: false,
        ownership_type: 'OWNED',
        dpi: '',
        status: 'ACTIVE',
        comments: '',
    });

    const [pinForm, setPinForm] = useState({
        pin_code: '',
        plant_id: 1,
        current_employee_id: '',
        allow_color_p2: false,
        allow_color_p3: false,
        status: 'AVAILABLE',
        notes: '',
    });

    const [assignPinForm, setAssignPinForm] = useState({
        new_employee_id: '',
        allow_color_p2: false,
        allow_color_p3: false,
        notes: '',
    });

    const loadData = async () => {
        try {
            const [mobRes, prnRes, pinRes, plantRes, deptRes, empRes] = await Promise.all([
                fetch(`${API_BASE_URL}/devices/mobiles`),
                fetch(`${API_BASE_URL}/devices/printers`),
                fetch(`${API_BASE_URL}/devices/pins`),
                fetch(`${API_BASE_URL}/catalogs/plants`),
                fetch(`${API_BASE_URL}/catalogs/departments`),
                fetch(`${API_BASE_URL}/employees`),
            ]);
            if (mobRes.ok) setMobiles(await mobRes.json());
            if (prnRes.ok) setPrinters(await prnRes.json());
            if (pinRes.ok) setPins(await pinRes.json());
            if (plantRes.ok) setPlants(await plantRes.json());
            if (deptRes.ok) setDepartments(await deptRes.json());
            if (empRes.ok) setEmployees(await empRes.json());
        } catch {
            return;
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleOpenCreateMobile = () => {
        setEditingMobileId(null);
        setFormError('');
        setMobileForm({
            device_category: 'CELLPHONE',
            hostname_or_tag: '',
            brand: 'Samsung',
            model: '',
            serial_number: '',
            phone_number: '',
            imei: '',
            associated_account: '',
            mac_address: '',
            has_belt: false,
            has_protector: true,
            plant_id: plants[0]?.id || 1,
            department_id: '',
            current_employee_id: '',
            status: 'IT_ROOM',
            notes: '',
        });
        setShowMobileModal(true);
    };

    const handleOpenEditMobile = (mob) => {
        setEditingMobileId(mob.id);
        setFormError('');
        setMobileForm({
            device_category: mob.device_category || 'CELLPHONE',
            hostname_or_tag: mob.hostname_or_tag || '',
            brand: mob.brand || '',
            model: mob.model || '',
            serial_number: mob.serial_number || '',
            phone_number: mob.phone_number || '',
            imei: mob.imei || '',
            associated_account: mob.associated_account || '',
            mac_address: mob.mac_address || '',
            has_belt: Boolean(mob.has_belt),
            has_protector: Boolean(mob.has_protector),
            plant_id: mob.plant_id || plants[0]?.id || 1,
            department_id: mob.department_id ? String(mob.department_id) : '',
            current_employee_id: mob.current_employee_id ? String(mob.current_employee_id) : '',
            status: mob.status || 'IT_ROOM',
            notes: mob.notes || '',
        });
        setShowMobileModal(true);
    };

    const handleSaveMobile = async (e) => {
        e.preventDefault();
        setFormError('');
        const resolvedStatus = mobileForm.current_employee_id
            ? mobileForm.status === 'IT_ROOM'
                ? 'ASSIGNED'
                : mobileForm.status
            : mobileForm.status === 'ASSIGNED'
                ? 'IT_ROOM'
                : mobileForm.status;

        try {
            const url = editingMobileId
                ? `${API_BASE_URL}/devices/mobiles/${editingMobileId}`
                : `${API_BASE_URL}/devices/mobiles`;
            const method = editingMobileId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...mobileForm,
                    plant_id: Number(mobileForm.plant_id),
                    department_id: mobileForm.department_id ? Number(mobileForm.department_id) : null,
                    current_employee_id: mobileForm.current_employee_id ? Number(mobileForm.current_employee_id) : null,
                    status: resolvedStatus,
                }),
            });
            if (res.ok) {
                await loadData();
                setShowMobileModal(false);
                setEditingMobileId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar el dispositivo.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const handleAssignMobile = async (e) => {
        e.preventDefault();
        if (!assignMobileItem || !assignMobileForm.new_employee_id) return;
        try {
            const res = await fetch(`${API_BASE_URL}/devices/mobiles/${assignMobileItem.id}/assign`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...assignMobileForm,
                    new_employee_id: Number(assignMobileForm.new_employee_id),
                }),
            });
            if (res.ok) {
                await loadData();
                setAssignMobileItem(null);
            }
        } catch {
            return;
        }
    };

    const handleOpenMobileHistory = async (mob) => {
        setHistoryMobileItem(mob);
        try {
            const res = await fetch(`${API_BASE_URL}/devices/mobiles/${mob.id}/history`);
            if (res.ok) setMobileHistory(await res.json());
            else setMobileHistory([]);
        } catch {
            setMobileHistory([]);
        }
    };

    const handleOpenCreatePrinter = () => {
        setEditingPrinterId(null);
        setFormError('');
        setPrinterForm({
            printer_category: 'STANDARD',
            name: '',
            plant_id: plants[0]?.id || 1,
            department_id: '',
            ip_address: '',
            print_server: '',
            brand: 'Ricoh',
            model: '',
            serial_number: '',
            cartridge_or_ribbon: '',
            is_color: false,
            ownership_type: 'OWNED',
            dpi: '',
            status: 'ACTIVE',
            comments: '',
        });
        setShowPrinterModal(true);
    };

    const handleOpenEditPrinter = (prn) => {
        setEditingPrinterId(prn.id);
        setFormError('');
        setPrinterForm({
            printer_category: prn.printer_category || 'STANDARD',
            name: prn.name || '',
            plant_id: prn.plant_id || plants[0]?.id || 1,
            department_id: prn.department_id ? String(prn.department_id) : '',
            ip_address: prn.ip_address || '',
            print_server: prn.print_server || '',
            brand: prn.brand || '',
            model: prn.model || '',
            serial_number: prn.serial_number || '',
            cartridge_or_ribbon: prn.cartridge_or_ribbon || '',
            is_color: Boolean(prn.is_color),
            ownership_type: prn.ownership_type || 'OWNED',
            dpi: prn.dpi ? String(prn.dpi) : '',
            status: prn.status || 'ACTIVE',
            comments: prn.comments || '',
        });
        setShowPrinterModal(true);
    };

    const handleSavePrinter = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            const url = editingPrinterId
                ? `${API_BASE_URL}/devices/printers/${editingPrinterId}`
                : `${API_BASE_URL}/devices/printers`;
            const method = editingPrinterId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...printerForm,
                    plant_id: Number(printerForm.plant_id),
                    department_id: printerForm.department_id ? Number(printerForm.department_id) : null,
                    dpi: printerForm.dpi ? Number(printerForm.dpi) : null,
                }),
            });
            if (res.ok) {
                await loadData();
                setShowPrinterModal(false);
                setEditingPrinterId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar la impresora.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const handleOpenCreatePin = () => {
        setEditingPinId(null);
        setFormError('');
        setPinForm({
            pin_code: '',
            plant_id: plants[0]?.id || 1,
            current_employee_id: '',
            allow_color_p2: false,
            allow_color_p3: false,
            status: 'AVAILABLE',
            notes: '',
        });
        setShowPinModal(true);
    };

    const handleOpenEditPin = (pin) => {
        setEditingPinId(pin.id);
        setFormError('');
        setPinForm({
            pin_code: pin.pin_code || '',
            plant_id: pin.plant_id || plants[0]?.id || 1,
            current_employee_id: pin.current_employee_id ? String(pin.current_employee_id) : '',
            allow_color_p2: Boolean(pin.allow_color_p2),
            allow_color_p3: Boolean(pin.allow_color_p3),
            status: pin.status || 'AVAILABLE',
            notes: pin.notes || '',
        });
        setShowPinModal(true);
    };

    const handleSavePin = async (e) => {
        e.preventDefault();
        setFormError('');
        const resolvedStatus = pinForm.current_employee_id
            ? pinForm.status === 'AVAILABLE'
                ? 'ASSIGNED'
                : pinForm.status
            : pinForm.status === 'ASSIGNED'
                ? 'AVAILABLE'
                : pinForm.status;

        try {
            const url = editingPinId
                ? `${API_BASE_URL}/devices/pins/${editingPinId}`
                : `${API_BASE_URL}/devices/pins`;
            const method = editingPinId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...pinForm,
                    plant_id: Number(pinForm.plant_id),
                    current_employee_id: pinForm.current_employee_id ? Number(pinForm.current_employee_id) : null,
                    status: resolvedStatus,
                }),
            });
            if (res.ok) {
                await loadData();
                setShowPinModal(false);
                setEditingPinId(null);
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || 'No se pudo guardar el código PIN.');
            }
        } catch {
            setFormError('Error de conexión con el servidor.');
        }
    };

    const handleAssignPin = async (e) => {
        e.preventDefault();
        if (!assignPinItem || !assignPinForm.new_employee_id) return;
        try {
            const res = await fetch(`${API_BASE_URL}/devices/pins/${assignPinItem.id}/assign`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...assignPinForm,
                    new_employee_id: Number(assignPinForm.new_employee_id),
                }),
            });
            if (res.ok) {
                await loadData();
                setAssignPinItem(null);
            }
        } catch {
            return;
        }
    };

    const handleOpenPinHistory = async (pin) => {
        setHistoryPinItem(pin);
        try {
            const res = await fetch(`${API_BASE_URL}/devices/pins/${pin.id}/history`);
            if (res.ok) setPinHistory(await res.json());
            else setPinHistory([]);
        } catch {
            setPinHistory([]);
        }
    };

    const filteredMobiles = mobiles.filter((m) => {
        if (mobileFilter === 'CELLPHONE' && m.device_category !== 'CELLPHONE') return false;
        if (mobileFilter === 'HANDHELD' && m.device_category !== 'HANDHELD') return false;
        if (mobileFilter === 'IT_ROOM' && m.status !== 'IT_ROOM') return false;

        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
            m.hostname_or_tag?.toLowerCase().includes(q) ||
            m.brand?.toLowerCase().includes(q) ||
            m.model?.toLowerCase().includes(q) ||
            m.serial_number?.toLowerCase().includes(q) ||
            m.phone_number?.toLowerCase().includes(q) ||
            m.imei?.toLowerCase().includes(q) ||
            m.current_employee_name?.toLowerCase().includes(q)
        );
    });

    const filteredPrinters = printers.filter((p) => {
        if (printerFilter === 'STANDARD' && p.printer_category !== 'STANDARD') return false;
        if (printerFilter === 'ZEBRA' && p.printer_category !== 'ZEBRA') return false;
        if (printerFilter === 'RENTED' && p.ownership_type !== 'RENTED') return false;

        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
            p.name?.toLowerCase().includes(q) ||
            p.brand?.toLowerCase().includes(q) ||
            p.model?.toLowerCase().includes(q) ||
            p.serial_number?.toLowerCase().includes(q) ||
            p.ip_address?.toLowerCase().includes(q) ||
            p.department_name?.toLowerCase().includes(q)
        );
    });

    const filteredPins = pins.filter((pin) => {
        if (pinFilter === 'AVAILABLE' && pin.status !== 'AVAILABLE') return false;
        if (pinFilter === 'COLOR_P2' && !pin.allow_color_p2) return false;
        if (pinFilter === 'COLOR_P3' && !pin.allow_color_p3) return false;

        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
            pin.pin_code?.toLowerCase().includes(q) ||
            pin.current_employee_name?.toLowerCase().includes(q) ||
            pin.last_ex_user_name?.toLowerCase().includes(q)
        );
    });

    const getStatusLabel = (status) => {
        const map = {
            ASSIGNED: 'Asignado',
            IT_ROOM: 'Almacén TI',
            ACTIVE: 'Activa',
            MAINTENANCE: 'Mantenimiento',
            BROKEN: 'Dañado',
            FOR_DESTRUCTION: 'Para destrucción',
            DESTROYED: 'Destruido',
            AVAILABLE: 'Disponible',
            DISABLED: 'Deshabilitado',
        };
        return map[status] || status;
    };

    if (section === 'mobiles') {
        return (
            <div className="space-y-6">
                <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                            Telefonía móvil y escáneres industriales
                        </div>
                        <h2 className="text-xl font-bold text-[#0B192C]">
                            Inventario de celulares y handhelds
                        </h2>
                        <p className="text-xs text-slate-600 mt-0.5">
                            Control de líneas telefónicas, IMEI, cuentas asociadas, dirección MAC, correas y protectores.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="relative flex-1 sm:w-72">
                            <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Buscar por serie, IMEI, teléfono, usuario..."
                                className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#F4F8FD] border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white text-slate-900 transition-colors"
                            />
                        </div>

                        {isAdmin && (
                            <button
                                onClick={handleOpenCreateMobile}
                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 hover:-translate-y-0.5 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                            >
                                <Plus className="w-4 h-4" />
                                Registrar dispositivo
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl w-fit">
                    {[
                        { id: 'ALL', label: `Todos (${mobiles.length})` },
                        { id: 'CELLPHONE', label: 'Celulares' },
                        { id: 'HANDHELD', label: 'Handhelds (escáneres)' },
                        { id: 'IT_ROOM', label: 'En almacén (IT ROOM)' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setMobileFilter(tab.id)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${mobileFilter === tab.id
                                    ? 'bg-[#0B192C] text-white shadow-xs'
                                    : 'text-slate-600 hover:bg-[#EEF4FB] hover:text-[#0B192C]'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    {filteredMobiles.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            No se encontraron celulares o handhelds con ese criterio.
                        </div>
                    ) : (
                        filteredMobiles.map((mob) => (
                            <div
                                key={mob.id}
                                className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden transition-all"
                            >
                                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="flex items-center gap-3.5">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shrink-0">
                                            <Smartphone className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-base font-bold text-white">
                                                    {mob.hostname_or_tag || mob.serial_number}
                                                </span>
                                                <span className="text-xs text-sky-300 font-medium">
                                                    · {mob.device_category === 'HANDHELD' ? 'Handheld' : 'Celular'} · {mob.brand} {mob.model}
                                                </span>
                                            </div>
                                            <div className="text-xs text-slate-300 font-mono mt-0.5">
                                                Serie: <strong className="text-white">{mob.serial_number}</strong>
                                                {mob.imei && <span> · IMEI: {mob.imei}</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold text-emerald-300">
                                            {getStatusLabel(mob.status)}
                                        </div>

                                        <button
                                            onClick={() => handleOpenEditMobile(mob)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Editar
                                        </button>

                                        <button
                                            onClick={() => {
                                                setAssignMobileItem(mob);
                                                setAssignMobileForm({
                                                    new_employee_id: '',
                                                    return_reason: 'CHANGE',
                                                    assigned_by: currentUser?.full_name || 'Ingeniería TI',
                                                    responsive_letter_signed: true,
                                                    responsive_letter_nas: true,
                                                    notes: '',
                                                });
                                            }}
                                            className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                        >
                                            Asignar / Cambiar
                                        </button>

                                        <button
                                            onClick={() => handleOpenMobileHistory(mob)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-200 text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                        >
                                            <History className="w-3.5 h-3.5" />
                                            Ex-usuarios
                                        </button>
                                    </div>
                                </div>

                                <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white text-xs">
                                    <div className="p-4 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1.5">
                                        <div className="font-bold text-[#1D4ED8] flex items-center gap-1.5">
                                            <User className="w-4 h-4" />
                                            <span>Asignación y ubicación</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Usuario actual: </span>
                                            <strong className="text-[#0B192C] text-sm">
                                                {mob.current_employee_name || 'En almacén (IT ROOM)'}
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Planta y área: </span>
                                            <strong className="text-slate-800">
                                                {mob.plant_name} · {mob.department_name || 'Stock TI'}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                                        <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                                            <Network className="w-4 h-4 text-blue-600" />
                                            <span>Línea, cuenta y red</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Número telefónico: </span>
                                            <strong className="text-slate-900 font-mono">
                                                {mob.phone_number || 'No aplica'}
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Cuenta asociada / MAC: </span>
                                            <strong className="text-slate-900 font-mono">
                                                {mob.associated_account || 'S/C'} {mob.mac_address ? `· ${mob.mac_address}` : ''}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                                        <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                            <span>Accesorios y notas</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Protector / correa: </span>
                                            <strong className="text-slate-900">
                                                {mob.has_protector ? 'Con protector' : 'Sin protector'} · {mob.has_belt ? 'Con correa' : 'Sin correa'}
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Notas: </span>
                                            <span className="text-slate-700">{mob.notes || 'Sin observaciones'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {showMobileModal && (editingMobileId !== null || isAdmin) && (
                    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                        <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    {editingMobileId ? 'Editar celular o handheld' : 'Registrar nuevo celular o handheld'}
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowMobileModal(false);
                                        setEditingMobileId(null);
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

                            <form onSubmit={handleSaveMobile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Categoría *</label>
                                    <select
                                        value={mobileForm.device_category}
                                        onChange={(e) => setMobileForm({ ...mobileForm, device_category: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="CELLPHONE">Celular corporativo</option>
                                        <option value="HANDHELD">Handheld (escáner)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Etiqueta o hostname</label>
                                    <input
                                        value={mobileForm.hostname_or_tag}
                                        onChange={(e) => setMobileForm({ ...mobileForm, hostname_or_tag: e.target.value })}
                                        placeholder="Ej. CEL-MX-05 o HH-P2-08"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Marca *</label>
                                    <input
                                        required
                                        value={mobileForm.brand}
                                        onChange={(e) => setMobileForm({ ...mobileForm, brand: e.target.value })}
                                        placeholder="Samsung, Motorola, Keyence, Zebra..."
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Modelo *</label>
                                    <input
                                        required
                                        value={mobileForm.model}
                                        onChange={(e) => setMobileForm({ ...mobileForm, model: e.target.value })}
                                        placeholder="Ej. Galaxy A54 / BT-A700"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Número de serie *</label>
                                    <input
                                        required
                                        value={mobileForm.serial_number}
                                        onChange={(e) => setMobileForm({ ...mobileForm, serial_number: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">IMEI (si es celular)</label>
                                    <input
                                        value={mobileForm.imei}
                                        onChange={(e) => setMobileForm({ ...mobileForm, imei: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Número telefónico</label>
                                    <input
                                        value={mobileForm.phone_number}
                                        onChange={(e) => setMobileForm({ ...mobileForm, phone_number: e.target.value })}
                                        placeholder="Ej. 444-812-9001"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Cuenta asociada</label>
                                    <input
                                        value={mobileForm.associated_account}
                                        onChange={(e) => setMobileForm({ ...mobileForm, associated_account: e.target.value })}
                                        placeholder="Correo corporativo o usuario de escáner"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Dirección MAC</label>
                                    <input
                                        value={mobileForm.mac_address}
                                        onChange={(e) => setMobileForm({ ...mobileForm, mac_address: e.target.value })}
                                        placeholder="Ej. A4:5E:60:C1:09:11"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                    <select
                                        value={mobileForm.plant_id}
                                        onChange={(e) => setMobileForm({ ...mobileForm, plant_id: Number(e.target.value) })}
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
                                    <label className="block font-semibold text-slate-700 mb-1">Departamento</label>
                                    <select
                                        value={mobileForm.department_id}
                                        onChange={(e) => setMobileForm({ ...mobileForm, department_id: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="">-- Sin departamento (Stock TI) --</option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Estado del dispositivo</label>
                                    <select
                                        value={mobileForm.status}
                                        onChange={(e) => setMobileForm({ ...mobileForm, status: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="IT_ROOM">En almacén (IT ROOM)</option>
                                        <option value="ASSIGNED">Asignado</option>
                                        <option value="MAINTENANCE">En mantenimiento</option>
                                        <option value="BROKEN">Dañado</option>
                                        <option value="FOR_DESTRUCTION">Para destrucción</option>
                                        <option value="DESTROYED">Destruido</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block font-semibold text-slate-700 mb-1">
                                        Empleado asignado (dejar vacío si entra a stock IT ROOM)
                                    </label>
                                    <select
                                        value={mobileForm.current_employee_id}
                                        onChange={(e) => setMobileForm({ ...mobileForm, current_employee_id: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="">-- Guardar en almacén (IT ROOM) --</option>
                                        {employees.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.full_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={mobileForm.has_protector}
                                            onChange={(e) => setMobileForm({ ...mobileForm, has_protector: e.target.checked })}
                                            className="w-4 h-4 accent-[#1D4ED8]"
                                        />
                                        <span>Cuenta con protector / funda</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={mobileForm.has_belt}
                                            onChange={(e) => setMobileForm({ ...mobileForm, has_belt: e.target.checked })}
                                            className="w-4 h-4 accent-[#1D4ED8]"
                                        />
                                        <span>Incluye correa (handheld)</span>
                                    </label>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block font-semibold text-slate-700 mb-1">Notas u observaciones</label>
                                    <textarea
                                        rows={2}
                                        value={mobileForm.notes}
                                        onChange={(e) => setMobileForm({ ...mobileForm, notes: e.target.value })}
                                        placeholder="Plan telefónico, accesorios incluidos, estado físico..."
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowMobileModal(false);
                                            setEditingMobileId(null);
                                        }}
                                        className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] cursor-pointer"
                                    >
                                        {editingMobileId ? 'Guardar cambios' : 'Guardar dispositivo'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {assignMobileItem && (
                    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                        <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Asignar dispositivo: {assignMobileItem.hostname_or_tag || assignMobileItem.serial_number}
                                </h3>
                                <button
                                    onClick={() => setAssignMobileItem(null)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleAssignMobile} className="space-y-4 text-xs">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Empleado que recibe *</label>
                                    <select
                                        required
                                        value={assignMobileForm.new_employee_id}
                                        onChange={(e) => setAssignMobileForm({ ...assignMobileForm, new_employee_id: e.target.value })}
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

                                {assignMobileItem.current_employee_name && (
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">
                                            Motivo de devolución de {assignMobileItem.current_employee_name}
                                        </label>
                                        <select
                                            value={assignMobileForm.return_reason}
                                            onChange={(e) => setAssignMobileForm({ ...assignMobileForm, return_reason: e.target.value })}
                                            className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                        >
                                            <option value="CHANGE">CHANGE (Cambio de equipo)</option>
                                            <option value="UPGRADE">UPGRADE (Renovación)</option>
                                            <option value="TERMINATION">TERMINATION (Baja de personal)</option>
                                            <option value="DAMAGED">DAMAGED (Daño)</option>
                                            <option value="LOST">LOST (Extravío)</option>
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Asignado por</label>
                                    <input
                                        value={assignMobileForm.assigned_by}
                                        onChange={(e) => setAssignMobileForm({ ...assignMobileForm, assigned_by: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div className="p-3.5 rounded-lg bg-[#F0F7FF] border border-blue-200 space-y-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={assignMobileForm.responsive_letter_signed}
                                            onChange={(e) => setAssignMobileForm({ ...assignMobileForm, responsive_letter_signed: e.target.checked })}
                                            className="w-4 h-4 accent-[#1D4ED8]"
                                        />
                                        <span className="font-semibold text-slate-800">Carta responsiva física firmada</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={assignMobileForm.responsive_letter_nas}
                                            onChange={(e) => setAssignMobileForm({ ...assignMobileForm, responsive_letter_nas: e.target.checked })}
                                            className="w-4 h-4 accent-[#1D4ED8]"
                                        />
                                        <span className="font-semibold text-slate-800">Responsiva escaneada y subida al NAS</span>
                                    </label>
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Notas de entrega</label>
                                    <textarea
                                        rows={2}
                                        value={assignMobileForm.notes}
                                        onChange={(e) => setAssignMobileForm({ ...assignMobileForm, notes: e.target.value })}
                                        placeholder="Ej. Entregado con cargador y funda nueva..."
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => setAssignMobileItem(null)}
                                        className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                    >
                                        Confirmar asignación
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {historyMobileItem && (
                    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                        <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl">
                            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                                <div>
                                    <h3 className="text-base font-bold text-[#0B192C]">
                                        Historial de ex-usuarios: {historyMobileItem.hostname_or_tag || historyMobileItem.serial_number}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        {historyMobileItem.brand} {historyMobileItem.model} · Serie: {historyMobileItem.serial_number}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setHistoryMobileItem(null)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-3 max-h-80 overflow-y-auto text-xs">
                                {mobileHistory.length === 0 ? (
                                    <p className="text-slate-500 py-4 text-center">
                                        Este dispositivo aún no tiene historial de asignaciones registrado.
                                    </p>
                                ) : (
                                    mobileHistory.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`p-4 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${item.is_current ? 'bg-[#F0F7FF] border-blue-300' : 'bg-slate-50 border-slate-200'
                                                }`}
                                        >
                                            <div>
                                                <div className="font-bold text-sm text-[#0B192C]">
                                                    {item.employee_name}{' '}
                                                    <span className="font-normal text-xs text-slate-500">
                                                        · {item.department_name || 'Sin departamento'}
                                                    </span>
                                                </div>
                                                <div className="text-slate-600 font-mono mt-0.5">
                                                    Entregado: {String(item.assigned_date).split('T')[0]}
                                                    {item.returned_date
                                                        ? ` → Devuelto: ${String(item.returned_date).split('T')[0]} (${item.return_reason || 'N/A'})`
                                                        : ' → En uso actualmente'}
                                                </div>
                                                {item.notes && <div className="text-slate-500 mt-1">Notas: {item.notes}</div>}
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold text-[#1D4ED8]">
                                                    {item.is_current ? 'Usuario actual' : 'Ex-usuario'}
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

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Servicios de impresión y control de acceso
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Impresoras, etiquetadoras Zebra y PINs de usuario
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                        Administración de direcciones IP, tóners/ribbons, resolución DPI y reciclaje de códigos PIN.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative flex-1 sm:w-72">
                        <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar impresora, IP, serie o código PIN..."
                            className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#F4F8FD] border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white text-slate-900"
                        />
                    </div>

                    {printerSubTab === 'printers' ? (
                        isAdmin && (
                            <button
                                onClick={handleOpenCreatePrinter}
                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                            >
                                <Plus className="w-4 h-4" />
                                Registrar impresora
                            </button>
                        )
                    ) : (
                        <button
                            onClick={handleOpenCreatePin}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar código PIN
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl">
                    <button
                        onClick={() => setPrinterSubTab('printers')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${printerSubTab === 'printers' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                            }`}
                    >
                        Impresoras de oficina y Zebra ({printers.length})
                    </button>
                    <button
                        onClick={() => setPrinterSubTab('pins')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${printerSubTab === 'pins' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                            }`}
                    >
                        PINs de impresión y reciclaje ({pins.length})
                    </button>
                </div>

                {printerSubTab === 'printers' ? (
                    <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border-2 border-slate-300/80 rounded-xl">
                        {[
                            { id: 'ALL', label: 'Todas' },
                            { id: 'STANDARD', label: 'Estándar / multifuncionales' },
                            { id: 'ZEBRA', label: 'Etiquetadoras Zebra' },
                            { id: 'RENTED', label: 'En renta' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setPrinterFilter(f.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${printerFilter === f.id ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border-2 border-slate-300/80 rounded-xl">
                        {[
                            { id: 'ALL', label: 'Todos los PINs' },
                            { id: 'AVAILABLE', label: 'Disponibles para reciclar' },
                            { id: 'COLOR_P2', label: 'Color Planta 2' },
                            { id: 'COLOR_P3', label: 'Color Planta 3' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setPinFilter(f.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${pinFilter === f.id ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:bg-[#EEF4FB]'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {printerSubTab === 'printers' ? (
                <div className="space-y-4">
                    {filteredPrinters.length === 0 ? (
                        <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                            No se encontraron impresoras con ese criterio.
                        </div>
                    ) : (
                        filteredPrinters.map((prn) => (
                            <div
                                key={prn.id}
                                className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden"
                            >
                                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="flex items-center gap-3.5">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shrink-0">
                                            <Printer className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-base font-bold text-white">{prn.name}</span>
                                                <span className="text-xs text-sky-300">
                                                    · {prn.printer_category === 'ZEBRA' ? 'Etiquetadora Zebra' : 'Impresora estándar'} · {prn.brand} {prn.model}
                                                </span>
                                            </div>
                                            <div className="text-xs text-slate-300 font-mono mt-0.5">
                                                Serie: <strong className="text-white">{prn.serial_number}</strong> · IP:{' '}
                                                <strong className="text-emerald-300">{prn.ip_address || 'Sin IP'}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold text-emerald-300">
                                            {getStatusLabel(prn.status)}
                                        </span>
                                        <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold text-sky-200">
                                            {prn.ownership_type === 'RENTED' ? 'Equipo rentado' : 'Equipo propio'}
                                        </span>
                                        <button
                                            onClick={() => handleOpenEditPrinter(prn)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Editar
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white text-xs">
                                    <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1">
                                        <span className="text-slate-500 block">Planta y departamento:</span>
                                        <strong className="text-[#0B192C] text-sm">
                                            {prn.plant_name} · {prn.department_name || 'General'}
                                        </strong>
                                        <div className="text-slate-600">
                                            Servidor de impresión: <strong>{prn.print_server || 'Directo IP'}</strong>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                                        <span className="text-slate-500 block">Consumible (tóner o ribbon):</span>
                                        <strong className="text-slate-900 text-sm">
                                            {prn.cartridge_or_ribbon || 'Estándar'}
                                        </strong>
                                        <div className="text-slate-600">
                                            Modo de color: <strong>{prn.is_color ? 'Impresión a color' : 'Blanco y negro / térmico'}</strong>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                                        <span className="text-slate-500 block">Especificación técnica:</span>
                                        <strong className="text-slate-900 text-sm">
                                            {prn.printer_category === 'ZEBRA' ? `Resolución cabezal: ${prn.dpi || 203} DPI` : 'Impresora láser / red'}
                                        </strong>
                                        <div className="text-slate-600">{prn.comments || 'Operando con normalidad'}</div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredPins.map((pin) => (
                        <div
                            key={pin.id}
                            className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden"
                        >
                            <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-sky-400/40 flex items-center justify-center font-mono font-bold text-sky-300 text-sm">
                                        PIN
                                    </div>
                                    <div>
                                        <div className="font-mono text-lg font-bold text-white tracking-wider">
                                            {pin.pin_code}
                                        </div>
                                        <div className="text-xs text-sky-300">{pin.plant_name}</div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        onClick={() => handleOpenEditPin(pin)}
                                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                        Editar
                                    </button>

                                    <button
                                        onClick={() => handleOpenPinHistory(pin)}
                                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-200 text-xs font-bold cursor-pointer"
                                    >
                                        <History className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                        onClick={() => {
                                            setAssignPinItem(pin);
                                            setAssignPinForm({
                                                new_employee_id: '',
                                                allow_color_p2: Boolean(pin.allow_color_p2),
                                                allow_color_p3: Boolean(pin.allow_color_p3),
                                                notes: pin.notes || '',
                                            });
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                    >
                                        {pin.status === 'AVAILABLE' ? 'Reciclar PIN' : 'Reasignar'}
                                    </button>
                                </div>
                            </div>

                            <div className="p-4 bg-white space-y-2.5 text-xs">
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Estado:</span>
                                    <strong className="text-[#1D4ED8]">{getStatusLabel(pin.status)}</strong>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Usuario asignado actual:</span>
                                    <strong className="text-[#0B192C]">
                                        {pin.current_employee_name || 'Ninguno (libre)'}
                                    </strong>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Ex-usuario anterior del PIN:</span>
                                    <strong className="text-slate-700">{pin.last_ex_user_name || 'Sin historial previo'}</strong>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span
                                        className={`px-2.5 py-1 rounded-md font-bold ${pin.allow_color_p2 ? 'bg-blue-100 text-[#1D4ED8]' : 'bg-slate-100 text-slate-500'
                                            }`}
                                    >
                                        Color Planta 2: {pin.allow_color_p2 ? 'Sí' : 'No'}
                                    </span>
                                    <span
                                        className={`px-2.5 py-1 rounded-md font-bold ${pin.allow_color_p3 ? 'bg-blue-100 text-[#1D4ED8]' : 'bg-slate-100 text-slate-500'
                                            }`}
                                    >
                                        Color Planta 3: {pin.allow_color_p3 ? 'Sí' : 'No'}
                                    </span>
                                </div>
                                {pin.notes && (
                                    <div className="text-slate-600 pt-1">
                                        <strong>Notas:</strong> {pin.notes}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showPrinterModal && (editingPrinterId !== null || isAdmin) && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                {editingPrinterId ? 'Editar impresora o Zebra' : 'Registrar nueva impresora o Zebra'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowPrinterModal(false);
                                    setEditingPrinterId(null);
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

                        <form onSubmit={handleSavePrinter} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Categoría *</label>
                                <select
                                    value={printerForm.printer_category}
                                    onChange={(e) => setPrinterForm({ ...printerForm, printer_category: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="STANDARD">Impresora estándar / oficina</option>
                                    <option value="ZEBRA">Etiquetadora Zebra</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nombre en red *</label>
                                <input
                                    required
                                    value={printerForm.name}
                                    onChange={(e) => setPrinterForm({ ...printerForm, name: e.target.value })}
                                    placeholder="Ej. IMP-P2-RH"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                <select
                                    value={printerForm.plant_id}
                                    onChange={(e) => setPrinterForm({ ...printerForm, plant_id: Number(e.target.value) })}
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
                                <label className="block font-semibold text-slate-700 mb-1">Departamento</label>
                                <select
                                    value={printerForm.department_id}
                                    onChange={(e) => setPrinterForm({ ...printerForm, department_id: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="">-- General / sin área --</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Marca *</label>
                                <input
                                    required
                                    value={printerForm.brand}
                                    onChange={(e) => setPrinterForm({ ...printerForm, brand: e.target.value })}
                                    placeholder="Ricoh, HP, Zebra..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Modelo *</label>
                                <input
                                    required
                                    value={printerForm.model}
                                    onChange={(e) => setPrinterForm({ ...printerForm, model: e.target.value })}
                                    placeholder="Ej. IM C3000 / ZT411"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de serie *</label>
                                <input
                                    required
                                    value={printerForm.serial_number}
                                    onChange={(e) => setPrinterForm({ ...printerForm, serial_number: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Dirección IP</label>
                                <input
                                    value={printerForm.ip_address}
                                    onChange={(e) => setPrinterForm({ ...printerForm, ip_address: e.target.value })}
                                    placeholder="192.168.10.50"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Servidor de impresión</label>
                                <input
                                    value={printerForm.print_server}
                                    onChange={(e) => setPrinterForm({ ...printerForm, print_server: e.target.value })}
                                    placeholder="Ej. SRV-PRINT-MX"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Consumible (cartucho / tóner / ribbon)</label>
                                <input
                                    value={printerForm.cartridge_or_ribbon}
                                    onChange={(e) => setPrinterForm({ ...printerForm, cartridge_or_ribbon: e.target.value })}
                                    placeholder="Ej. Tóner IM C3000 / Ribbon 110mm"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tipo de propiedad</label>
                                <select
                                    value={printerForm.ownership_type}
                                    onChange={(e) => setPrinterForm({ ...printerForm, ownership_type: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="OWNED">Equipo propio (OWNED)</option>
                                    <option value="RENTED">Equipo rentado (RENTED)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Resolución DPI (Zebra)</label>
                                <input
                                    type="number"
                                    value={printerForm.dpi}
                                    onChange={(e) => setPrinterForm({ ...printerForm, dpi: e.target.value })}
                                    placeholder="Ej. 203, 300, 600"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Estado operativo</label>
                                <select
                                    value={printerForm.status}
                                    onChange={(e) => setPrinterForm({ ...printerForm, status: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                >
                                    <option value="ACTIVE">Activa</option>
                                    <option value="IT_ROOM">En almacén (IT ROOM)</option>
                                    <option value="MAINTENANCE">En mantenimiento</option>
                                    <option value="BROKEN">Dañada</option>
                                    <option value="FOR_DESTRUCTION">Para destrucción</option>
                                </select>
                            </div>

                            <div className="flex items-center pt-5">
                                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={printerForm.is_color}
                                        onChange={(e) => setPrinterForm({ ...printerForm, is_color: e.target.checked })}
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>¿Imprime a color?</span>
                                </label>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Comentarios u observaciones</label>
                                <textarea
                                    rows={2}
                                    value={printerForm.comments}
                                    onChange={(e) => setPrinterForm({ ...printerForm, comments: e.target.value })}
                                    placeholder="Ubicación física, proveedor de renta, detalles..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPrinterModal(false);
                                        setEditingPrinterId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    {editingPrinterId ? 'Guardar cambios' : 'Guardar impresora'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showPinModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                {editingPinId ? `Editar código PIN: ${pinForm.pin_code}` : 'Registrar nuevo código PIN'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowPinModal(false);
                                    setEditingPinId(null);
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

                        <form onSubmit={handleSavePin} className="space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Código PIN *</label>
                                    <input
                                        required
                                        value={pinForm.pin_code}
                                        onChange={(e) => setPinForm({ ...pinForm, pin_code: e.target.value })}
                                        placeholder="Ej. 5920"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                                    <select
                                        value={pinForm.plant_id}
                                        onChange={(e) => setPinForm({ ...pinForm, plant_id: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        {plants.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Empleado asignado (opcional)</label>
                                    <select
                                        value={pinForm.current_employee_id}
                                        onChange={(e) => setPinForm({ ...pinForm, current_employee_id: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="">-- Libre (disponible) --</option>
                                        {employees.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.full_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Estado del PIN</label>
                                    <select
                                        value={pinForm.status}
                                        onChange={(e) => setPinForm({ ...pinForm, status: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                                    >
                                        <option value="AVAILABLE">Disponible para reciclar</option>
                                        <option value="ASSIGNED">Asignado</option>
                                        <option value="DISABLED">Deshabilitado</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2 p-3 rounded-lg bg-[#F4F8FD] border border-blue-200">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={pinForm.allow_color_p2}
                                        onChange={(e) => setPinForm({ ...pinForm, allow_color_p2: e.target.checked })}
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Habilitar impresión a color en Planta 2</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={pinForm.allow_color_p3}
                                        onChange={(e) => setPinForm({ ...pinForm, allow_color_p3: e.target.checked })}
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Habilitar impresión a color en Planta 3</span>
                                </label>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Notas</label>
                                <textarea
                                    rows={2}
                                    value={pinForm.notes}
                                    onChange={(e) => setPinForm({ ...pinForm, notes: e.target.value })}
                                    placeholder="Observaciones sobre permisos de impresión..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPinModal(false);
                                        setEditingPinId(null);
                                    }}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    {editingPinId ? 'Guardar cambios' : 'Guardar PIN'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {assignPinItem && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Asignar o reciclar PIN: {assignPinItem.pin_code}
                            </h3>
                            <button
                                onClick={() => setAssignPinItem(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAssignPin} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Empleado que recibe el PIN *</label>
                                <select
                                    required
                                    value={assignPinForm.new_employee_id}
                                    onChange={(e) => setAssignPinForm({ ...assignPinForm, new_employee_id: e.target.value })}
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

                            <div className="space-y-2 p-3 rounded-lg bg-[#F4F8FD] border border-blue-200">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={assignPinForm.allow_color_p2}
                                        onChange={(e) => setAssignPinForm({ ...assignPinForm, allow_color_p2: e.target.checked })}
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Permitir color en Planta 2</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={assignPinForm.allow_color_p3}
                                        onChange={(e) => setAssignPinForm({ ...assignPinForm, allow_color_p3: e.target.checked })}
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span>Permitir color en Planta 3</span>
                                </label>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Notas</label>
                                <input
                                    value={assignPinForm.notes}
                                    onChange={(e) => setAssignPinForm({ ...assignPinForm, notes: e.target.value })}
                                    placeholder="Autorización de color o comentarios..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setAssignPinItem(null)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Confirmar asignación
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {historyPinItem && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-xl w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Historial del PIN: {historyPinItem.pin_code}
                            </h3>
                            <button
                                onClick={() => setHistoryPinItem(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-2.5 max-h-80 overflow-y-auto text-xs">
                            {pinHistory.length === 0 ? (
                                <p className="text-slate-500 py-4 text-center">Sin historial de asignaciones registrado.</p>
                            ) : (
                                pinHistory.map((h) => (
                                    <div
                                        key={h.id}
                                        className={`p-3.5 rounded-xl border-2 flex items-center justify-between ${h.is_current ? 'bg-[#F0F7FF] border-blue-300' : 'bg-slate-50 border-slate-200'
                                            }`}
                                    >
                                        <div>
                                            <div className="font-bold text-[#0B192C]">{h.employee_name}</div>
                                            <div className="font-mono text-slate-600 mt-0.5">
                                                Asignado: {String(h.assigned_date).split('T')[0]}
                                                {h.released_date ? ` → Liberado: ${String(h.released_date).split('T')[0]}` : ' → Actual'}
                                            </div>
                                        </div>
                                        <span className="font-bold text-[#1D4ED8]">{h.is_current ? 'Actual' : 'Anterior'}</span>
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