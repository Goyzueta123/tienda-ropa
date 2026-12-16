const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const transporter = require('../config/mailer');
const AuthModel = require('../models/auth.model');
const RegistroModel = require('../models/registro.model');
const evaluarPassword = require('../utils/evaluarPassword');

const captchaDesafios = new Map();

function registrarAcceso(req, idUsuario, evento) {
    return RegistroModel.crear({
        id_usuario: idUsuario,
        evento,
        ip: req.ip,
        navegador: req.get('user-agent') || 'No identificado'
    });
}

function generarCaptcha(req, res) {
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ mensaje: 'Falta configurar JWT_SECRET' });
    }

    const ahora = Date.now();
    for (const [id, desafio] of captchaDesafios.entries()) {
        if (desafio.expira <= ahora) captchaDesafios.delete(id);
    }

    const numero1 = crypto.randomInt(1, 10);
    const numero2 = crypto.randomInt(1, 10);
    const idDesafio = crypto.randomBytes(16).toString('hex');
    captchaDesafios.set(idDesafio, {
        respuesta: numero1 + numero2,
        expira: ahora + 5 * 60 * 1000
    });
    const captchaToken = jwt.sign({
        tipo: 'captcha-login',
        id: idDesafio
    }, process.env.JWT_SECRET, {
        expiresIn: '5m',
        jwtid: idDesafio
    });
    res.json({ numero1, numero2, captchaToken });
}

async function obtenerSesion(req, res) {
    try {
        const usuario = await AuthModel.obtenerSesion(req.usuario.id);
        if (!usuario) {
            return res.status(401).json({ mensaje: 'La cuenta ya no está disponible' });
        }
        res.json({
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                correo: usuario.correo,
                id_rol: usuario.id_rol,
                rol: usuario.rolRelacion ? usuario.rolRelacion.nombre : null,
                estado: usuario.estado
            }
        });
    } catch (error) {
        console.error('Error al validar la sesión:', error);
        res.status(500).json({ mensaje: 'No se pudo validar la sesión' });
    }
}

async function iniciarSesion(req, res) {
    const { correo, password, captchaToken, captchaRespuesta } = req.body;
    if (
        typeof correo !== 'string' ||
        typeof password !== 'string' ||
        !correo.trim() ||
        !password ||
        typeof captchaToken !== 'string' ||
        typeof captchaRespuesta !== 'string' ||
        !captchaRespuesta.trim()
    ) {
        return res.status(400).json({
            mensaje: 'Completa el correo, la contraseña y el CAPTCHA'
        });
    }

    let reto;
    try {
        reto = jwt.verify(captchaToken, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(400).json({ mensaje: 'El CAPTCHA venció. Solicita uno nuevo.' });
    }

    const desafio = reto.jti && captchaDesafios.get(reto.jti);
    if (
        !desafio ||
        desafio.expira <= Date.now() ||
        reto.tipo !== 'captcha-login' ||
        reto.id !== reto.jti
    ) {
        return res.status(400).json({ mensaje: 'El CAPTCHA ya fue usado. Solicita uno nuevo.' });
    }
    captchaDesafios.delete(reto.jti);
    if (Number(captchaRespuesta) !== Number(desafio.respuesta)) {
        return res.status(400).json({ mensaje: 'El CAPTCHA es incorrecto. Solicita uno nuevo.' });
    }

    try {
        const usuario = await AuthModel.buscarCredenciales(correo.trim().toLowerCase());
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
        }
        if (Number(usuario.estado) !== 1) {
            return res.status(403).json({ mensaje: 'Esta cuenta está desactivada' });
        }

        const ahora = new Date();
        if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > ahora) {
            return res.status(423).json({
                mensaje: 'La cuenta está temporalmente bloqueada. Intenta más tarde.',
                bloqueado_hasta: usuario.bloqueado_hasta
            });
        }

        const passwordCorrecta = await bcrypt.compare(password, usuario.password);
        if (!passwordCorrecta) {
            const intentos = Number(usuario.intentos_fallidos) + 1;
            if (intentos >= 3) {
                await AuthModel.actualizarIntentos(usuario.id, {
                    intentos_fallidos: 0,
                    bloqueado_hasta: new Date(Date.now() + 5 * 60 * 1000)
                });
                return res.status(423).json({
                    mensaje: 'Has alcanzado 3 intentos fallidos. Cuenta bloqueada durante 5 minutos.'
                });
            }
            await AuthModel.actualizarIntentos(usuario.id, { intentos_fallidos: intentos });
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos',
                intentos_restantes: 3 - intentos
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error('Falta configurar JWT_SECRET en .env');
            return res.status(500).json({ mensaje: 'Error de configuración de seguridad' });
        }

        await AuthModel.actualizarIntentos(usuario.id, {
            intentos_fallidos: 0,
            bloqueado_hasta: null
        });
        const token = jwt.sign({
            id: usuario.id,
            correo: usuario.correo,
            id_rol: usuario.id_rol,
            rol: usuario.rolRelacion ? usuario.rolRelacion.nombre : null
        }, process.env.JWT_SECRET, { expiresIn: '2h' });

        await registrarAcceso(req, usuario.id, 'Inicio de sesión');
        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                correo: usuario.correo,
                id_rol: usuario.id_rol,
                rol: usuario.rolRelacion ? usuario.rolRelacion.nombre : null,
                estado: usuario.estado
            }
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({ mensaje: 'Error interno al iniciar sesión' });
    }
}

