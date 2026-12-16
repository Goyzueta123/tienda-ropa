const jwt = require('jsonwebtoken');
const AuthModel = require('../models/auth.model');

async function verificarToken(req, res, next) {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Acceso denegado. Debes iniciar sesión.'
        });
    }

    const token = autorizacion.split(' ')[1];

    let verificado;
    try {
        verificado = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o expirado. Inicia sesión nuevamente.'
        });
    }

    try {
        const usuario = await AuthModel.obtenerUsuarioAutenticado(verificado.id);
        if (!usuario) {
            return res.status(401).json({
                mensaje: 'La cuenta está inactiva. Inicia sesión nuevamente.'
            });
        }

        req.usuario = {
            ...verificado,
            id: usuario.id,
            correo: usuario.correo,
            id_rol: usuario.id_rol
        };
        next();
    } catch (error) {
        console.error('Error al validar el usuario autenticado:', error);
        res.status(500).json({ mensaje: 'No se pudo validar la sesión' });
    }
}

module.exports = verificarToken;