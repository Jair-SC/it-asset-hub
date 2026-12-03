import React, { useState, useEffect } from 'react';
import {
    Smartphone,
    Printer,
    Search,
    Plus,
    User,
    Network,
    ShieldCheck,
    X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function DevicesModule({ section = 'mobiles' }) {
    const currentUser = JSON.parse(localStorage.getItem('it_hub_user') || '{}');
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

    const [showMobileModal, setShowMobileModal] = useState(false);
    const [assignMobileItem, setAssignMobileItem] = useState(null);
    const [showPrinterModal, setShowPrinterModal] = useState(false);
    const [showPinModal, setShowPinModal] = useState(false);
    const [assignPinItem, setAssignPinItem] = useState(null);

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
        notes: '',
    });

    const [assignMobileForm, setAssignMobileForm] = useState({
        new_employee_id: '',
        return_reason: 'CHANGE',
        assigned_by: 'IT Engineer',
        responsive_letter_signed: true,
        responsive_letter_nas: true,
        notes: '',
    });

    const [printerForm, setPrinterForm] = useState({
        printer_category: 'STANDARD',
        name: '',
        plant_id: 1,
        department_id: 1,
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

    const handleCreateMobile = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/devices/mobiles`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...mobileForm,
                    plant_id: Number(mobileForm.plant_id),
                    department_id: mobileForm.department_id ? Number(mobileForm.department_id) : null,
                    current_employee_id: mobileForm.current_employee_id ? Number(mobileForm.current_employee_id) : null,
                }),
            });
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setShowMobileModal(false);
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
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setAssignMobileItem(null);
    };

    const handleCreatePrinter = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/devices/printers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...printerForm,
                    plant_id: Number(printerForm.plant_id),
                    department_id: printerForm.department_id ? Number(printerForm.department_id) : null,
                    dpi: printerForm.dpi ? Number(printerForm.dpi) : null,
                }),
            });
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setShowPrinterModal(false);
    };

    const handleCreatePin = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/devices/pins`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...pinForm,
                    plant_id: Number(pinForm.plant_id),
                    current_employee_id: pinForm.current_employee_id ? Number(pinForm.current_employee_id) : null,
                }),
            });
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setShowPinModal(false);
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
            if (res.ok) await loadData();
        } catch {
            return;
        }
        setAssignPinItem(null);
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

    if (section === 'mobiles') {
        return (
            <div className="space-y-6">
                <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                            Departamento de TI
                        </div>
                        <h2 className="text-xl font-bold text-[#0B192C]">
                            Inventario de celulares y handhelds
                        </h2>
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
                                onClick={() => setShowMobileModal(true)}
                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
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

                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <div className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold">
                                            {mob.status === 'ASSIGNED' ? (
                                                <span className="text-emerald-300">Estado: asignado</span>
                                            ) : (
                                                <span className="text-sky-300">Estado: almacén TI</span>
                                            )}
                                        </div>

                                        <button
                                            onClick={() => {
                                                setAssignMobileItem(mob);
                                                setAssignMobileForm({
                                                    new_employee_id: '',
                                                    return_reason: 'CHANGE',
                                                    assigned_by: 'IT Engineer',
                                                    responsive_letter_signed: true,
                                                    responsive_letter_nas: true,
                                                    notes: '',
                                                });
                                            }}
                                            className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                        >
                                            Asignar o cambiar usuario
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
                                            <span>Accesorios y estado físico</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Protector / funda: </span>
                                            <strong className="text-slate-900">
                                                {mob.has_protector ? 'Sí cuenta con protector' : 'Sin protector'}
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Correa (belt): </span>
                                            <strong className="text-slate-900">
                                                {mob.has_belt ? 'Sí incluye correa' : 'No aplica / sin correa'}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {showMobileModal && isAdmin && (
                    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                        <div className="bg-white border-2 border-blue-200 rounded-xl max-w-xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Registrar nuevo celular o handheld
                                </h3>
                                <button
                                    onClick={() => setShowMobileModal(false)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateMobile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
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
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">IMEI</label>
                                    <input
                                        value={mobileForm.imei}
                                        onChange={(e) => setMobileForm({ ...mobileForm, imei: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Número telefónico</label>
                                    <input
                                        value={mobileForm.phone_number}
                                        onChange={(e) => setMobileForm({ ...mobileForm, phone_number: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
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
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-2 flex items-center gap-6 pt-1">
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

                                <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => setShowMobileModal(false)}
                                        className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] cursor-pointer"
                                    >
                                        Guardar dispositivo
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {assignMobileItem && (
                    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                        <div className="bg-white border-2 border-blue-200 rounded-xl max-w-md w-full p-6 shadow-xl">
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
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Departamento de TI
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Impresoras, Zebras y PINs
                    </h2>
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
                                onClick={() => setShowPrinterModal(true)}
                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                            >
                                <Plus className="w-4 h-4" />
                                Registrar impresora
                            </button>
                        )
                    ) : (
                        <button
                            onClick={() => setShowPinModal(true)}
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
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${printerSubTab === 'printers'
                                ? 'bg-[#0B192C] text-white'
                                : 'text-slate-600 hover:bg-[#EEF4FB]'
                            }`}
                    >
                        Impresoras de oficina y Zebra ({printers.length})
                    </button>
                    <button
                        onClick={() => setPrinterSubTab('pins')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${printerSubTab === 'pins'
                                ? 'bg-[#0B192C] text-white'
                                : 'text-slate-600 hover:bg-[#EEF4FB]'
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
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${printerFilter === f.id
                                        ? 'bg-[#0B192C] text-white'
                                        : 'text-slate-600 hover:bg-slate-100'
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
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${pinFilter === f.id
                                        ? 'bg-[#0B192C] text-white'
                                        : 'text-slate-600 hover:bg-slate-100'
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
                    {filteredPrinters.map((prn) => (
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

                                <div className="flex items-center gap-2">
                                    <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold text-sky-200">
                                        {prn.ownership_type === 'RENTED' ? 'Equipo rentado' : 'Equipo propio'}
                                    </span>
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
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredPins.map((pin) => (
                        <div
                            key={pin.id}
                            className="bg-white border-2 border-slate-300/90 hover:border-blue-400 rounded-xl shadow-xs overflow-hidden"
                        >
                            <div className="bg-[#0B192C] text-white px-5 py-3.5 flex items-center justify-between gap-3">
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

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`px-3 py-1 rounded-lg text-xs font-bold ${pin.status === 'AVAILABLE'
                                                ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                                                : 'bg-white/10 border border-white/20 text-sky-200'
                                            }`}
                                    >
                                        {pin.status === 'AVAILABLE' ? 'Disponible para reciclar' : 'Asignado'}
                                    </span>

                                    <button
                                        onClick={() => {
                                            setAssignPinItem(pin);
                                            setAssignPinForm({
                                                new_employee_id: '',
                                                allow_color_p2: Boolean(pin.allow_color_p2),
                                                allow_color_p3: Boolean(pin.allow_color_p3),
                                                notes: '',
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
                                    <span className="text-slate-500">Usuario asignado actual:</span>
                                    <strong className="text-[#0B192C]">
                                        {pin.current_employee_name || 'Ninguno (libre)'}
                                    </strong>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Ex-usuario anterior del PIN:</span>
                                    <strong className="text-slate-700">{pin.last_ex_user_name || 'Sin historial previo'}</strong>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                    <span
                                        className={`px-2.5 py-1 rounded-md font-bold ${pin.allow_color_p2
                                                ? 'bg-blue-100 text-[#1D4ED8]'
                                                : 'bg-slate-100 text-slate-500'
                                            }`}
                                    >
                                        Color Planta 2: {pin.allow_color_p2 ? 'Sí' : 'No'}
                                    </span>
                                    <span
                                        className={`px-2.5 py-1 rounded-md font-bold ${pin.allow_color_p3
                                                ? 'bg-blue-100 text-[#1D4ED8]'
                                                : 'bg-slate-100 text-slate-500'
                                            }`}
                                    >
                                        Color Planta 3: {pin.allow_color_p3 ? 'Sí' : 'No'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showPrinterModal && isAdmin && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-xl w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">Registrar nueva impresora o Zebra</h3>
                            <button
                                onClick={() => setShowPrinterModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreatePrinter} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Marca *</label>
                                <input
                                    required
                                    value={printerForm.brand}
                                    onChange={(e) => setPrinterForm({ ...printerForm, brand: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Modelo *</label>
                                <input
                                    required
                                    value={printerForm.model}
                                    onChange={(e) => setPrinterForm({ ...printerForm, model: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Número de serie *</label>
                                <input
                                    required
                                    value={printerForm.serial_number}
                                    onChange={(e) => setPrinterForm({ ...printerForm, serial_number: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Dirección IP</label>
                                <input
                                    value={printerForm.ip_address}
                                    onChange={(e) => setPrinterForm({ ...printerForm, ip_address: e.target.value })}
                                    placeholder="192.168.10.50"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                                />
                            </div>

                            <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowPrinterModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Guardar impresora
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showPinModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">Registrar nuevo código PIN</h3>
                            <button
                                onClick={() => setShowPinModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreatePin} className="space-y-4 text-xs">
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

                            <div className="space-y-2">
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

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowPinModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                                >
                                    Guardar PIN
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
        </div>
    );
}