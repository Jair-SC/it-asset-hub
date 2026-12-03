import React, { useState, useEffect, useRef } from "react";
import {
    Laptop,
    Monitor,
    Tablet,
    Search,
    Plus,
    History,
    UserCheck,
    Cpu,
    ShieldCheck,
    User,
    LayoutGrid,
    Table as TableIcon,
    QrCode,
    Camera,
    Upload,
    CheckCircle2,
    Sparkles,
    X,
} from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

function parseLaptopQrData(rawText) {
    const clean = (rawText || "").trim();
    let serial_number = "";
    let brand = "HP";
    let model = "";
    let product_number = "";

    if (/^https?:\/\//i.test(clean)) {
        try {
            const url = new URL(clean);
            const host = url.hostname.toLowerCase();
            const params = url.searchParams;

            const snParam =
                params.get("sn") ||
                params.get("SN") ||
                params.get("serial") ||
                params.get("serialnumber") ||
                params.get("servicetag") ||
                params.get("s") ||
                "";

            const pnParam =
                params.get("pn") ||
                params.get("PN") ||
                params.get("sku") ||
                params.get("mtm") ||
                params.get("prod") ||
                "";

            if (snParam) serial_number = snParam.toUpperCase().trim();
            if (pnParam) product_number = pnParam.toUpperCase().trim();

            if (host.includes("hp.com") || host.includes("hpq")) {
                brand = "HP";
            } else if (host.includes("dell.com")) {
                brand = "Dell";
                if (!serial_number) {
                    const parts = url.pathname.split("/").filter(Boolean);
                    const lastPart = parts[parts.length - 1];
                    if (lastPart && /^[A-Z0-9]{7}$/i.test(lastPart)) {
                        serial_number = lastPart.toUpperCase();
                    }
                }
            } else if (host.includes("lenovo.com")) {
                brand = "Lenovo";
            }
        } catch {
            serial_number = clean;
        }
    }

    if (!serial_number) {
        const snMatch = clean.match(
            /(?:SN|S\/N|SERIAL|SERIE|ST|SERVICETAG)\s*[:=]\s*([A-Z0-9-]{5,20})/i,
        );
        const pnMatch = clean.match(
            /(?:PN|P\/N|PROD|SKU|MODEL)\s*[:=]\s*([A-Z0-9#-]{4,25})/i,
        );

        if (snMatch) serial_number = snMatch[1].toUpperCase().trim();
        if (pnMatch) product_number = pnMatch[1].toUpperCase().trim();
    }

    if (!serial_number && clean.startsWith("1S") && clean.length >= 16) {
        brand = "Lenovo";
        product_number = clean.substring(2, 12).toUpperCase();
        serial_number = clean.substring(12).toUpperCase();
    }

    if (!serial_number) {
        const tokens = clean.split(/[\s,;|\n\r]+/).filter(Boolean);
        const hpSerialToken = tokens.find((t) =>
            /^(5CD|5CG|MXL|CND|8CG|2UA|1CZ|4CE|8CC)[A-Z0-9]{7}$/i.test(t),
        );
        if (hpSerialToken) {
            serial_number = hpSerialToken.toUpperCase();
            brand = "HP";
        } else if (tokens.length > 0) {
            serial_number = tokens[0].toUpperCase();
        }
    }

    if (
        /^(5CD|5CG|MXL|CND|8CG|2UA|1CZ|4CE|8CC)[A-Z0-9]{7}$/i.test(serial_number)
    ) {
        brand = "HP";
    } else if (/^(PF|PC|MP|LR|R9)[A-Z0-9]{6}$/i.test(serial_number)) {
        brand = "Lenovo";
    } else if (/^[A-Z0-9]{7}$/i.test(serial_number) && brand !== "HP") {
        brand = "Dell";
    }

    if (product_number && !model) {
        model = brand === "HP" ? `HP (${product_number})` : product_number;
    }

    return {
        serial_number,
        brand,
        model,
        product_number,
        raw: clean,
    };
}

function generateNextHostname(computersList, deviceType = "LAPTOP") {
    const prefix =
        deviceType === "PRODESK"
            ? "PD-SLP-"
            : deviceType === "TABLET"
                ? "TB-SLP-"
                : "LP-SLP-";
    let maxNumber = 0;

    computersList.forEach((c) => {
        const code = String(c.hostname || "").toUpperCase();
        const match = code.match(/(\d+)$/);
        if (match && code.startsWith(prefix)) {
            const num = parseInt(match[1], 10);
            if (num > maxNumber) maxNumber = num;
        }
    });

    const nextNum = String(maxNumber + 1).padStart(3, "0");
    return `${prefix}${nextNum}`;
}

export default function ComputersModule() {
    const currentUser = JSON.parse(localStorage.getItem("it_hub_user") || "{}");
    const isAdmin = currentUser?.role === "ADMIN";

    const [computers, setComputers] = useState([]);
    const [plants, setPlants] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [activeTabFilter, setActiveTabFilter] = useState("ALL");
    const [viewMode, setViewMode] = useState("cards");

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [assignModalComputer, setAssignModalComputer] = useState(null);
    const [historyModalComputer, setHistoryModalComputer] = useState(null);
    const [computerHistory, setComputerHistory] = useState([]);

    const [showQrScannerModal, setShowQrScannerModal] = useState(false);
    const [qrManualInput, setQrManualInput] = useState("");
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [scannedExistingComputer, setScannedExistingComputer] = useState(null);
    const [qrPreFillBanner, setQrPreFillBanner] = useState("");
    const html5QrCodeRef = useRef(null);

    const [newComputer, setNewComputer] = useState({
        hostname: "",
        device_type: "LAPTOP",
        brand: "HP",
        model: "",
        serial_number: "",
        operating_system: "Windows 11 Pro",
        ram_gb: 16,
        processor: "",
        storage_type: "NVME",
        storage_capacity: "512 GB",
        office_package: "Microsoft 365",
        invoice_number: "",
        plant_id: 1,
        department_id: "",
        current_employee_id: "",
        notes: "",
    });

    const [assignForm, setAssignForm] = useState({
        new_employee_id: "",
        return_reason: "CHANGE",
        assigned_by: "IT Engineer",
        responsive_letter_signed: true,
        responsive_letter_nas: true,
        notes: "",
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
            return;
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const stopCameraScanner = async () => {
        if (html5QrCodeRef.current) {
            try {
                if (html5QrCodeRef.current.isScanning) {
                    await html5QrCodeRef.current.stop();
                }
                html5QrCodeRef.current.clear();
            } catch {
                return;
            }
            html5QrCodeRef.current = null;
        }
        setCameraActive(false);
    };

    const handleCloseQrModal = async () => {
        await stopCameraScanner();
        setShowQrScannerModal(false);
        setCameraError("");
        setQrManualInput("");
    };

    const processQrResult = async (rawQrString) => {
        if (!rawQrString || !rawQrString.trim()) return;
        await stopCameraScanner();

        const parsed = parseLaptopQrData(rawQrString);
        const targetSerial = parsed.serial_number.toLowerCase();

        const existing = computers.find(
            (c) =>
                String(c.serial_number || "").toLowerCase() === targetSerial ||
                String(c.hostname || "").toLowerCase() === targetSerial,
        );

        if (existing) {
            setShowQrScannerModal(false);
            setQrManualInput("");
            setScannedExistingComputer(existing);
            setSearchTerm(existing.serial_number);
        } else if (isAdmin) {
            setShowQrScannerModal(false);
            setQrManualInput("");
            const nextHostname = generateNextHostname(computers, "LAPTOP");
            setNewComputer({
                hostname: nextHostname,
                device_type: "LAPTOP",
                brand: parsed.brand || "HP",
                model: parsed.model || "",
                serial_number: parsed.serial_number,
                operating_system: "Windows 11 Pro",
                ram_gb: 16,
                processor: "",
                storage_type: "NVME",
                storage_capacity: "512 GB",
                office_package: "Microsoft 365",
                invoice_number: "",
                plant_id: plants[0]?.id || 1,
                department_id: "",
                current_employee_id: "",
                notes: parsed.product_number
                    ? `Detectado por escaneo QR (${parsed.brand} PN: ${parsed.product_number})`
                    : "Registrado mediante escaneo de código QR",
            });
            setQrPreFillBanner(
                `Equipo nuevo detectado (${parsed.brand} · Serie: ${parsed.serial_number}). Se pre-asignó el consecutivo ${nextHostname}.`,
            );
            setShowCreateModal(true);
        } else {
            setCameraError(
                `La laptop serie ${parsed.serial_number} aún no está registrada. Solicita a una cuenta con full privilegios darla de alta.`,
            );
        }
    };

    const startCameraScanner = async () => {
        setCameraError("");
        setCameraActive(true);
        setTimeout(async () => {
            try {
                const scanner = new Html5Qrcode("qr-reader-viewport");
                html5QrCodeRef.current = scanner;
                await scanner.start(
                    { facingMode: "environment" },
                    { fps: 10, qrbox: { width: 230, height: 230 } },
                    (decodedText) => {
                        processQrResult(decodedText);
                    },
                    () => { },
                );
            } catch {
                setCameraActive(false);
                setCameraError(
                    "No se pudo acceder a la cámara en vivo. Puedes subir una foto del código QR o usar el lector rápido abajo.",
                );
            }
        }, 150);
    };

    const handleQrImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setCameraError("");
        try {
            const scanner = new Html5Qrcode("qr-file-temp");
            const decodedText = await scanner.scanFile(file, true);
            scanner.clear();
            await processQrResult(decodedText);
        } catch {
            setCameraError(
                "No se detectó un código QR nítido en la imagen seleccionada. Intenta acercar más la toma.",
            );
        }
    };

    const filteredComputers = computers.filter((comp) => {
        if (activeTabFilter === "MX" && comp.plant_country !== "MX") return false;
        if (activeTabFilter === "US" && comp.plant_country !== "US") return false;
        if (activeTabFilter === "IT_ROOM" && comp.status !== "IT_ROOM")
            return false;
        if (activeTabFilter === "TABLET" && comp.device_type !== "TABLET")
            return false;
        if (activeTabFilter === "BROKEN" && comp.status !== "BROKEN") return false;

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

    const handleOpenManualCreate = () => {
        const nextHostname = generateNextHostname(computers, "LAPTOP");
        setQrPreFillBanner("");
        setNewComputer({
            hostname: nextHostname,
            device_type: "LAPTOP",
            brand: "HP",
            model: "",
            serial_number: "",
            operating_system: "Windows 11 Pro",
            ram_gb: 16,
            processor: "",
            storage_type: "NVME",
            storage_capacity: "512 GB",
            office_package: "Microsoft 365",
            invoice_number: "",
            plant_id: plants[0]?.id || 1,
            department_id: "",
            current_employee_id: "",
            notes: "",
        });
        setShowCreateModal(true);
    };

    const handleCreateComputer = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE_URL}/computers`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newComputer,
                    ram_gb: Number(newComputer.ram_gb),
                    plant_id: Number(newComputer.plant_id),
                    department_id: newComputer.department_id
                        ? Number(newComputer.department_id)
                        : null,
                    current_employee_id: newComputer.current_employee_id
                        ? Number(newComputer.current_employee_id)
                        : null,
                }),
            });
            if (res.ok) {
                await loadData();
                setShowCreateModal(false);
                setQrPreFillBanner("");
            }
        } catch {
            return;
        }
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        if (!assignModalComputer || !assignForm.new_employee_id) return;

        try {
            const res = await fetch(
                `${API_BASE_URL}/computers/${assignModalComputer.id}/assign`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...assignForm,
                        new_employee_id: Number(assignForm.new_employee_id),
                    }),
                },
            );
            if (res.ok) {
                await loadData();
                setAssignModalComputer(null);
            }
        } catch {
            return;
        }
    };

    const handleOpenHistory = async (comp) => {
        setHistoryModalComputer(comp);
        try {
            const res = await fetch(`${API_BASE_URL}/computers/${comp.id}/history`);
            if (res.ok) {
                setComputerHistory(await res.json());
            }
        } catch {
            setComputerHistory([]);
        }
    };

    const getDeviceIcon = (type) => {
        if (type === "PRODESK") return Monitor;
        if (type === "TABLET") return Tablet;
        return Laptop;
    };

    return (
        <div className="space-y-6">
            <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
                        Departamento de TI
                    </div>
                    <h2 className="text-xl font-bold text-[#0B192C]">
                        Inventario de computadoras y tablets
                    </h2>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative flex-1 sm:w-72">
                        <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar por serie, hostname, usuario..."
                            className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#F4F8FD] border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white text-slate-900 transition-colors"
                        />
                    </div>

                    <button
                        onClick={() => setShowQrScannerModal(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                        <QrCode className="w-4 h-4 text-cyan-400" />
                        Escanear QR
                    </button>

                    {isAdmin && (
                        <button
                            onClick={handleOpenManualCreate}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar equipo
                        </button>
                    )}
                </div>
            </div>

            {scannedExistingComputer && (
                <div className="bg-white border-2 border-emerald-500 rounded-xl overflow-hidden shadow-md">
                    <div className="bg-[#0B192C] px-5 py-3.5 text-white flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block">
                                    Equipo identificado por código QR en la base de datos
                                </span>
                                <h3 className="text-sm font-extrabold">
                                    {scannedExistingComputer.hostname} ·{" "}
                                    {scannedExistingComputer.brand}{" "}
                                    {scannedExistingComputer.model}
                                </h3>
                            </div>
                        </div>
                        <button
                            onClick={() => {
                                setScannedExistingComputer(null);
                                setSearchTerm("");
                            }}
                            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-blue-900/50 cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-emerald-50/30">
                        <div className="p-3 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block">
                                Número de serie (Service Tag):
                            </span>
                            <span className="font-mono font-bold text-sm text-[#0B192C]">
                                {scannedExistingComputer.serial_number}
                            </span>
                        </div>
                        <div className="p-3 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block">
                                Usuario asignado actualmente:
                            </span>
                            <span className="font-bold text-sm text-blue-800">
                                {scannedExistingComputer.current_employee_name ||
                                    "En almacén (IT ROOM)"}
                            </span>
                        </div>
                        <div className="p-3 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block">
                                Planta y departamento:
                            </span>
                            <span className="font-bold text-slate-900">
                                {scannedExistingComputer.plant_name} ·{" "}
                                {scannedExistingComputer.department_name || "Stock TI"}
                            </span>
                        </div>
                        <div className="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2">
                            <button
                                onClick={() => setAssignModalComputer(scannedExistingComputer)}
                                className="flex-1 py-2 px-3 rounded-lg bg-[#1D4ED8] text-white font-bold hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer text-center"
                            >
                                Asignar / Reasignar
                            </button>
                            <button
                                onClick={() => handleOpenHistory(scannedExistingComputer)}
                                className="py-2 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 font-bold hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                            >
                                Historial
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl">
                    {[
                        { id: "ALL", label: `Todos (${computers.length})` },
                        { id: "MX", label: "México (SLP P2/P3)" },
                        { id: "US", label: "New Boston (US)" },
                        { id: "IT_ROOM", label: "Stock IT ROOM" },
                        { id: "TABLET", label: "Tablets" },
                        { id: "BROKEN", label: "Dañadas (Broken)" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTabFilter(tab.id)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap ${activeTabFilter === tab.id
                                    ? "bg-[#0B192C] text-white shadow-xs"
                                    : "text-slate-700 hover:bg-slate-100"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-1.5 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl self-start">
                    <button
                        onClick={() => setViewMode("cards")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${viewMode === "cards"
                                ? "bg-[#0B192C] text-white"
                                : "text-slate-600 hover:bg-slate-100"
                            }`}
                    >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        Fichas técnicas
                    </button>
                    <button
                        onClick={() => setViewMode("table")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer ${viewMode === "table"
                                ? "bg-[#0B192C] text-white"
                                : "text-slate-600 hover:bg-slate-100"
                            }`}
                    >
                        <TableIcon className="w-3.5 h-3.5" />
                        Tabla expandida
                    </button>
                </div>
            </div>

            {viewMode === "cards" ? (
                <div className="space-y-4">
                    {filteredComputers.map((comp) => {
                        const DeviceIcon = getDeviceIcon(comp.device_type);
                        return (
                            <div
                                key={comp.id}
                                className="bg-white border-2 border-blue-200/90 hover:border-blue-400 rounded-xl overflow-hidden shadow-xs transition-all duration-150"
                            >
                                <div className="bg-[#0B192C] px-5 py-3.5 border-b border-blue-950 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-sky-300 shrink-0">
                                            <DeviceIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2.5 flex-wrap">
                                                <span className="text-base font-bold text-white tracking-tight font-mono">
                                                    {comp.hostname}
                                                </span>
                                                <span className="text-xs font-semibold text-sky-300">
                                                    · {comp.brand} {comp.model}
                                                </span>
                                                <span className="text-xs font-mono text-slate-300 bg-blue-950/80 px-2.5 py-0.5 rounded border border-blue-800">
                                                    S/N: {comp.serial_number}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setAssignModalComputer(comp)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-blue-600 active:scale-95 transition-all duration-150 cursor-pointer"
                                        >
                                            <UserCheck className="w-3.5 h-3.5" />
                                            Asignar / Cambiar
                                        </button>
                                        <button
                                            onClick={() => handleOpenHistory(comp)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-sky-200 border border-slate-700 text-xs font-semibold hover:bg-slate-700 active:scale-95 transition-all duration-150 cursor-pointer"
                                        >
                                            <History className="w-3.5 h-3.5" />
                                            Ex-usuarios
                                        </button>
                                    </div>
                                </div>

                                <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                    <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1.5">
                                        <div className="font-bold text-blue-900 flex items-center gap-1.5">
                                            <Cpu className="w-4 h-4 text-[#1D4ED8]" />
                                            Especificaciones de hardware
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Procesador:</span>{" "}
                                            {comp.processor || "No especificado"}
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Memoria y disco:</span>{" "}
                                            {comp.ram_gb} GB RAM · {comp.storage_capacity} (
                                            {comp.storage_type})
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Sistema y Office:</span>{" "}
                                            {comp.operating_system} · {comp.office_package}
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1.5">
                                        <div className="font-bold text-blue-900 flex items-center gap-1.5">
                                            <User className="w-4 h-4 text-[#1D4ED8]" />
                                            Asignación y trazabilidad
                                        </div>
                                        <div className="text-slate-800">
                                            <span className="font-semibold">Responsable actual:</span>{" "}
                                            {comp.current_employee_name ? (
                                                <span className="font-bold text-[#1D4ED8]">
                                                    {comp.current_employee_name}
                                                </span>
                                            ) : (
                                                <span className="text-amber-700 font-semibold">
                                                    En stock (IT ROOM)
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">
                                                Ex-usuario anterior:
                                            </span>{" "}
                                            {comp.last_ex_user_name || "Sin propietarios previos"}
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Planta:</span>{" "}
                                            {comp.plant_name} ({comp.department_name || "Almacén TI"})
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80 space-y-1.5">
                                        <div className="font-bold text-blue-900 flex items-center gap-1.5">
                                            <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
                                            Seguridad y control administrativo
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Antivirus:</span>{" "}
                                            {comp.antivirus_name || "ESET Endpoint Security"}
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Factura:</span>{" "}
                                            {comp.invoice_number || "Sin factura"}
                                        </div>
                                        <div className="text-slate-700">
                                            <span className="font-semibold">Notas:</span>{" "}
                                            {comp.notes || "Sin observaciones"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white border-2 border-blue-200 rounded-xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#0B192C] text-white text-xs uppercase tracking-wider">
                                    <th className="py-3.5 px-4 font-bold">Hostname</th>
                                    <th className="py-3.5 px-4 font-bold">Serie (S/N)</th>
                                    <th className="py-3.5 px-4 font-bold">Marca / Modelo</th>
                                    <th className="py-3.5 px-4 font-bold">Planta</th>
                                    <th className="py-3.5 px-4 font-bold">Usuario actual</th>
                                    <th className="py-3.5 px-4 font-bold">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-100 text-xs">
                                {filteredComputers.map((comp) => (
                                    <tr
                                        key={comp.id}
                                        className="hover:bg-blue-50/60 transition-colors"
                                    >
                                        <td className="py-3 px-4 font-mono font-bold text-[#0B192C]">
                                            {comp.hostname}
                                        </td>
                                        <td className="py-3 px-4 font-mono text-slate-700">
                                            {comp.serial_number}
                                        </td>
                                        <td className="py-3 px-4 font-semibold text-slate-800">
                                            {comp.brand} {comp.model}
                                        </td>
                                        <td className="py-3 px-4 text-slate-600">
                                            {comp.plant_name}
                                        </td>
                                        <td className="py-3 px-4 font-semibold text-blue-800">
                                            {comp.current_employee_name || "Stock IT ROOM"}
                                        </td>
                                        <td className="py-3 px-4">
                                            <button
                                                onClick={() => setAssignModalComputer(comp)}
                                                className="px-3 py-1 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-blue-800 cursor-pointer"
                                            >
                                                Asignar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showQrScannerModal && (
                <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
                        <div className="bg-[#0B192C] px-6 py-4 text-white flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <QrCode className="w-5 h-5 text-sky-300" />
                                <div>
                                    <h3 className="text-base font-bold">
                                        Escáner inteligente de código QR
                                    </h3>
                                    <p className="text-xs text-sky-200">
                                        Compatible con etiquetas inferiores de HP, Dell, Lenovo y
                                        lectores láser USB
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={handleCloseQrModal}
                                className="p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5 text-xs">
                            <div id="qr-file-temp" className="hidden" />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {!cameraActive ? (
                                    <button
                                        type="button"
                                        onClick={startCameraScanner}
                                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
                                    >
                                        <Camera className="w-4 h-4" />
                                        Activar cámara en vivo
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={stopCameraScanner}
                                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                        Detener cámara
                                    </button>
                                )}

                                <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold transition-all active:scale-95 cursor-pointer">
                                    <Upload className="w-4 h-4 text-blue-700" />
                                    <span>Subir foto del QR</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleQrImageUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>

                            {cameraActive && (
                                <div className="rounded-xl overflow-hidden border-2 border-blue-300 bg-slate-950 p-2">
                                    <div id="qr-reader-viewport" className="w-full" />
                                    <p className="text-center text-[11px] text-sky-200 mt-2">
                                        Acerca el código QR de la tapa inferior de la laptop a la
                                        cámara...
                                    </p>
                                </div>
                            )}

                            {cameraError && (
                                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-medium">
                                    {cameraError}
                                </div>
                            )}

                            <div className="pt-3 border-t border-slate-200">
                                <label className="block font-bold text-slate-800 mb-1">
                                    Pistola lectora USB / Handheld o pegar texto del código QR:
                                </label>
                                <p className="text-slate-500 mb-2">
                                    Si usas un lector USB o copiaste el enlace del QR de HP,
                                    pégalo aquí y presiona Enter:
                                </p>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        processQrResult(qrManualInput);
                                    }}
                                    className="flex gap-2"
                                >
                                    <input
                                        type="text"
                                        autoFocus
                                        value={qrManualInput}
                                        onChange={(e) => setQrManualInput(e.target.value)}
                                        placeholder="Escanea con lector USB o pega el contenido del QR..."
                                        className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-slate-300 focus:border-[#1D4ED8] focus:outline-none font-mono"
                                    />
                                    <button
                                        type="submit"
                                        className="px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-blue-950 text-white font-bold cursor-pointer"
                                    >
                                        Procesar
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showCreateModal && isAdmin && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <h3 className="text-base font-bold text-[#0B192C]">
                                Registrar nueva computadora o tablet
                            </h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {qrPreFillBanner && (
                            <div className="mb-4 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-900 font-semibold">
                                <Sparkles className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                                <span>{qrPreFillBanner}</span>
                            </div>
                        )}

                        <form
                            onSubmit={handleCreateComputer}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs"
                        >
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Hostname consecutivo *
                                </label>
                                <input
                                    required
                                    value={newComputer.hostname}
                                    onChange={(e) =>
                                        setNewComputer({ ...newComputer, hostname: e.target.value })
                                    }
                                    placeholder="Ej. LP-SLP-015"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Número de serie (leído del QR) *
                                </label>
                                <input
                                    required
                                    value={newComputer.serial_number}
                                    onChange={(e) =>
                                        setNewComputer({
                                            ...newComputer,
                                            serial_number: e.target.value,
                                        })
                                    }
                                    placeholder="Ej. 5CD3991ABC"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Tipo de equipo *
                                </label>
                                <select
                                    value={newComputer.device_type}
                                    onChange={(e) =>
                                        setNewComputer({
                                            ...newComputer,
                                            device_type: e.target.value,
                                        })
                                    }
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="LAPTOP">LAPTOP</option>
                                    <option value="PRODESK">PRODESK (Escritorio)</option>
                                    <option value="TABLET">TABLET</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Planta *
                                </label>
                                <select
                                    value={newComputer.plant_id}
                                    onChange={(e) =>
                                        setNewComputer({
                                            ...newComputer,
                                            plant_id: Number(e.target.value),
                                        })
                                    }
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
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Marca *
                                </label>
                                <input
                                    required
                                    value={newComputer.brand}
                                    onChange={(e) =>
                                        setNewComputer({ ...newComputer, brand: e.target.value })
                                    }
                                    placeholder="HP, Dell, Lenovo..."
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Modelo *
                                </label>
                                <input
                                    required
                                    value={newComputer.model}
                                    onChange={(e) =>
                                        setNewComputer({ ...newComputer, model: e.target.value })
                                    }
                                    placeholder="Ej. ProBook 440 G10"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Memoria RAM (GB)
                                </label>
                                <input
                                    type="number"
                                    value={newComputer.ram_gb}
                                    onChange={(e) =>
                                        setNewComputer({
                                            ...newComputer,
                                            ram_gb: Number(e.target.value),
                                        })
                                    }
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Procesador
                                </label>
                                <input
                                    value={newComputer.processor}
                                    onChange={(e) =>
                                        setNewComputer({
                                            ...newComputer,
                                            processor: e.target.value,
                                        })
                                    }
                                    placeholder="Ej. Intel Core i5-1335U"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">
                                    Empleado asignado (dejar vacío si entra a stock IT ROOM)
                                </label>
                                <select
                                    value={newComputer.current_employee_id}
                                    onChange={(e) =>
                                        setNewComputer({
                                            ...newComputer,
                                            current_employee_id: e.target.value,
                                        })
                                    }
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                >
                                    <option value="">-- Guardar en almacén (IT ROOM) --</option>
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
                                    Guardar computadora
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {assignModalComputer && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Asignar o reasignar: {assignModalComputer.hostname}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    El usuario actual pasará automáticamente al historial de
                                    ex-usuarios.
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
                                    Nuevo empleado que recibe el equipo *
                                </label>
                                <select
                                    required
                                    value={assignForm.new_employee_id}
                                    onChange={(e) =>
                                        setAssignForm({
                                            ...assignForm,
                                            new_employee_id: e.target.value,
                                        })
                                    }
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
                                        Motivo por el que dejó el equipo{" "}
                                        {assignModalComputer.current_employee_name}
                                    </label>
                                    <select
                                        value={assignForm.return_reason}
                                        onChange={(e) =>
                                            setAssignForm({
                                                ...assignForm,
                                                return_reason: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
                                    >
                                        <option value="CHANGE">CHANGE (Cambio de equipo)</option>
                                        <option value="UPGRADE">
                                            UPGRADE (Renovación / Mejora)
                                        </option>
                                        <option value="TERMINATION">
                                            TERMINATION (Baja de personal)
                                        </option>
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
                                            setAssignForm({
                                                ...assignForm,
                                                responsive_letter_signed: e.target.checked,
                                            })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span className="font-semibold text-slate-800">
                                        ¿Ya firmó su carta responsiva física?
                                    </span>
                                </label>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={assignForm.responsive_letter_nas}
                                        onChange={(e) =>
                                            setAssignForm({
                                                ...assignForm,
                                                responsive_letter_nas: e.target.checked,
                                            })
                                        }
                                        className="w-4 h-4 accent-[#1D4ED8]"
                                    />
                                    <span className="font-semibold text-slate-800">
                                        ¿Ya se escaneó y subió la responsiva al servidor NAS?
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
                                    Confirmar asignación
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {historyModalComputer && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Historial de asignaciones y ex-usuarios:{" "}
                                    {historyModalComputer.hostname}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Serie: {historyModalComputer.serial_number} ·{" "}
                                    {historyModalComputer.brand} {historyModalComputer.model}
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
                                                ? "bg-[#F0F7FF] border-blue-300"
                                                : "bg-slate-50 border-slate-200"
                                            }`}
                                    >
                                        <div>
                                            <div className="font-bold text-sm text-[#0B192C]">
                                                {item.employee_name}{" "}
                                                <span className="font-normal text-xs text-slate-500">
                                                    · {item.department_name}
                                                </span>
                                            </div>
                                            <div className="text-slate-600 font-mono mt-0.5">
                                                Entregado: {String(item.assigned_date).split("T")[0]}
                                                {item.returned_date
                                                    ? ` → Devuelto: ${String(item.returned_date).split("T")[0]} (${item.return_reason})`
                                                    : " → En uso actualmente"}
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="font-bold text-[#1D4ED8]">
                                                {item.is_current ? "Usuario actual" : "Ex-usuario"}
                                            </div>
                                            <div className="text-slate-500 mt-0.5">
                                                NAS:{" "}
                                                {item.responsive_letter_nas ? "Subida OK" : "Pendiente"}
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