async function solicitarRecuperacion(req, res) {
    const { correo } = req.body;
    if (typeof correo !== 'string' || !correo.trim()) {
        return res.status(400).json({ mensaje: 'Debes ingresar tu correo electrónico' });
    }
    const respuesta = {
        mensaje: 'Si el correo está registrado, recibirás un código de recuperación.'
    };

    try {
        const usuario = await AuthModel.buscarCuentaParaRecuperar(correo.trim().toLowerCase());
        if (!usuario) return res.json(respuesta);

        const codigo = crypto.randomInt(100000, 1000000).toString();
        const tokenHash = crypto.createHmac('sha256', process.env.JWT_SECRET)
            .update(codigo)
            .digest('hex');
        await AuthModel.crearRecuperacion(
            usuario.id,
            tokenHash,
            new Date(Date.now() + 10 * 60 * 1000)
        );

        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: usuario.correo,
                subject: 'Recuperación de contraseña - Tienda de Ropa',
                text: `Hola ${usuario.nombre}.\n\nTu código de recuperación es: ${codigo}\n\nEste código vence en 10 minutos. Si no solicitaste este cambio, ignora este correo.`,
                html: `<h2>Tienda de Ropa</h2><p>Hola ${usuario.nombre},</p><p>Tu código para recuperar la contraseña es:</p><h1 style="letter-spacing: 5px;">${codigo}</h1><p>Este código vence en 10 minutos.</p><p>Si no solicitaste este cambio, ignora este correo.</p>`
            });
        } catch (error) {
            await AuthModel.eliminarRecuperacion(tokenHash);
            throw error;
        }
        res.json(respuesta);
    } catch (error) {
        console.error('Error procesando recuperación de contraseña:', error);
        res.status(500).json({ mensaje: 'No se pudo enviar el correo. Intenta más tarde.' });
    }
}

async function restablecerPassword(req, res) {
    const { correo, codigo, nuevaPassword } = req.body;
    if (
        typeof correo !== 'string' ||
        typeof codigo !== 'string' ||
        typeof nuevaPassword !== 'string' ||
        !correo.trim() ||
        !codigo.trim() ||
        !nuevaPassword
    ) {
        return res.status(400).json({ mensaje: 'Debes completar todos los campos' });
    }
    if (!/^\d{6}$/.test(codigo.trim())) {
        return res.status(400).json({ mensaje: 'El código debe tener seis dígitos' });
    }
    if (nuevaPassword.length < 8) {
        return res.status(400).json({
            mensaje: 'La contraseña debe tener al menos 8 caracteres'
        });
    }
    if (evaluarPassword(nuevaPassword) === 'Débil') {
        return res.status(400).json({
            mensaje: 'La contraseña es débil. Agrega mayúsculas, números o símbolos.'
        });
    }

    try {
        const tokenHash = crypto.createHmac('sha256', process.env.JWT_SECRET)
            .update(codigo.trim())
            .digest('hex');
        const usuario = await AuthModel.obtenerCuentaActiva(correo.trim().toLowerCase());
        if (!usuario) {
            return res.status(400).json({ mensaje: 'El código es incorrecto o ha vencido' });
        }

        const passwordHash = await bcrypt.hash(nuevaPassword, 10);
        await AuthModel.restablecerPassword(usuario.id, tokenHash, passwordHash);
        res.json({ mensaje: 'Tu contraseña fue actualizada correctamente' });
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({ mensaje: error.message });
        }
        console.error('Error restableciendo contraseña:', error);
        res.status(500).json({ mensaje: 'No se pudo cambiar la contraseña' });
    }
}

async function cerrarSesion(req, res) {
    const idUsuario = Number(req.usuario.id);
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(401).json({ mensaje: 'Usuario no válido' });
    }
    try {
        await registrarAcceso(req, idUsuario, 'Cierre de sesión');
        res.json({ mensaje: 'Cierre de sesión registrado correctamente' });
    } catch (error) {
        console.error('Error al registrar cierre de sesión:', error);
        res.status(500).json({ mensaje: 'No se pudo registrar el cierre de sesión' });
    }
}

module.exports = {
    generarCaptcha,
    obtenerSesion,
    iniciarSesion,
    solicitarRecuperacion,
    restablecerPassword,
    cerrarSesion
};
