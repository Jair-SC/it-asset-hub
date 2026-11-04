const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

const JWT_SECRET = process.env.JWT_SECRET || 'lipbu_flexitech_it_hub_secret_key_2026';

const validatePasswordStrength = (password) => {
    if (!password || password.length < 10) {
        return 'La contraseña debe tener al menos 10 caracteres.';
    }
    if (!/[A-Z]/.test(password)) {
        return 'La contraseña debe incluir al menos una letra mayúscula.';
    }
    if (!/[a-z]/.test(password)) {
        return 'La contraseña debe incluir al menos una letra minúscula.';
    }
    if (!/[0-9]/.test(password)) {
        return 'La contraseña debe incluir al menos un número.';
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
        return 'La contraseña debe incluir al menos un símbolo especial (!@#$%^&*).';
    }
    return null;
};

exports.checkInitialSetup = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT COUNT(*) AS total FROM system_users');
        res.json({ needsSetup: rows[0].total === 0 });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.registerInitialAdmin = async (req, res) => {
    try {
        const [existing] = await pool.query('SELECT COUNT(*) AS total FROM system_users');
        if (existing[0].total > 0) {
            return res.status(403).json({ error: 'Ya existe un administrador registrado. Solicita acceso a un administrador actual.' });
        }

        const { username, full_name, email, password } = req.body;
        const pwdError = validatePasswordStrength(password);
        if (pwdError) {
            return res.status(400).json({ error: pwdError });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(password, salt);

        const secret = speakeasy.generateSecret({
            length: 20,
            name: `LIPBU Flexitech TI (${username})`,
            issuer: 'LIPBU Flexitech'
        });

        const [result] = await pool.query(
            `INSERT INTO system_users (username, full_name, email, role, password_hash, totp_secret, totp_enabled)
             VALUES (?, ?, ?, 'ADMIN', ?, ?, FALSE)`,
            [username.trim(), full_name.trim(), email.trim(), password_hash, secret.base32]
        );

        const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

        res.status(201).json({
            step: 'SETUP_2FA',
            userId: result.insertId,
            username: username.trim(),
            full_name: full_name.trim(),
            qrCodeUrl,
            manualKey: secret.base32
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.loginStep1 = async (req, res) => {
    try {
        const { username, password } = req.body;
        const [rows] = await pool.query(
            'SELECT * FROM system_users WHERE (username = ? OR email = ?) AND is_active = TRUE',
            [username.trim(), username.trim()]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas o usuario no autorizado.' });
        }

        const user = rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas o usuario no autorizado.' });
        }

        if (!user.totp_enabled) {
            let base32Secret = user.totp_secret;
            let otpauthUrl = null;

            if (!base32Secret) {
                const secret = speakeasy.generateSecret({
                    length: 20,
                    name: `LIPBU Flexitech TI (${user.username})`,
                    issuer: 'LIPBU Flexitech'
                });
                base32Secret = secret.base32;
                otpauthUrl = secret.otpauth_url;
                await pool.query('UPDATE system_users SET totp_secret = ? WHERE id = ?', [base32Secret, user.id]);
            } else {
                otpauthUrl = speakeasy.otpauthURL({
                    secret: base32Secret,
                    label: encodeURIComponent(`LIPBU Flexitech TI (${user.username})`),
                    issuer: 'LIPBU Flexitech',
                    encoding: 'base32'
                });
            }

            const qrCodeUrl = await QRCode.toDataURL(otpauthUrl);

            return res.json({
                step: 'SETUP_2FA',
                userId: user.id,
                username: user.username,
                full_name: user.full_name,
                qrCodeUrl,
                manualKey: base32Secret
            });
        }

        return res.json({
            step: 'VERIFY_2FA',
            userId: user.id,
            username: user.username,
            full_name: user.full_name
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.verify2FA = async (req, res) => {
    try {
        const { userId, token } = req.body;
        const [rows] = await pool.query('SELECT * FROM system_users WHERE id = ? AND is_active = TRUE', [userId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        const user = rows[0];
        const cleanToken = String(token || '').replace(/\s+/g, '');

        const verified = speakeasy.totp.verify({
            secret: user.totp_secret,
            encoding: 'base32',
            token: cleanToken,
            window: 1
        });

        if (!verified) {
            return res.status(401).json({ error: 'El código de 6 dígitos es incorrecto o ha expirado.' });
        }

        await pool.query(
            'UPDATE system_users SET totp_enabled = TRUE, last_login = NOW() WHERE id = ?',
            [user.id]
        );

        const jwtToken = jwt.sign(
            { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
            JWT_SECRET,
            { expiresIn: '10h' }
        );

        res.json({
            token: jwtToken,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getSystemUsers = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, username, full_name, email, role, totp_enabled, is_active, last_login, created_at FROM system_users ORDER BY id ASC'
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createSystemUser = async (req, res) => {
    try {
        const { username, full_name, email, role, password } = req.body;
        const pwdError = validatePasswordStrength(password);
        if (pwdError) {
            return res.status(400).json({ error: pwdError });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(password, salt);

        const secret = speakeasy.generateSecret({
            length: 20,
            name: `LIPBU Flexitech TI (${username})`,
            issuer: 'LIPBU Flexitech'
        });

        const [result] = await pool.query(
            `INSERT INTO system_users (username, full_name, email, role, password_hash, totp_secret, totp_enabled)
             VALUES (?, ?, ?, ?, ?, ?, FALSE)`,
            [username.trim(), full_name.trim(), email.trim(), role || 'TECHNICIAN', password_hash, secret.base32]
        );

        res.status(201).json({
            id: result.insertId,
            message: 'Usuario autorizado creado exitosamente. En su primer inicio de sesión escaneará su código QR 2FA.'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateSystemUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, is_active } = req.body;

        if (role !== undefined) {
            await pool.query('UPDATE system_users SET role = ? WHERE id = ?', [role, id]);
        }
        if (is_active !== undefined) {
            await pool.query('UPDATE system_users SET is_active = ? WHERE id = ?', [is_active, id]);
        }

        res.json({ message: 'Privilegios del usuario actualizados correctamente.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteSystemUser = async (req, res) => {
    try {
        const { id } = req.params;
        const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM system_users');
        if (countRows[0].total <= 1) {
            return res.status(400).json({
                error: 'No puedes eliminar al único usuario del sistema.'
            });
        }

        await pool.query('DELETE FROM system_users WHERE id = ?', [id]);
        res.json({ message: 'Usuario eliminado permanentemente.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};