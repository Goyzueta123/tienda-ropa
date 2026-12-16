const { Op } = require('sequelize');
const { sequelize, Usuario, Rol, RecuperacionPassword } = require('./index');

const AuthModel = {
    obtenerUsuarioAutenticado(id) {
        return Usuario.findOne({
            where: { id, estado: 1 },
            attributes: ['id', 'correo', 'id_rol']
        });
    },

    obtenerSesion(id) {
        return Usuario.findOne({
            where: { id, estado: 1 },
            attributes: ['id', 'nombre', 'apellido', 'correo', 'id_rol', 'estado'],
            include: [{ model: Rol, as: 'rolRelacion', attributes: ['nombre'] }]
        });
    },

    buscarCredenciales(correo) {
        return Usuario.findOne({
            where: { correo },
            include: [{ model: Rol, as: 'rolRelacion', attributes: ['nombre'] }]
        });
    },

    actualizarIntentos(id, cambios) {
        return Usuario.update(cambios, { where: { id } });
    },

    buscarCuentaParaRecuperar(correo) {
        return Usuario.findOne({
            where: { correo, estado: 1 },
            attributes: ['id', 'nombre', 'correo']
        });
    },

    obtenerCuentaActiva(correo) {
        return Usuario.findOne({
            where: { correo, estado: 1 },
            attributes: ['id']
        });
    },

    async crearRecuperacion(idUsuario, token, fechaExpiracion) {
        await RecuperacionPassword.update(
            { utilizado: 1 },
            { where: { id_usuario: idUsuario, utilizado: 0 } }
        );
        return RecuperacionPassword.create({
            id_usuario: idUsuario,
            token,
            fecha_expiracion: fechaExpiracion,
            utilizado: 0
        });
    },

    eliminarRecuperacion(token) {
        return RecuperacionPassword.destroy({ where: { token } });
    },

    async restablecerPassword(idUsuario, token, password) {
        return sequelize.transaction(async transaction => {
            const recuperacion = await RecuperacionPassword.findOne({
                where: {
                    id_usuario: idUsuario,
                    token,
                    utilizado: 0,
                    fecha_expiracion: { [Op.gt]: new Date() }
                },
                order: [['id', 'DESC']],
                transaction,
                lock: transaction.LOCK.UPDATE
            });
            if (!recuperacion) {
                const error = new Error('El código es incorrecto o ha vencido');
                error.statusCode = 400;
                throw error;
            }
            await Usuario.update({ password }, {
                where: { id: idUsuario },
                transaction
            });
            await RecuperacionPassword.update({ utilizado: 1 }, {
                where: { id_usuario: idUsuario },
                transaction
            });
            return true;
        });
    }
};

module.exports = AuthModel;
