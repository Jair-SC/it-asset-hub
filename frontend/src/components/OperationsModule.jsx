import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Trash2,
  Plus,
  Pencil,
  X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

export default function OperationsModule() {
  const [maintenances, setMaintenances] = useState([]);
  const [destructions, setDestructions] = useState([]);
  const [computers, setComputers] = useState([]);
  const [printers, setPrinters] = useState([]);
  const [mobiles, setMobiles] = useState([]);
  const [plants, setPlants] = useState([]);

  const [activeSubTab, setActiveSubTab] = useState('maintenances');
  const [showMaintModal, setShowMaintModal] = useState(false);
  const [editingMaintId, setEditingMaintId] = useState(null);

  const [showDestModal, setShowDestModal] = useState(false);
  const [editingDestId, setEditingDestId] = useState(null);

  const [maintForm, setMaintForm] = useState({
    equipment_type: 'COMPUTER',
    computer_id: '',
    printer_id: '',
    maintenance_category: 'PREVENTIVE',
    maintenance_date: new Date().toISOString().slice(0, 16),
    description: '',
  });

  const [destForm, setDestForm] = useState({
    item_name: '',
    item_type: 'PERIPHERAL',
    brand: '',
    model: '',
    serial_number: '',
    computer_id: '',
    printer_id: '',
    mobile_device_id: '',
    plant_id: 1,
    reason: 'IRREPARABLE_DAMAGE',
    status: 'PENDING_DESTRUCTION',
    destruction_date: '',
    notes: '',
  });

  const loadData = async () => {
    try {
      const [mntRes, dstRes, compRes, prnRes, mobRes, plantRes] = await Promise.all([
        fetch(`${API_BASE_URL}/operations/maintenances`),
        fetch(`${API_BASE_URL}/operations/destructions`),
        fetch(`${API_BASE_URL}/computers`),
        fetch(`${API_BASE_URL}/devices/printers`),
        fetch(`${API_BASE_URL}/devices/mobiles`),
        fetch(`${API_BASE_URL}/catalogs/plants`),
      ]);
      if (mntRes.ok) setMaintenances(await mntRes.json());
      if (dstRes.ok) setDestructions(await dstRes.json());
      if (compRes.ok) setComputers(await compRes.json());
      if (prnRes.ok) setPrinters(await prnRes.json());
      if (mobRes.ok) setMobiles(await mobRes.json());
      if (plantRes.ok) setPlants(await plantRes.json());
    } catch {
      return;
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreateMaint = () => {
    setEditingMaintId(null);
    setMaintForm({
      equipment_type: 'COMPUTER',
      computer_id: '',
      printer_id: '',
      maintenance_category: 'PREVENTIVE',
      maintenance_date: new Date().toISOString().slice(0, 16),
      description: '',
    });
    setShowMaintModal(true);
  };

  const handleOpenEditMaint = (m) => {
    setEditingMaintId(m.id);
    setMaintForm({
      equipment_type: m.equipment_type || 'COMPUTER',
      computer_id: m.computer_id ? String(m.computer_id) : '',
      printer_id: m.printer_id ? String(m.printer_id) : '',
      maintenance_category: m.maintenance_category || 'PREVENTIVE',
      maintenance_date: String(m.maintenance_date || '').replace(' ', 'T').slice(0, 16),
      description: m.description || '',
    });
    setShowMaintModal(true);
  };

  const handleSaveMaintenance = async (e) => {
    e.preventDefault();
    try {
      const formattedDate = maintForm.maintenance_date.replace('T', ' ') + (maintForm.maintenance_date.length === 16 ? ':00' : '');
      const url = editingMaintId
        ? `${API_BASE_URL}/operations/maintenances/${editingMaintId}`
        : `${API_BASE_URL}/operations/maintenances`;
      const method = editingMaintId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipment_type: maintForm.equipment_type,
          computer_id: maintForm.equipment_type === 'COMPUTER' ? Number(maintForm.computer_id) : null,
          printer_id: maintForm.equipment_type === 'PRINTER' ? Number(maintForm.printer_id) : null,
          maintenance_category: maintForm.maintenance_category,
          maintenance_date: formattedDate,
          description: maintForm.description,
        }),
      });
      if (res.ok) {
        await loadData();
        setShowMaintModal(false);
        setEditingMaintId(null);
      }
    } catch {
      return;
    }
  };

  const handleOpenCreateDest = () => {
    setEditingDestId(null);
    setDestForm({
      item_name: '',
      item_type: 'PERIPHERAL',
      brand: '',
      model: '',
      serial_number: '',
      computer_id: '',
      printer_id: '',
      mobile_device_id: '',
      plant_id: plants[0]?.id || 1,
      reason: 'IRREPARABLE_DAMAGE',
      status: 'PENDING_DESTRUCTION',
      destruction_date: '',
      notes: '',
    });
    setShowDestModal(true);
  };

  const handleOpenEditDest = (d) => {
    setEditingDestId(d.id);
    setDestForm({
      item_name: d.item_name || '',
      item_type: d.item_type || 'PERIPHERAL',
      brand: d.brand || '',
      model: d.model || '',
      serial_number: d.serial_number || '',
      computer_id: d.computer_id ? String(d.computer_id) : '',
      printer_id: d.printer_id ? String(d.printer_id) : '',
      mobile_device_id: d.mobile_device_id ? String(d.mobile_device_id) : '',
      plant_id: d.plant_id || plants[0]?.id || 1,
      reason: d.reason || 'IRREPARABLE_DAMAGE',
      status: d.status || 'PENDING_DESTRUCTION',
      destruction_date: d.destruction_date ? String(d.destruction_date).split('T')[0] : '',
      notes: d.notes || '',
    });
    setShowDestModal(true);
  };

  const handleLinkedAssetChange = (type, assetId) => {
    if (!assetId) {
      setDestForm({ ...destForm, computer_id: '', printer_id: '', mobile_device_id: '' });
      return;
    }
    if (type === 'COMPUTER') {
      const c = computers.find((item) => String(item.id) === assetId);
      setDestForm({
        ...destForm,
        computer_id: assetId,
        printer_id: '',
        mobile_device_id: '',
        item_name: c ? `${c.hostname} (${c.brand} ${c.model})` : destForm.item_name,
        brand: c?.brand || destForm.brand,
        model: c?.model || destForm.model,
        serial_number: c?.serial_number || destForm.serial_number,
        plant_id: c?.plant_id || destForm.plant_id,
      });
    } else if (type === 'PRINTER') {
      const p = printers.find((item) => String(item.id) === assetId);
      setDestForm({
        ...destForm,
        computer_id: '',
        printer_id: assetId,
        mobile_device_id: '',
        item_name: p ? `${p.name} (${p.brand} ${p.model})` : destForm.item_name,
        brand: p?.brand || destForm.brand,
        model: p?.model || destForm.model,
        serial_number: p?.serial_number || destForm.serial_number,
        plant_id: p?.plant_id || destForm.plant_id,
      });
    } else if (type === 'MOBILE_DEVICE') {
      const m = mobiles.find((item) => String(item.id) === assetId);
      setDestForm({
        ...destForm,
        computer_id: '',
        printer_id: '',
        mobile_device_id: assetId,
        item_name: m ? `${m.hostname_or_tag || m.model} (${m.brand})` : destForm.item_name,
        brand: m?.brand || destForm.brand,
        model: m?.model || destForm.model,
        serial_number: m?.serial_number || destForm.serial_number,
        plant_id: m?.plant_id || destForm.plant_id,
      });
    }
  };

  const handleSaveDestruction = async (e) => {
    e.preventDefault();
    try {
      const url = editingDestId
        ? `${API_BASE_URL}/operations/destructions/${editingDestId}`
        : `${API_BASE_URL}/operations/destructions`;
      const method = editingDestId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...destForm,
          plant_id: Number(destForm.plant_id),
          computer_id: destForm.computer_id ? Number(destForm.computer_id) : null,
          printer_id: destForm.printer_id ? Number(destForm.printer_id) : null,
          mobile_device_id: destForm.mobile_device_id ? Number(destForm.mobile_device_id) : null,
          destruction_date: destForm.destruction_date || null,
        }),
      });
      if (res.ok) {
        await loadData();
        setShowDestModal(false);
        setEditingDestId(null);
      }
    } catch {
      return;
    }
  };

  const handleMarkDestroyed = async (item) => {
    try {
      const res = await fetch(`${API_BASE_URL}/operations/destructions/${item.id}/complete`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destruction_date: new Date().toISOString().split('T')[0],
          notes: item.notes,
        }),
      });
      if (res.ok) await loadData();
    } catch {
      return;
    }
  };

  const getReasonLabel = (reason) => {
    const map = {
      OBSOLETE: 'Obsoleto',
      IRREPARABLE_DAMAGE: 'Daño irreparable',
      END_OF_LIFE: 'Fin de vida útil',
      OTHER: 'Otro motivo',
    };
    return map[reason] || reason;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
            Soporte técnico y disposición final de activos
          </div>
          <h2 className="text-xl font-bold text-[#0B192C]">
            Mantenimientos de equipos y control para destrucción
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Cada mantenimiento registrado incrementa automáticamente el contador histórico de esa computadora.
          </p>
        </div>

        <div>
          {activeSubTab === 'maintenances' ? (
            <button
              onClick={handleOpenCreateMaint}
              className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Registrar mantenimiento
            </button>
          ) : (
            <button
              onClick={handleOpenCreateDest}
              className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Enviar artículo a destrucción
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border-2 border-slate-300/80 rounded-xl w-fit">
        <button
          onClick={() => setActiveSubTab('maintenances')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'maintenances'
              ? 'bg-[#0B192C] text-white'
              : 'text-slate-600 hover:bg-[#EEF4FB]'
            }`}
        >
          Bitácora de mantenimientos ({maintenances.length})
        </button>
        <button
          onClick={() => setActiveSubTab('destructions')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${activeSubTab === 'destructions'
              ? 'bg-[#0B192C] text-white'
              : 'text-slate-600 hover:bg-[#EEF4FB]'
            }`}
        >
          Control para destrucción ({destructions.length})
        </button>
      </div>

      {activeSubTab === 'maintenances' ? (
        <div className="space-y-4">
          {maintenances.length === 0 ? (
            <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
              No hay mantenimientos registrados todavía.
            </div>
          ) : (
            maintenances.map((m) => (
              <div
                key={m.id}
                className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
              >
                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Wrench className="w-5 h-5 text-sky-300" />
                    <div>
                      <span className="font-mono text-base font-bold text-white">
                        {m.computer_hostname || m.printer_name || 'Equipo'}
                      </span>
                      <span className="text-xs text-sky-300 ml-2">
                        · {m.equipment_type === 'COMPUTER' ? 'Computadora' : 'Impresora'} · Serie:{' '}
                        {m.computer_serial || m.printer_serial || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold text-sky-200">
                      {m.maintenance_category === 'PREVENTIVE'
                        ? 'Mantenimiento preventivo'
                        : m.maintenance_category === 'CORRECTIVE'
                          ? 'Mantenimiento correctivo'
                          : 'Actualización (upgrade)'}
                    </span>
                    <button
                      onClick={() => handleOpenEditMaint(m)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-white text-xs space-y-1.5">
                  <div className="text-slate-500">
                    Fecha de servicio:{' '}
                    <strong className="text-slate-900 font-mono">
                      {String(m.maintenance_date).replace('T', ' ').slice(0, 16)}
                    </strong>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F8FD] border border-blue-200/80 text-slate-800">
                    <strong>Trabajo realizado:</strong> {m.description}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {destructions.length === 0 ? (
            <div className="bg-white border-2 border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
              No hay equipos ni accesorios en lista de destrucción.
            </div>
          ) : (
            destructions.map((d) => (
              <div
                key={d.id}
                className="bg-white border-2 border-slate-300/90 rounded-xl shadow-xs overflow-hidden"
              >
                <div className="bg-[#0B192C] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Trash2 className="w-5 h-5 text-red-300" />
                    <div>
                      <span className="text-base font-bold text-white">{d.item_name}</span>
                      <span className="text-xs text-sky-300 ml-2">
                        · {d.brand || 'S/M'} {d.model || ''} · Serie: {d.serial_number || 'Sin serie'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${d.status === 'DESTROYED'
                          ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                          : 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                        }`}
                    >
                      {d.status === 'DESTROYED'
                        ? `Destruido (${d.destruction_date ? String(d.destruction_date).split('T')[0] : 'OK'})`
                        : 'Pendiente de destrucción'}
                    </span>

                    <button
                      onClick={() => handleOpenEditDest(d)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>

                    {d.status === 'PENDING_DESTRUCTION' && (
                      <button
                        onClick={() => handleMarkDestroyed(d)}
                        className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
                      >
                        Confirmar destrucción física
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white text-xs">
                  <div>
                    <span className="text-slate-500">Planta: </span>
                    <strong className="text-slate-900">{d.plant_name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Motivo de desecho: </span>
                    <strong className="text-slate-900">{getReasonLabel(d.reason)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Observaciones: </span>
                    <span className="text-slate-700">{d.notes || 'Sin notas'}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showMaintModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0B192C]">
                {editingMaintId ? 'Editar mantenimiento de equipo' : 'Registrar mantenimiento de equipo'}
              </h3>
              <button
                onClick={() => {
                  setShowMaintModal(false);
                  setEditingMaintId(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaintenance} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tipo de equipo *</label>
                <select
                  value={maintForm.equipment_type}
                  onChange={(e) => setMaintForm({ ...maintForm, equipment_type: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  <option value="COMPUTER">Computadora / laptop</option>
                  <option value="PRINTER">Impresora / Zebra</option>
                </select>
              </div>

              {maintForm.equipment_type === 'COMPUTER' ? (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Computadora *</label>
                  <select
                    required
                    value={maintForm.computer_id}
                    onChange={(e) => setMaintForm({ ...maintForm, computer_id: e.target.value })}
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
              ) : (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Impresora *</label>
                  <select
                    required
                    value={maintForm.printer_id}
                    onChange={(e) => setMaintForm({ ...maintForm, printer_id: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">-- Seleccionar impresora --</option>
                    {printers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.serial_number})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Categoría *</label>
                <select
                  value={maintForm.maintenance_category}
                  onChange={(e) => setMaintForm({ ...maintForm, maintenance_category: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  <option value="PREVENTIVE">Mantenimiento preventivo</option>
                  <option value="CORRECTIVE">Mantenimiento correctivo</option>
                  <option value="UPGRADE">Actualización de hardware (upgrade)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fecha y hora *</label>
                <input
                  type="datetime-local"
                  required
                  value={maintForm.maintenance_date}
                  onChange={(e) => setMaintForm({ ...maintForm, maintenance_date: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Descripción del trabajo realizado *
                </label>
                <textarea
                  rows={3}
                  required
                  value={maintForm.description}
                  onChange={(e) => setMaintForm({ ...maintForm, description: e.target.value })}
                  placeholder="Ej. Limpieza interna, cambio de pasta térmica y actualización de BIOS."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowMaintModal(false);
                    setEditingMaintId(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                >
                  {editingMaintId ? 'Guardar cambios' : 'Guardar mantenimiento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDestModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-blue-200 rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0B192C]">
                {editingDestId ? 'Editar artículo para destrucción' : 'Registrar equipo o accesorio para destrucción'}
              </h3>
              <button
                onClick={() => {
                  setShowDestModal(false);
                  setEditingDestId(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDestruction} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tipo de artículo *</label>
                <select
                  value={destForm.item_type}
                  onChange={(e) =>
                    setDestForm({
                      ...destForm,
                      item_type: e.target.value,
                      computer_id: '',
                      printer_id: '',
                      mobile_device_id: '',
                    })
                  }
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  <option value="COMPUTER">Computadora</option>
                  <option value="PRINTER">Impresora / Zebra</option>
                  <option value="MOBILE_DEVICE">Celular / handheld</option>
                  <option value="MONITOR">Monitor</option>
                  <option value="PERIPHERAL">Periférico (teclado/mouse)</option>
                  <option value="NETWORK_EQUIPMENT">Equipo de red (switch/AP/router)</option>
                  <option value="ACCESSORY">Accesorio / cargador</option>
                  <option value="OTHER">Otro</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Planta *</label>
                <select
                  value={destForm.plant_id}
                  onChange={(e) => setDestForm({ ...destForm, plant_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  {plants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {destForm.item_type === 'COMPUTER' && (
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Vincular con computadora del inventario (opcional)
                  </label>
                  <select
                    value={destForm.computer_id}
                    onChange={(e) => handleLinkedAssetChange('COMPUTER', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">-- Captura manual (sin vincular) --</option>
                    {computers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.hostname} · {c.brand} {c.model} ({c.serial_number})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {destForm.item_type === 'PRINTER' && (
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Vincular con impresora del inventario (opcional)
                  </label>
                  <select
                    value={destForm.printer_id}
                    onChange={(e) => handleLinkedAssetChange('PRINTER', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">-- Captura manual (sin vincular) --</option>
                    {printers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.brand} {p.model} ({p.serial_number})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {destForm.item_type === 'MOBILE_DEVICE' && (
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Vincular con celular/handheld del inventario (opcional)
                  </label>
                  <select
                    value={destForm.mobile_device_id}
                    onChange={(e) => handleLinkedAssetChange('MOBILE_DEVICE', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">-- Captura manual (sin vincular) --</option>
                    {mobiles.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.hostname_or_tag || m.serial_number} · {m.brand} {m.model}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Nombre del artículo *</label>
                <input
                  required
                  value={destForm.item_name}
                  onChange={(e) => setDestForm({ ...destForm, item_name: e.target.value })}
                  placeholder="Ej. Monitor Dell 22 pulgadas / Teclado USB"
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Marca</label>
                <input
                  value={destForm.brand}
                  onChange={(e) => setDestForm({ ...destForm, brand: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Modelo</label>
                <input
                  value={destForm.model}
                  onChange={(e) => setDestForm({ ...destForm, model: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Número de serie</label>
                <input
                  value={destForm.serial_number}
                  onChange={(e) => setDestForm({ ...destForm, serial_number: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Motivo de desecho *</label>
                <select
                  value={destForm.reason}
                  onChange={(e) => setDestForm({ ...destForm, reason: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  <option value="IRREPARABLE_DAMAGE">Daño irreparable</option>
                  <option value="OBSOLETE">Obsoleto</option>
                  <option value="END_OF_LIFE">Fin de vida útil</option>
                  <option value="OTHER">Otro</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Estado</label>
                <select
                  value={destForm.status}
                  onChange={(e) => setDestForm({ ...destForm, status: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  <option value="PENDING_DESTRUCTION">Pendiente de destrucción</option>
                  <option value="DESTROYED">Destruido</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fecha de destrucción (si aplica)</label>
                <input
                  type="date"
                  value={destForm.destruction_date}
                  onChange={(e) => setDestForm({ ...destForm, destruction_date: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Observaciones / dictamen técnico</label>
                <textarea
                  rows={2}
                  value={destForm.notes}
                  onChange={(e) => setDestForm({ ...destForm, notes: e.target.value })}
                  placeholder="Motivo detallado de la baja, folio de recicladora..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowDestModal(false);
                    setEditingDestId(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                >
                  {editingDestId ? 'Guardar cambios' : 'Guardar registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}