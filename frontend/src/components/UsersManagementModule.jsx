import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    UserPlus,
    Users,
    CheckCircle2,
    XCircle,
    Eye,
    EyeOff,
    Trash2,
    AlertTriangle,
    X
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:3005/api';

export default function UsersManagementModule() {
    const currentUser = JSON.parse(localStorage.getItem('it_hub_user') || '{}');

    const [users, setUsers] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [newUser, setNewUser] = useState({
        full_name: '',
        username: '',
        email: '',
        role: 'TECHNICIAN',
        password: ''
    });

    const passwordRules = [
        { label: 'Mínimo 10 caracteres de longitud', valid: newUser.password.length >= 10 },
        { label: 'Al menos una letra mayúscula (A-Z)', valid: /[A-Z]/.test(newUser.password) },
        { label: 'Al menos una letra minúscula (a-z)', valid: /[a-z]/.test(newUser.password) },
        { label: 'Al menos un número (0-9)', valid: /[0-9]/.test(newUser.password) },
        { label: 'Al menos un símbolo especial (!@#$%^&*)', valid: /[^A-Za-z0-9]/.test(newUser.password) }
    ];

    const allRulesValid = passwordRules.every((r) => r.valid);

    const loadUsers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/users`);
            if (res.ok) {
                setUsers(await res.json());
            }
        } catch {
            return;
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!allRulesValid) {
            setErrorMsg('La contraseña debe cumplir todos los requisitos de seguridad.');
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/auth/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'No se pudo registrar el usuario.');
                return;
            }
            await loadUsers();
            setShowCreateModal(false);
            setNewUser({ full_name: '', username: '', email: '', role: 'TECHNICIAN', password: '' });
            setSuccessMsg('Usuario dado de alta. En su primer inicio de sesión escaneará su código QR 2FA.');
        } catch {
            setErrorMsg('Error de conexión con el servidor.');
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        setErrorMsg('');
        setSuccessMsg('');
        try {
            const res = await fetch(`${API_BASE_URL}/auth/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: newRole })
            });
            if (res.ok) {
                await loadUsers();
                setSuccessMsg('El rol del usuario se actualizó correctamente.');
            }
        } catch {
            return;
        }
    };

    const handleToggleActive = async (userObj) => {
        const nextStatus = !userObj.is_active;
        try {
            const res = await fetch(`${API_BASE_URL}/auth/users/${userObj.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: nextStatus })
            });
            if (res.ok) {
                await loadUsers();
            }
        } catch {
            return;
        }
    };

    const handleConfirmDelete = async () => {
        if (!userToDelete) return;
        setErrorMsg('');
        setSuccessMsg('');

        try {
            const res = await fetch(`${API_BASE_URL}/auth/users/${userToDelete.id}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'No se pudo eliminar el usuario.');
                setUserToDelete(null);
                return;
            }
            await loadUsers();
            setUserToDelete(null);
            setSuccessMsg(`El usuario ${userToDelete.full_name} fue eliminado permanentemente.`);
        } catch {
            setErrorMsg('Error de conexión al intentar eliminar el usuario.');
            setUserToDelete(null);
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
                        Gestión de usuarios del portal y privilegios
                    </h2>
                </div>

                <button
                    onClick={() => {
                        setErrorMsg('');
                        setShowCreateModal(true);
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] active:scale-95 transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap"
                >
                    <UserPlus className="w-4 h-4" />
                    Dar de alta usuario TI
                </button>
            </div>

            {successMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
                    <span>{successMsg}</span>
                    <button onClick={() => setSuccessMsg('')} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {errorMsg && !showCreateModal && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between">
                    <span>{errorMsg}</span>
                    <button onClick={() => setErrorMsg('')} className="text-rose-700 hover:text-rose-950 cursor-pointer">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white border-2 border-blue-200 rounded-xl p-4">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#0B192C] mb-1">
                        <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
                        Rol: Full privilegios (ADMIN)
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                        Acceso total al portal: puede registrar nuevas computadoras, dispositivos móviles, impresoras y servidores, además de administrar usuarios y realizar todas las operaciones.
                    </p>
                </div>

                <div className="bg-white border-2 border-slate-300 rounded-xl p-4">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#0B192C] mb-1">
                        <Users className="w-4 h-4 text-sky-600" />
                        Rol: Técnico (TECHNICIAN)
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                        Acceso operativo: puede hacer todo en el portal excepto registrar nuevas computadoras, registrar dispositivos móviles, registrar impresoras y registrar servidores.
                    </p>
                </div>
            </div>

            <div className="bg-white border-2 border-blue-200 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#0B192C] text-white text-xs uppercase tracking-wider">
                                <th className="py-3.5 px-4 font-bold">Nombre completo</th>
                                <th className="py-3.5 px-4 font-bold">Usuario</th>
                                <th className="py-3.5 px-4 font-bold">Correo</th>
                                <th className="py-3.5 px-4 font-bold">Estado 2FA</th>
                                <th className="py-3.5 px-4 font-bold">Rol asignado</th>
                                <th className="py-3.5 px-4 font-bold">Estado cuenta</th>
                                <th className="py-3.5 px-4 font-bold text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-100 text-xs">
                            {users.map((u) => {
                                const isSelf = currentUser?.id === u.id || currentUser?.username === u.username;
                                return (
                                    <tr key={u.id} className="hover:bg-blue-50/50 transition-colors">
                                        <td className="py-3.5 px-4 font-bold text-[#0B192C]">
                                            {u.full_name}
                                            {isSelf && (
                                                <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-[#1D4ED8] text-[10px] font-bold">
                                                    Tú
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4 font-mono text-blue-800 font-semibold">{u.username}</td>
                                        <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                                        <td className="py-3.5 px-4">
                                            {u.totp_enabled ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                                    2FA vinculado
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-bold">
                                                    Pendiente primer login
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <select
                                                value={u.role}
                                                onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                                className="px-3 py-1.5 rounded-lg border-2 border-blue-200 bg-[#F4F8FD] font-bold text-[#0B192C] focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
                                            >
                                                <option value="ADMIN">Full privilegios (Admin)</option>
                                                <option value="TECHNICIAN">Técnico</option>
                                            </select>
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <button
                                                onClick={() => handleToggleActive(u)}
                                                className={`px-3 py-1 rounded-lg font-bold cursor-pointer transition-all ${u.is_active
                                                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                                        : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                                                    }`}
                                            >
                                                {u.is_active ? 'Activo' : 'Suspendido'}
                                            </button>
                                        </td>
                                        <td className="py-3.5 px-4 text-center">
                                            {!isSelf ? (
                                                <button
                                                    onClick={() => setUserToDelete(u)}
                                                    title="Eliminar usuario"
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold transition-all active:scale-95 cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                    <span>Borrar</span>
                                                </button>
                                            ) : (
                                                <span className="text-[11px] text-slate-400 font-semibold">Sesión actual</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {userToDelete && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-rose-200 rounded-xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-start gap-3.5 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    ¿Eliminar usuario del portal?
                                </h3>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                    Estás a punto de borrar la cuenta de <strong>{userToDelete.full_name}</strong> (<span className="font-mono">{userToDelete.username}</span>). Esta persona ya no podrá iniciar sesión en el sistema.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 text-xs">
                            <button
                                type="button"
                                onClick={() => setUserToDelete(null)}
                                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                            >
                                Sí, borrar usuario
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showCreateModal && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-blue-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-base font-bold text-[#0B192C]">
                                    Dar de alta nuevo usuario del portal
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Cuando el usuario inicie sesión por primera vez escaneará su propio código QR 2FA.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {errorMsg && (
                            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                                {errorMsg}
                            </div>
                        )}

                        <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nombre completo *</label>
                                <input
                                    required
                                    value={newUser.full_name}
                                    onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                                    placeholder="Ej. Carlos Hernández"
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Usuario de acceso *</label>
                                    <input
                                        required
                                        value={newUser.username}
                                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                        placeholder="Ej. carlos.hernandez"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Correo corporativo *</label>
                                    <input
                                        type="email"
                                        required
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        placeholder="carlos@flexitech.com"
                                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nivel de privilegios *</label>
                                <select
                                    value={newUser.role}
                                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white font-semibold"
                                >
                                    <option value="TECHNICIAN">Técnico (Operación diaria sin alta de equipos/servidores)</option>
                                    <option value="ADMIN">Full privilegios (Administrador total)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Contraseña inicial *</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        placeholder="Mínimo 10 caracteres seguros"
                                        className="w-full pl-3 pr-10 py-2 border-2 border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                                {passwordRules.map((rule, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        {rule.valid ? (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        ) : (
                                            <XCircle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                        )}
                                        <span className={rule.valid ? 'text-emerald-800 font-semibold' : 'text-slate-500'}>
                                            {rule.label}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={!allRulesValid}
                                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] disabled:opacity-50 text-white font-semibold hover:bg-[#1E40AF] cursor-pointer"
                                >
                                    Crear usuario
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}