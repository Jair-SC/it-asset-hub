import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    Lock,
    User,
    KeyRound,
    CheckCircle2,
    XCircle,
    Eye,
    EyeOff,
    Smartphone,
    ArrowRight,
    AlertCircle
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:3005/api';

export default function AuthLogin({ onLoginSuccess }) {
    const [mode, setMode] = useState('LOGIN');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [setupData, setSetupData] = useState({
        username: '',
        full_name: '',
        email: '',
        password: ''
    });

    const [pendingUser, setPendingUser] = useState(null);
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [manualKey, setManualKey] = useState('');
    const [totpCode, setTotpCode] = useState('');

    useEffect(() => {
        const verifyInitialState = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/auth/setup-status`);
                const data = await res.json();
                if (res.ok && data.needsSetup) {
                    setMode('INITIAL_SETUP');
                } else {
                    setMode('LOGIN');
                }
            } catch (err) {
                setMode('LOGIN');
            } finally {
                setLoading(false);
            }
        };
        verifyInitialState();
    }, []);

    const passwordRules = [
        { label: 'Mínimo 10 caracteres de longitud', valid: setupData.password.length >= 10 },
        { label: 'Al menos una letra mayúscula (A-Z)', valid: /[A-Z]/.test(setupData.password) },
        { label: 'Al menos una letra minúscula (a-z)', valid: /[a-z]/.test(setupData.password) },
        { label: 'Al menos un número (0-9)', valid: /[0-9]/.test(setupData.password) },
        { label: 'Al menos un símbolo especial (!@#$%^&*)', valid: /[^A-Za-z0-9]/.test(setupData.password) }
    ];

    const allRulesValid = passwordRules.every((r) => r.valid);

    const handleInitialSetupSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!allRulesValid) {
            setError('La contraseña no cumple con todos los requisitos de seguridad.');
            return;
        }
        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/auth/setup-admin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(setupData)
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Error al registrar el administrador.');
            } else {
                setPendingUser({
                    userId: data.userId,
                    username: data.username,
                    full_name: data.full_name
                });
                setQrCodeUrl(data.qrCodeUrl);
                setManualKey(data.manualKey);
                setMode('SETUP_2FA');
            }
        } catch (err) {
            setError('No se pudo conectar con el servidor backend en el puerto 3005.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Usuario o contraseña incorrectos.');
            } else {
                setPendingUser({
                    userId: data.userId,
                    username: data.username,
                    full_name: data.full_name
                });
                if (data.step === 'SETUP_2FA') {
                    setQrCodeUrl(data.qrCodeUrl);
                    setManualKey(data.manualKey);
                    setMode('SETUP_2FA');
                } else {
                    setMode('VERIFY_2FA');
                }
            }
        } catch (err) {
            setError('No se pudo conectar con el servidor backend en el puerto 3005.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleVerifyTotp = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/auth/verify-2fa`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: pendingUser.userId,
                    token: totpCode
                })
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Código de verificación incorrecto.');
            } else {
                localStorage.setItem('it_hub_token', data.token);
                localStorage.setItem('it_hub_user', JSON.stringify(data.user));
                onLoginSuccess(data.user);
            }
        } catch (err) {
            setError('No se pudo conectar con el servidor backend en el puerto 3005.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0B192C] flex items-center justify-center p-6">
                <div className="text-sky-200 text-sm font-medium">Verificando políticas de seguridad...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#EEF4FB] flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl border-2 border-blue-200 shadow-xl overflow-hidden">
                <div className="bg-[#0B192C] px-7 py-6 text-white border-b border-blue-900">
                    <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
                            IT
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight">LIPBU Flexitech</h1>
                            <p className="text-xs text-sky-300">Portal de operaciones e inventario de TI</p>
                        </div>
                    </div>
                </div>

                <div className="p-7">
                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs font-semibold text-rose-700">
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    {mode === 'INITIAL_SETUP' && (
                        <form onSubmit={handleInitialSetupSubmit} className="space-y-4">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                                    Configuración inicial de seguridad
                                </span>
                                <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
                                    Crear cuenta de administrador TI
                                </h2>
                                <p className="text-xs text-slate-600 mt-1">
                                    Registra el primer usuario autorizado y vincula tu autenticador de dos factores.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Nombre completo *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ej. Jair Martínez"
                                    value={setupData.full_name}
                                    onChange={(e) => setSetupData({ ...setupData, full_name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Usuario de acceso *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Ej. jair.martinez"
                                        value={setupData.username}
                                        onChange={(e) => setSetupData({ ...setupData, username: e.target.value })}
                                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Correo corporativo *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="jair@flexitech.com"
                                        value={setupData.email}
                                        onChange={(e) => setSetupData({ ...setupData, email: e.target.value })}
                                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Contraseña maestra *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        placeholder="Mínimo 10 caracteres seguros"
                                        value={setupData.password}
                                        onChange={(e) => setSetupData({ ...setupData, password: e.target.value })}
                                        className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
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

                            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                                <div className="text-[11px] font-bold text-slate-700 mb-1">
                                    Requisitos de seguridad de la contraseña:
                                </div>
                                {passwordRules.map((rule, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-xs">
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

                            <button
                                type="submit"
                                disabled={submitting || !allRulesValid}
                                className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                            >
                                <span>{submitting ? 'Configurando...' : 'Continuar y configurar 2FA'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </form>
                    )}

                    {mode === 'LOGIN' && (
                        <form onSubmit={handleLoginSubmit} className="space-y-4">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                                    Acceso restringido a personal autorizado
                                </span>
                                <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
                                    Iniciar sesión en el sistema
                                </h2>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Usuario o correo corporativo
                                </label>
                                <div className="relative">
                                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Ej. jair.martinez"
                                        value={loginData.username}
                                        onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        placeholder="Ingresa tu contraseña"
                                        value={loginData.password}
                                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                        className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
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

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                            >
                                <ShieldCheck className="w-4 h-4" />
                                <span>{submitting ? 'Verificando credenciales...' : 'Continuar a verificación 2FA'}</span>
                            </button>
                        </form>
                    )}

                    {mode === 'SETUP_2FA' && (
                        <form onSubmit={handleVerifyTotp} className="space-y-4">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                                    Autenticación de dos factores (2FA)
                                </span>
                                <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
                                    Vincula tu aplicación autenticadora
                                </h2>
                                <p className="text-xs text-slate-600 mt-1">
                                    Abre Microsoft Authenticator o Google Authenticator en tu celular, escanea este código QR e ingresa el código de 6 dígitos generado.
                                </p>
                            </div>

                            <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-2xl p-4">
                                {qrCodeUrl && (
                                    <img
                                        src={qrCodeUrl}
                                        alt="Código QR 2FA"
                                        className="w-44 h-44 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                                    />
                                )}
                                <div className="mt-3 text-center">
                                    <span className="text-[11px] text-slate-500 block">
                                        Clave manual (si no puedes escanear el QR):
                                    </span>
                                    <code className="text-xs font-mono font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 inline-block mt-1">
                                        {manualKey}
                                    </code>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Código de 6 dígitos del autenticador *
                                </label>
                                <div className="relative">
                                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        placeholder="000000"
                                        value={totpCode}
                                        onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                                        className="w-full pl-10 pr-4 py-2.5 text-center text-lg tracking-[0.35em] font-mono font-extrabold rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || totpCode.length !== 6}
                                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{submitting ? 'Activando 2FA...' : 'Activar 2FA y entrar al sistema'}</span>
                            </button>
                        </form>
                    )}

                    {mode === 'VERIFY_2FA' && (
                        <form onSubmit={handleVerifyTotp} className="space-y-4">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                                    Segundo factor de seguridad
                                </span>
                                <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
                                    Ingresa tu código de verificación
                                </h2>
                                <p className="text-xs text-slate-600 mt-1">
                                    Hola <span className="font-bold text-slate-900">{pendingUser?.full_name}</span>, abre la aplicación autenticadora en tu celular e introduce el código temporal de 6 dígitos.
                                </p>
                            </div>

                            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 flex items-center gap-3">
                                <Smartphone className="w-6 h-6 text-blue-700 shrink-0" />
                                <div className="text-xs text-slate-700">
                                    El código cambia cada 30 segundos en Microsoft Authenticator o Google Authenticator.
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Código de 6 dígitos *
                                </label>
                                <input
                                    type="text"
                                    required
                                    maxLength={6}
                                    autoFocus
                                    placeholder="000000"
                                    value={totpCode}
                                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                                    className="w-full px-4 py-3 text-center text-xl tracking-[0.4em] font-mono font-extrabold rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || totpCode.length !== 6}
                                className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                            >
                                <ShieldCheck className="w-4 h-4" />
                                <span>{submitting ? 'Verificando código...' : 'Verificar y acceder'}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setTotpCode('');
                                    setError('');
                                    setMode('LOGIN');
                                }}
                                className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                                Volver al inicio de sesión
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}