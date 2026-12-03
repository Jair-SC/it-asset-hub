import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Trash2,
  Plus,
  X
} from 'lucide-react';

const API_BASE_URL = `http://${window.location.hostname}:3005/api`;

const FALLBACK_PLANTS = [
  { id: 1, code: 'MX-P2', name: 'Planta 2', country: 'MX', city: 'San Luis Potosí' },
  { id: 2, code: 'MX-P3', name: 'Planta 3', country: 'MX', city: 'San Luis Potosí' },
  { id: 3, code: 'US-NB', name: 'Planta New Boston', country: 'US', city: 'New Boston' },
];

export default function OperationsModule() {
  const [maintenances, setMaintenances] = useState([]);
  const [destructions, setDestructions] = useState([]);
  const [computers, setComputers] = useState([]);
  const [printers, setPrinters] = useState([]);
  const [plants, setPlants] = useState(FALLBACK_PLANTS);

  const [activeSubTab, setActiveSubTab] = useState('maintenances');
  const [showMaintModal, setShowMaintModal] = useState(false);
  const [showDestModal, setShowDestModal] = useState(false);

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
    plant_id: 1,
    reason: 'IRREPARABLE_DAMAGE',
    status: 'PENDING_DESTRUCTION',
    notes: '',
  });

  const loadData = async () => {
    try {
      const [mntRes, dstRes, compRes, prnRes, plantRes] = await Promise.all([
        fetch(`${API_BASE_URL}/operations/maintenances`),
        fetch(`${API_BASE_URL}/operations/destructions`),
        fetch(`${API_BASE_URL}/computers`),
        fetch(`${API_BASE_URL}/devices/printers`),
        fetch(`${API_BASE_URL}/catalogs/plants`),
      ]);
      if (mntRes.ok) setMaintenances(await mntRes.json());
      if (dstRes.ok) setDestructions(await dstRes.json());
      if (compRes.ok) setComputers(await compRes.json());
      if (prnRes.ok) setPrinters(await prnRes.json());
      if (plantRes.ok) setPlants(await plantRes.json());
    } catch (err) {
      console.error('Error al cargar operaciones:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateMaintenance = async (e) => {
    e.preventDefault();
    try {
      const formattedDate = maintForm.maintenance_date.replace('T', ' ') + ':00';
      const res = await fetch(`${API_BASE_URL}/operations/maintenances`, {
        method: 'POST',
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
      if (res.ok) await loadData();
    } catch (err) {
      console.error('Error al registrar mantenimiento:', err);
    }
    setShowMaintModal(false);
  };

  const handleCreateDestruction = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/operations/destructions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...destForm,
          plant_id: Number(destForm.plant_id),
        }),
      });
      if (res.ok) await loadData();
    } catch (err) {
      console.error('Error al registrar baja para destrucción:', err);
    }
    setShowDestModal(false);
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
    } catch (err) {
      console.error('Error al confirmar destrucción:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border-2 border-blue-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider mb-0.5">
            Departamento de TI
          </div>
          <h2 className="text-xl font-bold text-[#0B192C]">
            Mantenimientos de equipos y control para destrucción
          </h2>
        </div>

        <div>
          {activeSubTab === 'maintenances' ? (
            <button
              onClick={() => setShowMaintModal(true)}
              className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Registrar mantenimiento
            </button>
          ) : (
            <button
              onClick={() => setShowDestModal(true)}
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
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
            activeSubTab === 'maintenances'
              ? 'bg-[#0B192C] text-white'
              : 'text-slate-600 hover:bg-[#EEF4FB]'
          }`}
        >
          Bitácora de mantenimientos ({maintenances.length})
        </button>
        <button
          onClick={() => setActiveSubTab('destructions')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
            activeSubTab === 'destructions'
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

                  <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-bold text-sky-200">
                    {m.maintenance_category === 'PREVENTIVE'
                      ? 'Mantenimiento preventivo'
                      : m.maintenance_category === 'CORRECTIVE'
                      ? 'Mantenimiento correctivo'
                      : 'Actualización (upgrade)'}
                  </span>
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
              No hay artículos registrados en control para destrucción.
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
                        · {d.brand} {d.model} · Serie: {d.serial_number || 'Sin serie'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        d.status === 'DESTROYED'
                          ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                          : 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                      }`}
                    >
                      {d.status === 'DESTROYED'
                        ? `Destruido (${String(d.destruction_date).split('T')[0]})`
                        : 'Pendiente de destrucción'}
                    </span>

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
                    <strong className="text-slate-900">{d.reason}</strong>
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
              <h3 className="text-base font-bold text-[#0B192C]">Registrar mantenimiento de equipo</h3>
              <button
                onClick={() => setShowMaintModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMaintenance} className="space-y-4 text-xs">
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
                  onClick={() => setShowMaintModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                >
                  Guardar mantenimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDestModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0B192C]">
                Registrar equipo o accesorio para destrucción
              </h3>
              <button
                onClick={() => setShowDestModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDestruction} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                <label className="block font-semibold text-slate-700 mb-1">Tipo de artículo *</label>
                <select
                  value={destForm.item_type}
                  onChange={(e) => setDestForm({ ...destForm, item_type: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white"
                >
                  <option value="COMPUTER">Computadora</option>
                  <option value="MONITOR">Monitor</option>
                  <option value="PRINTER">Impresora</option>
                  <option value="MOBILE_DEVICE">Celular / handheld</option>
                  <option value="PERIPHERAL">Periférico (teclado/mouse)</option>
                  <option value="ACCESSORY">Accesorio / cargador</option>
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

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Marca</label>
                <input
                  value={destForm.brand}
                  onChange={(e) => setDestForm({ ...destForm, brand: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Número de serie</label>
                <input
                  value={destForm.serial_number}
                  onChange={(e) => setDestForm({ ...destForm, serial_number: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowDestModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                >
                  Guardar registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}