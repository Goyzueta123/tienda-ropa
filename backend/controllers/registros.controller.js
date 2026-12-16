const RegistroModel = require('../models/registro.model');

function soloAdministrador(req, res, next) {
    if (!req.usuario || Number(req.usuario.id_rol) !== 1) {
        return res.status(403).json({
            mensaje: 'Acceso denegado. Solo el administrador puede consultar la actividad.'
        });
    }
    next();
}

async function listar(req, res) {
    try {
        const registros = await RegistroModel.obtenerTodos();
        res.json(registros.map(registro => ({
            ...registro.get(),
            nombre: registro.usuario ? registro.usuario.nombre : null,
            apellido: registro.usuario ? registro.usuario.apellido : null,
            correo: registro.usuario ? registro.usuario.correo : null
        })));
    } catch (error) {
        console.error('Error al consultar registros:', error);
        res.status(500).json({ mensaje: 'Error al consultar los registros de actividad' });
    }
}

async function crear(req, res) {
    const idUsuario = Number(req.usuario.id);
    const { evento } = req.body;
    if (!evento || typeof evento !== 'string' || !evento.trim()) {
        return res.status(400).json({ mensaje: 'El evento es obligatorio' });
    }
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(401).json({ mensaje: 'Usuario no válido' });
    }

    try {
        const registro = await RegistroModel.crear({
            id_usuario: idUsuario,
            evento: evento.trim(),
            ip: req.ip,
            navegador: req.get('user-agent') || 'No identificado'
        });
        res.status(201).json({
            mensaje: 'Actividad registrada correctamente',
            id: registro.id
        });
    } catch (error) {
        console.error('Error al registrar actividad:', error);
        res.status(500).json({ mensaje: 'Error al guardar la actividad' });
    }
}

module.exports = { soloAdministrador, listar, crear };
