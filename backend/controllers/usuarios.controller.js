const bcrypt = require('bcryptjs');
const UsuarioModel = require('../models/usuario.model');
const evaluarPassword = require('../utils/evaluarPassword');

function soloAdministrador(req, res, next) {
    if (!req.usuario || Number(req.usuario.id_rol) !== 1) {
        return res.status(403).json({
            mensaje: 'Acceso denegado. Solo el administrador puede gestionar usuarios.'
        });
    }
    next();
}

async function listar(req, res) {
    try {
        const usuarios = await UsuarioModel.obtenerTodos();
        res.json(usuarios.map(usuario => ({
            ...usuario.get(),
            rol: usuario.rolRelacion ? usuario.rolRelacion.nombre : null
        })));
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener usuarios' });
    }
}

async function crear(req, res) {
    try {
        const { nombre, apellido, correo, password, id_rol } = req.body;
        if (
            typeof nombre !== 'string' ||
            typeof apellido !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string' ||
            !nombre.trim() ||
            !apellido.trim() ||
            !correo.trim() ||
            !password ||
            !id_rol
        ) {
            return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return res.status(400).json({ mensaje: 'El correo electrónico no es válido' });
        }
        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }
        if (evaluarPassword(password) === 'Débil') {
            return res.status(400).json({
                mensaje: 'La contraseña es débil. Agrega mayúsculas, números o símbolos.'
            });
        }
        if (![1, 2].includes(Number(id_rol))) {
            return res.status(400).json({ mensaje: 'El rol seleccionado no es válido' });
        }

        const hash = await bcrypt.hash(password, 10);
        const usuario = await UsuarioModel.crear({
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            correo: correo.trim().toLowerCase(),
            password: hash,
            id_rol: Number(id_rol)
        });
        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            id: usuario.id
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ mensaje: 'Ese correo ya está registrado' });
        }
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar usuario' });
    }
}

async function actualizar(req, res) {
    const id = Number(req.params.id);
    const { nombre, apellido, correo, id_rol, password } = req.body;
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensaje: 'ID de usuario inválido' });
    }
    if (
        typeof nombre !== 'string' ||
        typeof apellido !== 'string' ||
        typeof correo !== 'string' ||
        !nombre.trim() ||
        !apellido.trim() ||
        !correo.trim() ||
        (password !== undefined && password !== null && typeof password !== 'string') ||
        !id_rol
    ) {
        return res.status(400).json({
            mensaje: 'Nombre, apellido, correo y rol son obligatorios'
        });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return res.status(400).json({ mensaje: 'El correo electrónico no es válido' });
    }
    if (![1, 2].includes(Number(id_rol))) {
        return res.status(400).json({ mensaje: 'El rol seleccionado no es válido' });
    }

    try {
        const datos = {
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            correo: correo.trim().toLowerCase(),
            id_rol: Number(id_rol)
        };
        if (password && password.trim() !== '') {
            if (password.length < 8) {
                return res.status(400).json({
                    mensaje: 'La contraseña debe tener al menos 8 caracteres'
                });
            }
            if (evaluarPassword(password) === 'Débil') {
                return res.status(400).json({
                    mensaje: 'La contraseña es débil. Agrega mayúsculas, números o símbolos.'
                });
            }
            datos.password = await bcrypt.hash(password, 10);
        }

        const usuario = await UsuarioModel.actualizar(id, datos);
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        res.json({ mensaje: 'Usuario actualizado correctamente' });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ mensaje: 'Ese correo ya está registrado' });
        }
        console.error(error);
        res.status(500).json({ mensaje: 'Error al editar usuario' });
    }
}

async function desactivar(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensaje: 'ID de usuario inválido' });
    }
    if (id === 1) {
        return res.status(403).json({
            mensaje: 'No se puede desactivar el administrador principal'
        });
    }
    try {
        const [cantidadActualizada] = await UsuarioModel.desactivar(id);
        if (!cantidadActualizada) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado o ya desactivado'
            });
        }
        res.json({ mensaje: 'Usuario desactivado correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al desactivar usuario' });
    }
}

async function reactivar(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensaje: 'ID de usuario inválido' });
    }
    try {
        const usuario = await UsuarioModel.reactivar(id);
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        res.json({ mensaje: 'Usuario reactivado correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al reactivar usuario' });
    }
}

module.exports = { soloAdministrador, listar, crear, actualizar, desactivar, reactivar };
